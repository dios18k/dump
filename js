:root {
  color-scheme: light;
  --bg: #f6f7fb;
  --card: #ffffff;
  --text: #1a1d26;
  --muted: #6b7280;
  --primary: #2563eb;
  --primary-dark: #1d4ed8;
  --border: #e5e7eb;
  --success: #10b981;
  --danger: #ef4444;
  --warning: #f59e0b;
}

* {
  box-sizing: border-box;
  font-family: "Segoe UI", Arial, sans-serif;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
}

.app {
  max-width: 1100px;
  margin: 32px auto;
  padding: 0 20px 40px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.header h1 {
  margin: 0 0 6px;
  font-size: 28px;
}

.header p {
  margin: 0;
  color: var(--muted);
}

.status-badge {
  padding: 8px 14px;
  border-radius: 999px;
  background: #e0e7ff;
  color: #1e3a8a;
  font-weight: 600;
  font-size: 14px;
}

.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
}

.card h2 {
  margin: 0 0 16px;
  font-size: 20px;
}

.hint {
  margin: -6px 0 16px;
  font-size: 13px;
  color: var(--muted);
  line-height: 1.5;
}

.mono {
  font-family: "Consolas", "Courier New", monospace;
  background: #f3f4f6;
  padding: 2px 6px;
  border-radius: 6px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

label {
  display: block;
  font-size: 13px;
  margin-bottom: 6px;
  color: var(--muted);
}

input[type="text"],
input[type="password"],
input[type="number"],
input[type="file"] {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 14px;
  background: #fff;
}

select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 14px;
  background: #fff;
}

.sheet-meta {
  margin-top: 8px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #0f172a;
  font-size: 12px;
  border: 1px solid var(--border);
}

.tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.tab {
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: #fff;
  cursor: pointer;
  font-weight: 600;
  color: var(--muted);
}

.tab.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
}

.tab-content {
  display: none;
}

.tab-content.active {
  display: block;
}

.actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

button {
  border: none;
  padding: 12px 18px;
  border-radius: 10px;
  background: var(--primary);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}

button:hover {
  background: var(--primary-dark);
}

button.ghost {
  background: #eef2ff;
  color: #1e3a8a;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}

.summary div {
  background: #f9fafb;
  border-radius: 12px;
  padding: 12px;
  border: 1px solid var(--border);
}

.summary span {
  display: block;
  font-size: 12px;
  color: var(--muted);
}

.summary strong {
  font-size: 20px;
}

.output {
  margin-top: 16px;
  font-size: 14px;
  color: var(--muted);
  min-height: 24px;
}

.output.success {
  color: var(--success);
}

.output.error {
  color: var(--danger);
}
//js


const tabs = document.querySelectorAll(".tab");
const tabContents = document.querySelectorAll(".tab-content");

const appStatus = document.getElementById("appStatus");
const output = document.getElementById("output");
const downloadBtn = document.getElementById("downloadBtn");

const sumTotal = document.getElementById("sumTotal");
const sumFound = document.getElementById("sumFound");
const sumNotFound = document.getElementById("sumNotFound");
const sumSuccess = document.getElementById("sumSuccess");
const sumFailed = document.getElementById("sumFailed");

const uploadRun = document.getElementById("uploadRun");
const pathRun = document.getElementById("pathRun");
const testDb = document.getElementById("testDb");

const dbHost = document.getElementById("dbHost");
const dbPort = document.getElementById("dbPort");
const dbService = document.getElementById("dbService");
const dbUser = document.getElementById("dbUser");
const dbPass = document.getElementById("dbPass");
const sqlPlusPath = document.getElementById("sqlPlusPath");

const uploadFile = document.getElementById("uploadFile");
const uploadPkgPath = document.getElementById("uploadPkgPath");
const sheetSelect = document.getElementById("sheetSelect");
const sheetMeta = document.getElementById("sheetMeta");

const pathExcel = document.getElementById("pathExcel");
const pathPkgPath = document.getElementById("pathPkgPath");

let availableSheets = [];

function setStatus(text, type = "info") {
  appStatus.textContent = text;
  output.textContent = text;
  output.className = "output";
  if (type === "success") output.classList.add("success");
  if (type === "error") output.classList.add("error");
}

function setSummary(data) {
  sumTotal.textContent = data.total ?? 0;
  sumFound.textContent = data.found ?? 0;
  sumNotFound.textContent = data.notFound ?? 0;
  sumSuccess.textContent = data.success ?? 0;
  sumFailed.textContent = data.failed ?? 0;
}

function getDbConfig() {
  return {
    host: dbHost.value.trim(),
    port: Number(dbPort.value),
    serviceName: dbService.value.trim(),
    username: dbUser.value.trim(),
    password: dbPass.value,
    sqlPlusPath: sqlPlusPath.value.trim(),
  };
}

function validateDb() {
  const config = getDbConfig();
  if (!config.host || !config.port || !config.serviceName || !config.username || !config.password) {
    setStatus("Please fill all database fields.", "error");
    return null;
  }
  return config;
}

function switchTab(selected) {
  tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.tab === selected));
  tabContents.forEach((content) => {
    content.classList.toggle("active", content.id === `tab-${selected}`);
  });
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => switchTab(tab.dataset.tab));
});

