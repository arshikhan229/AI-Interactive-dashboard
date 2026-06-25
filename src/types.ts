export interface SheetTab {
  name: string;
  headers: string[];
  rows: Record<string, any>[]; // Each row parsed as a key-value pair based on headers
  rawValues: any[][]; // Original 2D array from sheets
}

export interface SheetSpreadsheet {
  id: string;
  title: string;
  tabs: SheetTab[];
}

export interface GeminiInsight {
  title: string;
  description: string;
  severity: "info" | "warning" | "success";
}

export interface GeminiRecommendation {
  chartType: "bar" | "line" | "area" | "pie" | "scatter" | "heatmap" | "treemap" | "radar";
  title: string;
  xAxisColumn: string;
  yAxisColumns: string[];
  reason: string;
}

export interface GeminiAnalysis {
  summary: string;
  insights: GeminiInsight[];
  recommendations: GeminiRecommendation[];
}

export interface ChartConfiguration {
  type: "bar" | "line" | "area" | "pie" | "scatter" | "heatmap" | "treemap" | "radar";
  title: string;
  xAxisColumn: string;
  yAxisColumns: string[];
  stacked?: boolean;
}
