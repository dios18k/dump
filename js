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
                    // Intentionally ignore compilation warnings/errors to match SQL*Plus behavior
                    // where "package created" may appear even if compilation errors exist.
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
        return null;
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