// Handle file selection to load sheet names
uploadFile.addEventListener("change", async () => {
  if (!uploadFile.files.length) {
    sheetSelect.disabled = true;
    sheetSelect.innerHTML = '<option value="">Upload file first...</option>';
    availableSheets = [];
    sheetMeta.textContent = "No file loaded";
    return;
  }

  const formData = new FormData();
  formData.append("file", uploadFile.files[0]);

  try {
    setStatus("Loading sheet information...", "info");
    const response = await fetch("/getSheetInfo", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Failed to read sheets: ${response.status}`);
    }

    const data = await response.json();
    availableSheets = data.sheetNames || [];
    
    sheetSelect.innerHTML = "";
    availableSheets.forEach((sheetName, index) => {
      const option = document.createElement("option");
      option.value = index;
      option.textContent = sheetName;
      sheetSelect.appendChild(option);
    });
    
    sheetSelect.disabled = false;
    sheetMeta.textContent = `Sheets: ${availableSheets.length} | Selected: ${availableSheets[0] || "-"}`;
    setStatus(`File loaded with ${availableSheets.length} sheet(s). Select a sheet and run.`, "success");
  } catch (err) {
    setStatus(err.message || "Failed to read sheets.", "error");
    sheetSelect.disabled = true;
    sheetSelect.innerHTML = '<option value="">Error loading sheets</option>';
    sheetMeta.textContent = "Error loading sheets";
  }
});

sheetSelect.addEventListener("change", () => {
  const selectedSheetIndex = parseInt(sheetSelect.value) || 0;
  sheetMeta.textContent = `Sheets: ${availableSheets.length} | Selected: ${availableSheets[selectedSheetIndex] || "-"}`;
});

uploadRun.addEventListener("click", async () => {
  const dbConfig = validateDb();
  if (!dbConfig) return;

  if (!uploadFile.files.length) {
    setStatus("Please select an Excel file.", "error");
    return;
  }

  const testerPkgPath = uploadPkgPath.value.trim();
  if (!testerPkgPath) {
    setStatus("Please provide the tester PKG folder path.", "error");
    return;
  }

  const selectedSheetIndex = parseInt(sheetSelect.value) || 0;

  const formData = new FormData();
  formData.append("file", uploadFile.files[0]);
  formData.append("testerPkgPath", testerPkgPath);
  formData.append("sheetIndex", selectedSheetIndex);
  formData.append(
    "dbConfig",
    new Blob([JSON.stringify(dbConfig)], { type: "application/json" })
  );

  setStatus(`Processing sheet: ${availableSheets[selectedSheetIndex] || 'Sheet ' + (selectedSheetIndex + 1)}...`, "info");
  downloadBtn.disabled = true;

  try {
    const response = await fetch("/uploadExcel", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Upload failed: ${errorText || response.status}`);
    }

    const data = await response.json();
    setSummary(data);
    setStatus("Upload flow completed. Download the updated Excel.", "success");
    downloadBtn.disabled = false;
  } catch (err) {
    setStatus(err.message || "Upload failed.", "error");
  }
});

