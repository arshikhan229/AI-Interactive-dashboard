import { GeminiAnalysis, GeminiRecommendation } from "../types";
import { Sparkles, BarChart3, LineChart, AreaChart, PieChart, ScatterChart, CheckCircle2, AlertTriangle, Info, ArrowUpRight } from "lucide-react";

interface InsightPanelProps {
  analysis: GeminiAnalysis | null;
  isLoading: boolean;
  onApplyRecommendation: (rec: GeminiRecommendation) => void;
  onTriggerAnalysis: () => void;
  hasData: boolean;
}

export default function InsightPanel({
  analysis,
  isLoading,
  onApplyRecommendation,
  onTriggerAnalysis,
  hasData,
}: InsightPanelProps) {
  const getChartIcon = (type: string) => {
    switch (type) {
      case "bar":
        return <BarChart3 className="w-4 h-4 text-indigo-500" />;
      case "line":
        return <LineChart className="w-4 h-4 text-indigo-500" />;
      case "area":
        return <AreaChart className="w-4 h-4 text-indigo-500" />;
      case "pie":
        return <PieChart className="w-4 h-4 text-indigo-500" />;
      case "scatter":
        return <ScatterChart className="w-4 h-4 text-indigo-500" />;
      default:
        return <BarChart3 className="w-4 h-4 text-indigo-500" />;
    }
  };

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case "success":
        return {
          bg: "bg-emerald-50 border-emerald-100/60",
          text: "text-emerald-800",
          descText: "text-emerald-700/80",
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />,
        };
      case "warning":
        return {
          bg: "bg-amber-50 border-amber-100/60",
          text: "text-amber-800",
          descText: "text-amber-700/80",
          icon: <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />,
        };
      default:
        return {
          bg: "bg-blue-50 border-blue-100/60",
          text: "text-blue-800",
          descText: "text-blue-700/80",
          icon: <Info className="w-4 h-4 text-blue-500 shrink-0" />,
        };
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-purple-50 rounded-xl text-purple-600 border border-purple-100">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-800 tracking-tight">AI Co-Pilot Insights</h2>
            <p className="text-xs text-slate-500 font-medium">Automatic data analysis and pattern recognition</p>
          </div>
        </div>

        {hasData && (
          <button
            onClick={onTriggerAnalysis}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xs hover:shadow-md cursor-pointer"
          >
            {isLoading ? (
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing...
              </span>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Generate Insights
              </>
            )}
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center space-y-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
            <Sparkles className="w-5 h-5 text-indigo-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-sm text-slate-700">Gemini is analyzing the sheet...</p>
            <p className="text-xs text-slate-400 mt-1">Extracting trends, calculating margins, and generating visual plans</p>
          </div>
        </div>
      ) : analysis ? (
        <div className="space-y-6 animate-fade-in">
          {/* Summary Box */}
          <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Executive Summary</h3>
            <p className="text-sm font-medium text-slate-600 leading-relaxed">{analysis.summary}</p>
          </div>

          {/* Key Findings */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Key Analytical Insights</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysis.insights.map((insight, idx) => {
                const styles = getSeverityStyles(insight.severity);
                return (
                  <div
                    key={idx}
                    className={`p-4.5 rounded-xl border flex gap-3 ${styles.bg} transition-all hover:-translate-y-0.5`}
                  >
                    {styles.icon}
                    <div>
                      <h4 className={`text-sm font-semibold ${styles.text} tracking-tight`}>{insight.title}</h4>
                      <p className={`text-xs font-medium mt-1.5 leading-relaxed ${styles.descText}`}>
                        {insight.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart recommendations */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Recommended Visualizers</h3>
            <div className="space-y-3">
              {analysis.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="p-4 border border-slate-100 rounded-xl hover:border-indigo-100 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white hover:bg-slate-50/30 group"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-indigo-50 border border-indigo-100/40 rounded-xl text-indigo-600 shrink-0">
                      {getChartIcon(rec.chartType)}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 tracking-tight flex items-center gap-1.5">
                        {rec.title}
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase">
                          {rec.chartType}
                        </span>
                      </h4>
                      <p className="text-xs font-medium text-slate-500 mt-1 leading-relaxed max-w-2xl">
                        {rec.reason}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[11px] text-slate-400 font-semibold font-mono">
                        <span>X-Axis: {rec.xAxisColumn}</span>
                        <span className="text-slate-300">•</span>
                        <span>Y-Axis: {rec.yAxisColumns.join(", ")}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onApplyRecommendation(rec)}
                    className="flex items-center gap-1 shrink-0 px-3 py-1.5 bg-slate-50 group-hover:bg-indigo-600 text-slate-600 group-hover:text-white border border-slate-200 group-hover:border-indigo-600 rounded-lg text-xs font-semibold transition-all shadow-xs cursor-pointer"
                  >
                    Apply Chart
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="py-10 text-center bg-slate-50/40 border border-dashed border-slate-200 rounded-xl">
          <Sparkles className="w-7 h-7 mx-auto text-slate-300 mb-2 animate-pulse" />
          <p className="text-sm font-semibold text-slate-600">No Insights Generated Yet</p>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Click the "Generate Insights" button to send this sheet's metadata to Gemini for deep analysis.
          </p>
        </div>
      )}
    </div>
  );
}
