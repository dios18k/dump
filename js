package com.pkgcheck.util;

import com.pkgcheck.model.DbConfig;

import java.io.BufferedReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.io.InputStream;
import java.nio.charset.Charset;

public final class PlSqlExecutionUtil {
    private static final Pattern ORA_PATTERN = Pattern.compile("ORA-\\d{5}:[^\\n\\r]*");
    private static final Pattern SQLPLUS_ERROR_PATTERN = Pattern.compile("(ORA-\\d{5}|PLS-\\d{5}|SP2-\\d{4})[^\\n\\r]*");
    private static final Pattern COMPILATION_ERROR_PATTERN = Pattern.compile("created with compilation errors", Pattern.CASE_INSENSITIVE);
    private static final Pattern PACKAGE_PATTERN = Pattern.compile(
            "create\\s+(or\\s+replace\\s+)?package\\s+(body\\s+)?(\\\"?[a-zA-Z0-9_#$]+\\\"?)(?:\\s*\\.\\s*(\\\"?[a-zA-Z0-9_#$]+\\\"?))?",
            Pattern.CASE_INSENSITIVE
    );

    private PlSqlExecutionUtil() {
    }

    public static Connection createConnection(DbConfig config) throws SQLException {
        String url = "jdbc:oracle:thin:@" + config.getHost() + ":" + config.getPort() + ":" + config.getServiceName();
        return DriverManager.getConnection(url, config.getUsername(), config.getPassword());
    }

    public static boolean shouldUseSqlPlus(DbConfig config) {
        return config != null && config.getSqlPlusPath() != null && !config.getSqlPlusPath().isBlank();
    }

    public static void executePackageViaSqlPlus(DbConfig config, Path packagePath) throws IOException, InterruptedException {
        String sqlPlus = getSqlPlusExecutable(config);
        String connect = config.getUsername() + "/" + config.getPassword() + "@" +
                config.getHost() + ":" + config.getPort() + ":" + config.getServiceName();

        ProcessBuilder processBuilder = new ProcessBuilder(
                sqlPlus,
                "-L",
                connect,
                "@" + packagePath.toString()
        );
        processBuilder.redirectErrorStream(true);
        Process process = processBuilder.start();

        String output = readProcessOutput(process.getInputStream(), Charset.defaultCharset());
        int exitCode = process.waitFor();

        if (exitCode != 0) {
            throw new IOException("SQL*Plus failed: " + output);
        }

        String sqlPlusError = extractSqlPlusError(output);
        if (sqlPlusError != null) {
            throw new IOException(sqlPlusError);
        }
    }

    public static void validateSqlPlusConnection(DbConfig config) throws IOException, InterruptedException {
        String sqlPlus = getSqlPlusExecutable(config);
        String connect = config.getUsername() + "/" + config.getPassword() + "@" +
                config.getHost() + ":" + config.getPort() + ":" + config.getServiceName();

        ProcessBuilder processBuilder = new ProcessBuilder(sqlPlus, "-L", connect);
        processBuilder.redirectErrorStream(true);
        Process process = processBuilder.start();

        try (java.io.OutputStreamWriter writer = new java.io.OutputStreamWriter(process.getOutputStream(), Charset.defaultCharset())) {
            writer.write("exit" + System.lineSeparator());
            writer.flush();
        }

        String output = readProcessOutput(process.getInputStream(), Charset.defaultCharset());
        int exitCode = process.waitFor();
        if (exitCode != 0) {
            throw new IOException("SQL*Plus failed: " + output);
        }

        String sqlPlusError = extractSqlPlusError(output);
        if (sqlPlusError != null) {
            throw new IOException(sqlPlusError);
        }
    }

    public static void executePackage(Connection connection, Path packagePath) throws SQLException, IOException {
        List<String> statements = readStatements(packagePath);
        connection.setAutoCommit(true);
        try (Statement statement = connection.createStatement()) {
            for (String sql : statements) {
                if (!sql.isBlank()) {
                    statement.execute(sql);
                    checkCompilationErrors(connection, sql);
                }
            }
        }
    }

    public static String sanitizeOracleError(Exception ex) {
        String message = ex.getMessage();
        if (message == null) {
            return "UNKNOWN ERROR";
        }
        Matcher matcher = ORA_PATTERN.matcher(message);
        if (matcher.find()) {
            return matcher.group();
        }
        Matcher sqlPlusMatcher = SQLPLUS_ERROR_PATTERN.matcher(message);
        if (sqlPlusMatcher.find()) {
            return sqlPlusMatcher.group();
        }
        return message;
    }