pathRun.addEventListener("click", async () => {
  const dbConfig = validateDb();
  if (!dbConfig) return;

  const excelPath = pathExcel.value.trim();
  const testerPkgPath = pathPkgPath.value.trim();

  if (!excelPath || !testerPkgPath) {
    setStatus("Please provide Excel path and tester PKG folder path.", "error");
    return;
  }

  setStatus("Processing path request...", "info");

  try {
    const response = await fetch("/pkgCheck", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        excelPath,
        testerPkgPath,
        dbConfig,
        sheetIndex: 0
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Path processing failed: ${errorText || response.status}`);
    }

    const data = await response.json();
    setSummary(data);
    setStatus(`Path flow completed. Updated file: ${data.updatedFilePath}`, "success");
  } catch (err) {
    setStatus(err.message || "Path processing failed.", "error");
  }
});

downloadBtn.addEventListener("click", () => {
  window.location.href = "/downloadUpdatedExcel";
});

testDb.addEventListener("click", async () => {
  const dbConfig = validateDb();
  if (!dbConfig) return;

  setStatus("Testing connection...", "info");

  try {
    const response = await fetch("/validateDb", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dbConfig),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Connection failed: ${errorText || response.status}`);
    }

    setStatus("Connection OK", "success");
  } catch (err) {
    setStatus(err.message || "Connection failed.", "error");
  }
});
//

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PKG Check Utility</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="app">
    <header class="header">
      <div>
        <h1>PKG Check Utility</h1>
        <p>Upload Excel or provide a path, then execute packages and update PKG_STATUS.</p>
      </div>
      <div class="status-badge" id="appStatus">Ready</div>
    </header>

    <section class="card">
      <h2>Database Configuration</h2>
      <p class="hint">
        Use these SQLs in SQL*Plus/PLSQL to fetch details:
        <br />
        Service Name: <span class="mono">SELECT value FROM v$parameter WHERE name = 'service_names';</span>
        <br />
        SID: <span class="mono">SELECT instance_name FROM v$instance;</span>
      </p>
      <div class="grid">
        <div>
          <label>Host/IP</label>
          <input type="text" id="dbHost" placeholder="192.168.40.xxx" />
        </div>
        <div>
          <label>Port</label>
          <input type="number" id="dbPort" placeholder="1521" />
        </div>
        <div>
          <label>Service Name / SID</label>
          <input type="text" id="dbService" placeholder="ORCL" />
        </div>
        <div>
          <label>Username</label>
          <input type="text" id="dbUser" placeholder="testing" />
        </div>
        <div>
          <label>Password</label>
          <input type="password" id="dbPass" placeholder="********" />
        </div>
        <div>
          <label>SQL*Plus Path (optional)</label>
          <input type="text" id="sqlPlusPath" placeholder="C:\\oracle\\bin\\sqlplus.exe or /opt/oracle/sqlplus" />
        </div>
      </div>
      <div class="actions">
        <button id="testDb">Test Connection</button>
      </div>
    </section>

    <section class="card">
      <div class="tabs">
        <button class="tab active" data-tab="upload">Upload Excel</button>
        <button class="tab" data-tab="path">Excel Path</button>
      </div>

      <div class="tab-content active" id="tab-upload">
        <div class="grid">
          <div>
            <label>Excel File (.xls/.xlsx)</label>
            <input type="file" id="uploadFile" accept=".xls,.xlsx" />
          </div>
          <div>
            <label>Select Sheet</label>
            <select id="sheetSelect" disabled>
              <option value="">Upload file first...</option>
            </select>
            <div class="sheet-meta" id="sheetMeta">No file loaded</div>
          </div>
          <div>
            <label>Tester PKG Folder Path</label>
            <input type="text" id="uploadPkgPath" placeholder="D:\\AAZ\\BACKUP\\TESTER" />
            <p class="hint">Only package names starting with <span class="mono">pkg</span> will be processed.</p>
          </div>
        </div>
        <div class="actions">
          <button id="uploadRun">Run Upload Flow</button>
          <button class="ghost" id="downloadBtn" disabled>Download Updated Excel</button>
        </div>
      </div>

      <div class="tab-content" id="tab-path">
        <div class="grid">
          <div>
            <label>Excel File Path</label>
            <input type="text" id="pathExcel" placeholder="D:\\Backup\\CBSV2.xlsx" />
          </div>
          <div>
            <label>Tester PKG Folder Path</label>
            <input type="text" id="pathPkgPath" placeholder="D:\\AAZ\\BACKUP\\TESTER" />
          </div>
        </div>
        <div class="actions">
          <button id="pathRun">Run Path Flow</button>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>Summary</h2>
      <div class="summary" id="summary">
        <div><span>Total</span><strong id="sumTotal">0</strong></div>
        <div><span>Found</span><strong id="sumFound">0</strong></div>
        <div><span>Not Found</span><strong id="sumNotFound">0</strong></div>
        <div><span>Success</span><strong id="sumSuccess">0</strong></div>
        <div><span>Failed</span><strong id="sumFailed">0</strong></div>
      </div>
      <div class="output" id="output"></div>
    </section>
  </div>

  <script src="app.js"></script>
</body>
</html>

//

package com.pkgcheck.util;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.stream.Stream;

public final class PackageSearchUtil {
    private PackageSearchUtil() {
    }

