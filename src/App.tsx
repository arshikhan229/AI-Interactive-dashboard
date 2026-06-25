/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Database, 
  RefreshCw, 
  LogOut, 
  FileSpreadsheet, 
  TrendingUp, 
  Hash, 
  Percent, 
  Eye, 
  HelpCircle,
  AlertCircle,
  Download
} from "lucide-react";

import { 
  initAuth, 
  googleSignIn, 
  logout, 
  getAccessToken 
} from "./lib/firebase";
import { SheetSpreadsheet, SheetTab, GeminiAnalysis, ChartConfiguration, GeminiRecommendation } from "./types";
import { SAMPLE_SPREADSHEET, SAMPLE_ANALYSIS } from "./data/sampleData";

import ChartRenderer from "./components/ChartRenderer";
import DataTable from "./components/DataTable";
import InsightPanel from "./components/InsightPanel";
import MetricCard from "./components/MetricCard";

// Helper to check if a column is numeric
function isNumericColumn(rows: Record<string, any>[], col: string): boolean {
  let validNumCount = 0;
  let nonBlankCount = 0;
  rows.forEach((row) => {
    const val = row[col];
    if (val !== undefined && val !== null && val !== "") {
      nonBlankCount++;
      if (!isNaN(Number(val))) {
        validNumCount++;
      }
    }
  });
  return nonBlankCount > 0 && validNumCount / nonBlankCount > 0.5;
}

// Extract spreadsheet ID from full Google Sheets URL
function extractSpreadsheetId(urlOrId: string): string {
  const match = urlOrId.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : urlOrId.trim();
}

// Convert 2D Sheets values to SheetTab objects
function parseSheetData(name: string, values: any[][]): SheetTab {
  if (!values || values.length === 0) {
    return { name, headers: [], rows: [], rawValues: [] };
  }
  const headers = values[0].map(h => String(h).trim());
  const rows = values.slice(1).map(row => {
    const rowObj: Record<string, any> = {};
    headers.forEach((header, idx) => {
      const cellVal = row[idx];
      if (cellVal === undefined || cellVal === null || cellVal === "") {
        rowObj[header] = null;
      } else {
        const num = Number(cellVal);
        if (!isNaN(num)) {
          rowObj[header] = num;
        } else {
          rowObj[header] = cellVal;
        }
      }
    });
    return rowObj;
  });
  return { name, headers, rows, rawValues: values };
}