    private static String extractSqlPlusError(String output) {
        if (output == null || output.isBlank()) {
            return null;
        }
        Matcher sqlPlusMatcher = SQLPLUS_ERROR_PATTERN.matcher(output);
        if (sqlPlusMatcher.find()) {
            return sqlPlusMatcher.group();
        }
        Matcher compilationMatcher = COMPILATION_ERROR_PATTERN.matcher(output);
        if (compilationMatcher.find()) {
            return "PL/SQL compilation errors";
        }
        return null;
    }

    private static void checkCompilationErrors(Connection connection, String sql) throws SQLException, IOException {
        Matcher matcher = PACKAGE_PATTERN.matcher(sql);
        if (!matcher.find()) {
            return;
        }

        String objectType = matcher.group(2) != null ? "PACKAGE BODY" : "PACKAGE";
        String rawOwnerOrName = matcher.group(3);
        String rawName = matcher.group(4);

        if (rawOwnerOrName == null || rawOwnerOrName.isBlank()) {
            return;
        }

        String owner = null;
        String objectName = rawOwnerOrName;
        if (rawName != null && !rawName.isBlank()) {
            owner = rawOwnerOrName;
            objectName = rawName;
        }

        owner = stripQuotes(owner);
        objectName = stripQuotes(objectName);

        String query = owner == null
                ? "SELECT line, position, text FROM user_errors WHERE name = ? AND type = ? ORDER BY sequence"
                : "SELECT line, position, text FROM all_errors WHERE owner = ? AND name = ? AND type = ? ORDER BY sequence";
        try (java.sql.PreparedStatement ps = connection.prepareStatement(query)) {
            int index = 1;
            if (owner != null) {
                ps.setString(index++, owner.toUpperCase());
            }
            ps.setString(index++, objectName.toUpperCase());
            ps.setString(index, objectType);
            try (java.sql.ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    int line = rs.getInt("line");
                    int position = rs.getInt("position");
                    String text = rs.getString("text");
                    throw new IOException("PL/SQL compilation error at line " + line + ", pos " + position + ": " + text);
                }
            }
        }
    }

    private static String stripQuotes(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        if (trimmed.length() >= 2 && trimmed.startsWith("\"") && trimmed.endsWith("\"")) {
            return trimmed.substring(1, trimmed.length() - 1);
        }
        return trimmed;
    }

    private static String getSqlPlusExecutable(DbConfig config) {
        if (config != null && config.getSqlPlusPath() != null && !config.getSqlPlusPath().isBlank()) {
            return config.getSqlPlusPath().trim();
        }
        return "sqlplus";
    }

    private static List<String> readStatements(Path packagePath) throws IOException {
        List<String> statements = new ArrayList<>();
        StringBuilder current = new StringBuilder();

        try (BufferedReader reader = Files.newBufferedReader(packagePath, StandardCharsets.UTF_8)) {
            String line;
            while ((line = reader.readLine()) != null) {
                String trimmed = line.trim();
                if (trimmed.isEmpty()) {
                    current.append(line).append(System.lineSeparator());
                    continue;
                }
                if (trimmed.startsWith("--")) {
                    continue;
                }
                String lower = trimmed.toLowerCase();
                if (lower.startsWith("set ")
                        || lower.startsWith("prompt ")
                        || lower.startsWith("spool ")
                        || lower.startsWith("show ")
                        || lower.startsWith("whenever ")
                        || lower.startsWith("define ")
                        || lower.startsWith("exit")
                        || lower.startsWith("@")) {
                    continue;
                }
                if ("/".equals(trimmed)) {
                    if (!current.isEmpty()) {
                        statements.add(current.toString());
                    }
                    current.setLength(0);
                    continue;
                }
                current.append(line).append(System.lineSeparator());
            }
        }

        if (!current.isEmpty()) {
            statements.add(current.toString());
        }

        return statements;
    }

    private static String readProcessOutput(InputStream inputStream, Charset charset) throws IOException {
        try (BufferedReader reader = new BufferedReader(new java.io.InputStreamReader(inputStream, charset))) {
            StringBuilder builder = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                builder.append(line).append(System.lineSeparator());
            }
            return builder.toString();
        }
    }
}