    public static Path findPackage(String rootPath, String packageName) {
        if (rootPath == null || packageName == null) {
            return null;
        }
        Path root = Path.of(rootPath);
        if (!Files.exists(root)) {
            return null;
        }

        String normalized = packageName.trim().toLowerCase(Locale.ROOT);
        if (!normalized.startsWith("pkg")) {
            return null;
        }
        
        // Remove extension if present in the package name from Excel
        String nameWithoutExt = removeExtension(normalized);
        
        try (Stream<Path> paths = Files.walk(root)) {
            return paths
                    .filter(Files::isRegularFile)
                    .filter(path -> {
                        String fileName = path.getFileName().toString().toLowerCase(Locale.ROOT);
                        String fileNameWithoutExt = removeExtension(fileName);
                        if (!fileNameWithoutExt.startsWith("pkg")) {
                            return false;
                        }
                        
                        // Match exact filename OR filename without extension
                        return fileName.equals(normalized) || 
                               fileNameWithoutExt.equals(nameWithoutExt) ||
                               fileNameWithoutExt.equals(normalized) ||
                               fileName.equals(nameWithoutExt);
                    })
                    .findFirst()
                    .orElse(null);
        } catch (IOException ex) {
            return null;
        }
    }
    
    private static String removeExtension(String filename) {
        int lastDot = filename.lastIndexOf('.');
        if (lastDot > 0) {
            return filename.substring(0, lastDot);
        }
        return filename;
    }
}//

package com.pkgcheck.service;