export default function App() {
  // Auth state
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Sheets state
  const [sheetUrl, setSheetUrl] = useState("");
  const [spreadsheet, setSpreadsheet] = useState<SheetSpreadsheet>(SAMPLE_SPREADSHEET);
  const [selectedTabName, setSelectedTabName] = useState<string>(SAMPLE_SPREADSHEET.tabs[0]?.name || "");
  const [isLoadingSheet, setIsLoadingSheet] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Dashboard state
  const [chartConfig, setChartConfig] = useState<ChartConfiguration>({
    type: "bar",
    title: "MRR Growth vs Active Users Trend",
    xAxisColumn: "Month",
    yAxisColumns: ["MRR ($)", "Active Users"],
    stacked: false,
  });

  // AI analysis state
  const [aiAnalysis, setAiAnalysis] = useState<GeminiAnalysis | null>(
    SAMPLE_ANALYSIS["SaaS Monthly Metrics"] as GeminiAnalysis
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Initialize Auth state on load
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, accessToken) => {
        setUser(currentUser);
        setToken(accessToken);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  // Handle Google Auth flow
  const handleSignIn = async () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Google Sign-In failed. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setToken(null);
      setNeedsAuth(true);
      // Fallback to sample data on logout
      setSpreadsheet(SAMPLE_SPREADSHEET);
      setSelectedTabName(SAMPLE_SPREADSHEET.tabs[0]?.name || "");
      setChartConfig({
        type: "bar",
        title: "MRR Growth vs Active Users Trend",
        xAxisColumn: "Month",
        yAxisColumns: ["MRR ($)", "Active Users"],
        stacked: false,
      });
      setAiAnalysis(SAMPLE_ANALYSIS["SaaS Monthly Metrics"] as GeminiAnalysis);
    } catch (err) {
      console.error("Logout error", err);
    }
  };

  // Fetch Google Sheets data
  const handleLoadSheet = async (e: FormEvent) => {
    e.preventDefault();
    if (!sheetUrl.trim()) return;
    
    let currentToken = token;
    if (!currentToken) {
      currentToken = await getAccessToken();
    }

    if (!currentToken) {
      setErrorMsg("Please sign in with Google to read spreadsheet data from your drive.");
      return;
    }

    const spreadsheetId = extractSpreadsheetId(sheetUrl);
    setIsLoadingSheet(true);
    setErrorMsg(null);
    setAiAnalysis(null);

    try {
      // 1. Get spreadsheet metadata (title and sheet tabs list)
      const metaRes = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`,
        { headers: { Authorization: `Bearer ${currentToken}` } }
      );
      
      if (!metaRes.ok) {
        if (metaRes.status === 403 || metaRes.status === 401) {
          throw new Error("Access denied. Please check your account has view permissions, or sign in again.");
        }
        throw new Error("Spreadsheet not found. Please verify the URL or spreadsheet ID.");
      }
      
      const metaData = await metaRes.json();
      const title = metaData.properties?.title || "Unnamed Spreadsheet";
      const sheetTitles = metaData.sheets?.map((s: any) => s.properties?.title) || [];
      
      if (sheetTitles.length === 0) {
        throw new Error("No visible sheets found in this file.");
      }

      // 2. Batch get values for all sheets
      const rangesQuery = sheetTitles.map((t: string) => `ranges=${encodeURIComponent(t)}`).join("&");
      const dataRes = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchGet?${rangesQuery}`,
        { headers: { Authorization: `Bearer ${currentToken}` } }
      );
      
      if (!dataRes.ok) {
        throw new Error("Failed to load spreadsheet cell values.");
      }
      
      const dataJSON = await dataRes.json();
      const valueRanges = dataJSON.valueRanges || [];

      // 3. Parse tabs
      const parsedTabs = sheetTitles.map((tabName: string, index: number) => {
        const values = valueRanges[index]?.values || [];
        return parseSheetData(tabName, values);
      });

      // 4. Update state
      setSpreadsheet({
        id: spreadsheetId,
        title,
        tabs: parsedTabs,
      });

      // Select first tab by default
      const firstTab = parsedTabs[0];
      if (firstTab) {
        setSelectedTabName(firstTab.name);
        
        // Auto-configure appropriate columns
        const numCols = firstTab.headers.filter(h => isNumericColumn(firstTab.rows, h));
        setChartConfig({
          type: "bar",
          title: `${firstTab.name} - Dashboard`,
          xAxisColumn: firstTab.headers[0] || "",
          yAxisColumns: numCols.length > 0 ? [numCols[0]] : [],
        });
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred while communicating with the Google Sheets API.");
    } finally {
      setIsLoadingSheet(false);
    }
  };

  // Find currently active tab data
  const currentTab = useMemo(() => {
    return spreadsheet.tabs.find((t) => t.name === selectedTabName) || null;
  }, [spreadsheet, selectedTabName]);

  // Handle Tab Switch
  const handleTabSwitch = (name: string) => {
    setSelectedTabName(name);
    const targetTab = spreadsheet.tabs.find((t) => t.name === name);
    if (targetTab) {
      const numCols = targetTab.headers.filter(h => isNumericColumn(targetTab.rows, h));
      
      // Select appropriate defaults
      let chartType: ChartConfiguration["type"] = "bar";
      if (name.includes("Trend") || name.includes("Monthly")) {
        chartType = "line";
      }

      setChartConfig({
        type: chartType,
        title: `${targetTab.name} Visualization`,
        xAxisColumn: targetTab.headers[0] || "",
        yAxisColumns: numCols.length > 0 ? [numCols[0]] : [],
        stacked: false,
      });

      // Load static sample analysis if running on the sample spreadsheet
      if (spreadsheet.id === "sample-saas-bi" && SAMPLE_ANALYSIS[name]) {
        setAiAnalysis(SAMPLE_ANALYSIS[name] as GeminiAnalysis);
      } else {
        setAiAnalysis(null);
      }
    }
  };

  // Trigger Gemini AI insights via Node Server Proxy
  const handleGenerateInsights = async () => {
    if (!currentTab) return;
    setIsAnalyzing(true);
    setErrorMsg(null);

    // Prepare a lightweight row summary to stay within token sizes safely
    const summarySubset = currentTab.rows.slice(0, 15);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sheetName: currentTab.name,
          headers: currentTab.headers,
          dataSummary: summarySubset,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to parse analysis response.");
      }

      const result = await response.json();
      setAiAnalysis(result);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to analyze data with Gemini AI Co-pilot.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Apply chart configuration recommendation from AI Panel
  const handleApplyRecommendation = (rec: GeminiRecommendation) => {
    setChartConfig({
      type: rec.chartType,
      title: rec.title,
      xAxisColumn: rec.xAxisColumn,
      yAxisColumns: rec.yAxisColumns,
    });
  };

  // KPI calculations
  const totalRowsCount = currentTab?.rows.length || 0;
  const numColumnsCount = currentTab?.headers.length || 0;
  
  const numericHeadersList = useMemo(() => {
    if (!currentTab) return [];
    return currentTab.headers.filter((h) => isNumericColumn(currentTab.rows, h));
  }, [currentTab]);

  const activeMetricColumn = chartConfig.yAxisColumns[0] || null;

  const metricAvgVal = useMemo(() => {
    if (!activeMetricColumn || !currentTab || currentTab.rows.length === 0) return 0;
    const values = currentTab.rows.map(r => Number(r[activeMetricColumn])).filter(v => !isNaN(v));
    if (values.length === 0) return 0;
    return Number((values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(1));
  }, [activeMetricColumn, currentTab]);

  const metricMaxVal = useMemo(() => {
    if (!activeMetricColumn || !currentTab || currentTab.rows.length === 0) return 0;
    const values = currentTab.rows.map(r => Number(r[activeMetricColumn])).filter(v => !isNaN(v));
    if (values.length === 0) return 0;
    return Math.max(...values);
  }, [activeMetricColumn, currentTab]);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      {/* Dynamic Navigation Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl text-white shadow-md shadow-blue-500/10">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                Remix BI Dashboard
                <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase">
                  v2.0
                </span>
              </h1>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                Real-Time Sheet Analytics Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* User Profile or Login Trigger */}
            {needsAuth ? (
              <button
                onClick={handleSignIn}
                disabled={isLoggingIn}
                className="gsi-material-button text-xs font-semibold hover:shadow-md transition-all cursor-pointer"
                id="google-signin-btn"
              >
                <div className="gsi-material-button-state"></div>
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: "block" }}>
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                      <path fill="none" d="M0 0h48v48H0z"></path>
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">Sign in with Google</span>
                </div>
              </button>
            ) : (
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-2xl p-1.5 pr-4 shrink-0">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} referrerPolicy="no-referrer" className="w-8 h-8 rounded-xl object-cover shadow-sm" />
                ) : (
                  <div className="w-8 h-8 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-bold text-xs">
                    {user.displayName?.charAt(0) || "U"}
                  </div>
                )}
                <div className="hidden md:block">
                  <p className="text-xs font-bold text-slate-800">{user.displayName || "Google User"}</p>
                  <p className="text-[10px] font-semibold text-slate-400 truncate max-w-32">{user.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  title="Disconnect Google Auth"
                  className="p-1.5 hover:bg-slate-200/50 rounded-lg text-slate-400 hover:text-slate-700 transition-colors ml-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 mt-8 space-y-8">
        {/* Error Notification Bar */}
        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3 bg-red-50 border border-red-100 p-4.5 rounded-2xl text-red-800"
          >
            <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
            <div>
              <p className="text-sm font-bold">Operation Alert</p>
              <p className="text-xs font-semibold text-red-700/95 mt-0.5 leading-relaxed">{errorMsg}</p>
            </div>
          </motion.div>
        )}

        {/* Setup / Google Sheets loader Panel */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4 space-y-1.5">
            <h2 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
              <Database className="w-4 h-4 text-indigo-500" />
              Source Connection
            </h2>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              Analyze pre-loaded sample datasets, or connect Google Sheets dynamically from your account.
            </p>
          </div>

          <div className="md:col-span-8">
            {needsAuth ? (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4.5 bg-slate-50/50 border border-dashed border-slate-200/60 rounded-xl p-5 justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-700">Connect Google Sheets Account</p>
                  <p className="text-[11px] text-slate-400 font-medium mt-1">
                    Authenticating allows importing spreadsheet tables instantly from your Drive list.
                  </p>
                </div>
                <button
                  onClick={handleSignIn}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shrink-0 cursor-pointer shadow-xs"
                >
                  Authorize Google Sheets
                </button>
              </div>
            ) : (
              <form onSubmit={handleLoadSheet} className="flex flex-col sm:flex-row items-stretch gap-3">
                <input
                  type="text"
                  placeholder="Paste Google Sheet URL or Spreadsheet ID..."
                  value={sheetUrl}
                  onChange={(e) => setSheetUrl(e.target.value)}
                  disabled={isLoadingSheet}
                  className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-semibold text-slate-800 placeholder-slate-400"
                />
                <button
                  type="submit"
                  disabled={isLoadingSheet || !sheetUrl.trim()}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors shrink-0 shadow-xs cursor-pointer"
                >
                  {isLoadingSheet ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      Load Spreadsheet
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Current Active Sheet Title and Tab switcher */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-indigo-600 uppercase">
              Current Dataset
            </span>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight mt-1">
              {spreadsheet.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 max-w-full">
            {spreadsheet.tabs.map((tab) => {
              const isActive = selectedTabName === tab.name;
              return (
                <button
                  key={tab.name}
                  onClick={() => handleTabSwitch(tab.name)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-slate-800 text-white shadow-xs"
                      : "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200/60"
                  }`}
                >
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* KPI Scorecard Metrics Container */}
        {currentTab && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <MetricCard
              title="Rows Loaded"
              value={totalRowsCount}
              description="Total records in selected sheet"
              icon={<Hash className="w-4 h-4 text-slate-500" />}
            />
            <MetricCard
              title="Total Dimension Columns"
              value={numColumnsCount}
              description={`${numericHeadersList.length} numerical metrics detected`}
              icon={<Database className="w-4 h-4 text-slate-500" />}
            />
            {activeMetricColumn ? (
              <>
                <MetricCard
                  title={`Avg of ${activeMetricColumn.replace(/\s*\(.*\)/g, "")}`}
                  value={metricAvgVal.toLocaleString()}
                  description="Average across all data rows"
                  icon={<TrendingUp className="w-4 h-4 text-indigo-500" />}
                />
                <MetricCard
                  title={`Max of ${activeMetricColumn.replace(/\s*\(.*\)/g, "")}`}
                  value={metricMaxVal.toLocaleString()}
                  description="Peak value recorded in columns"
                  icon={<Percent className="w-4 h-4 text-emerald-500" />}
                />
              </>
            ) : (
              <>
                <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col justify-center items-center text-center text-slate-400">
                  <HelpCircle className="w-6 h-6 mb-1 text-slate-300" />
                  <p className="text-xs font-bold">Select Y-Axis Metric</p>
                  <p className="text-[10px] mt-0.5">Metrics will update dynamically</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col justify-center items-center text-center text-slate-400">
                  <Eye className="w-6 h-6 mb-1 text-slate-300" />
                  <p className="text-xs font-bold">Interactive Layout</p>
                  <p className="text-[10px] mt-0.5 font-medium">Use controls in visualizer</p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Layout: Visualizer & AI Co-Pilot split panels */}
        {currentTab && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Main Interactive visualizer panel */}
            <div className="xl:col-span-8">
              <ChartRenderer
                data={currentTab.rows}
                headers={currentTab.headers}
                config={chartConfig}
                onConfigChange={setChartConfig}
              />
            </div>

            {/* AI Insights & recommendations panel */}
            <div className="xl:col-span-4">
              <InsightPanel
                analysis={aiAnalysis}
                isLoading={isAnalyzing}
                onTriggerAnalysis={handleGenerateInsights}
                onApplyRecommendation={handleApplyRecommendation}
                hasData={currentTab.rows.length > 0}
              />
            </div>
          </div>
        )}

        {/* Raw Data table section */}
        {currentTab && (
          <div className="pt-2">
            <DataTable 
              headers={currentTab.headers} 
              rows={currentTab.rows} 
            />
          </div>
        )}
      </main>
    </div>
  );
}