import com.pkgcheck.model.DbConfig;
import com.pkgcheck.model.PkgCheckRequest;
import com.pkgcheck.model.PkgCheckResponse;
import com.pkgcheck.util.ExcelUtil;
import com.pkgcheck.util.FileUtil;
import com.pkgcheck.util.PackageSearchUtil;
import com.pkgcheck.util.PlSqlExecutionUtil;
import com.pkgcheck.util.ResultRow;
import com.pkgcheck.util.RowInfo;
import org.apache.poi.ss.usermodel.Workbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class PkgCheckService {
    private volatile Path latestGeneratedFile;
    private volatile Workbook currentWorkbook;

    public Map<String, Object> getSheetInfo(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream()) {
            Workbook workbook = ExcelUtil.loadWorkbook(inputStream, file.getOriginalFilename());
            List<String> sheetNames = ExcelUtil.getSheetNames(workbook);
            workbook.close();
            
            Map<String, Object> result = new HashMap<>();
            result.put("sheetNames", sheetNames);
            result.put("defaultSheet", sheetNames.isEmpty() ? null : sheetNames.get(0));
            return result;
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to read Excel sheets: " + ex.getMessage(), ex);
        }
    }

    public PkgCheckResponse processUploadedExcel(MultipartFile file, String testerPkgPath, DbConfig dbConfig, Integer sheetIndex) {
        try (InputStream inputStream = file.getInputStream()) {
            Workbook workbook = ExcelUtil.loadWorkbook(inputStream, file.getOriginalFilename());
            Path outputPath = FileUtil.createTempFile("CBSV2_final_updated", ".xlsx");
            
            int actualSheetIndex = (sheetIndex != null && sheetIndex >= 0) ? sheetIndex : 0;
            PkgCheckResponse response = processWorkbook(workbook, testerPkgPath, dbConfig, outputPath, true, actualSheetIndex);
            latestGeneratedFile = outputPath;
            return response;
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to process uploaded Excel: " + ex.getMessage(), ex);
        }
    }

    public PkgCheckResponse processExcelPath(PkgCheckRequest request) {
        Path excelPath = Path.of(request.getExcelPath());
        if (!Files.exists(excelPath)) {
            throw new IllegalArgumentException("Excel path not found: " + request.getExcelPath());
        }

        try (InputStream inputStream = Files.newInputStream(excelPath)) {
            Workbook workbook = ExcelUtil.loadWorkbook(inputStream, excelPath.getFileName().toString());
            int sheetIndex = (request.getSheetIndex() != null && request.getSheetIndex() >= 0) ? request.getSheetIndex() : 0;
            PkgCheckResponse response = processWorkbook(workbook, request.getTesterPkgPath(), request.getDbConfig(), excelPath, false, sheetIndex);
            latestGeneratedFile = excelPath;
            return response;
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to process Excel path: " + ex.getMessage(), ex);
        }
    }

    public Path getLatestGeneratedFile() {
        return latestGeneratedFile;
    }

    public void validateDb(DbConfig dbConfig) {
        try {
            if (PlSqlExecutionUtil.shouldUseSqlPlus(dbConfig)) {
                PlSqlExecutionUtil.validateSqlPlusConnection(dbConfig);
            } else {
                try (java.sql.Connection connection = PlSqlExecutionUtil.createConnection(dbConfig)) {
                    if (connection == null || connection.isClosed()) {
                        throw new IllegalStateException("Connection not established");
                    }
                }
            }
        } catch (Exception ex) {
            throw new IllegalStateException("Database validation failed: " + ex.getMessage(), ex);
        }
    }

    private PkgCheckResponse processWorkbook(Workbook workbook,
                                             String testerPkgPath,
                                             DbConfig dbConfig,
                                             Path outputPath,
                                             boolean alwaysWriteCopy,
                                             int sheetIndex) {
        com.pkgcheck.util.ExcelContext context = ExcelUtil.prepareWorkbook(workbook, sheetIndex);
        com.pkgcheck.util.ColumnInfo columnInfo = ExcelUtil.ensurePkgStatusColumn(context);
        List<RowInfo> packageNames = ExcelUtil.readPackageNames(context);

        int total = 0;
        int found = 0;
        int notFound = 0;
        int success = 0;
        int failed = 0;

        List<ResultRow> results = new ArrayList<>();

        java.sql.Connection connection = null;
        try {
            if (!PlSqlExecutionUtil.shouldUseSqlPlus(dbConfig)) {
                connection = PlSqlExecutionUtil.createConnection(dbConfig);
            }

            for (RowInfo rowInfo : packageNames) {
                String pkgName = rowInfo.getPackageName();
                if (pkgName == null || pkgName.isBlank()) {
                    continue;
                }
                String normalizedPkg = pkgName.trim().toLowerCase(java.util.Locale.ROOT);
                if (!normalizedPkg.startsWith("pkg")) {
                    continue;
                }
                total++;

                Path located = PackageSearchUtil.findPackage(testerPkgPath, pkgName);
                if (located == null) {
                    notFound++;
                    results.add(new ResultRow(rowInfo.getRowIndex(), "NOT FOUND"));
                    System.out.println("Package NOT FOUND: " + pkgName);
                    continue;
                }

                found++;
                System.out.println("Package FOUND: " + pkgName + " at " + located);
                try {
                    if (PlSqlExecutionUtil.shouldUseSqlPlus(dbConfig)) {
                        PlSqlExecutionUtil.executePackageViaSqlPlus(dbConfig, located);
                    } else {
                        PlSqlExecutionUtil.executePackage(connection, located);
                    }
                    success++;
                    results.add(new ResultRow(rowInfo.getRowIndex(), "SUCCESS"));
                    System.out.println("Package EXECUTED successfully: " + pkgName);
                } catch (Exception ex) {
                    failed++;
                    String errorMsg = PlSqlExecutionUtil.sanitizeOracleError(ex);
                    results.add(new ResultRow(rowInfo.getRowIndex(), "FAILED - PL/SQL ERROR: " + errorMsg));
                    System.err.println("Package EXECUTION FAILED: " + pkgName + " - " + errorMsg);
                }
            }
        } catch (Exception ex) {
            throw new IllegalStateException("Database execution failed: " + ex.getMessage(), ex);
        } finally {
            if (connection != null) {
                try {
                    connection.close();
                } catch (Exception ignore) {
                    // ignore
                }
            }
        }

        ExcelUtil.writeResults(context, columnInfo, results);
        ExcelUtil.saveWorkbook(workbook, outputPath, alwaysWriteCopy);

        PkgCheckResponse response = new PkgCheckResponse();
        response.setTotal(total);
        response.setFound(found);
        response.setNotFound(notFound);
        response.setSuccess(success);
        response.setFailed(failed);
        response.setUpdatedFilePath(outputPath.toString());
        response.setDownloadFileName("CBSV2_final_updated.xlsx");
        return response;
    }
}//package com.pkgcheck.util;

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
        String sqlPlus = config.getSqlPlusPath().trim();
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
        String sqlPlus = config.getSqlPlusPath().trim();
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
//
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
    private static final Pattern PACKAGE_PATTERN = Pattern.compile("create\\s+(or\\s+replace\\s+)?package\\s+(body\\s+)?([a-zA-Z0-9_]+)", Pattern.CASE_INSENSITIVE);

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
        String sqlPlus = config.getSqlPlusPath().trim();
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
        String sqlPlus = config.getSqlPlusPath().trim();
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
        String objectName = matcher.group(3);
        if (objectName == null || objectName.isBlank()) {
            return;
        }

        String query = "SELECT line, position, text FROM user_errors WHERE name = ? AND type = ? ORDER BY sequence";
        try (java.sql.PreparedStatement ps = connection.prepareStatement(query)) {
            ps.setString(1, objectName.toUpperCase());
            ps.setString(2, objectType);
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

