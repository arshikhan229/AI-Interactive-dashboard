import { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Treemap,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import {
  BarChart3,
  LineChart as LineIcon,
  AreaChart as AreaIcon,
  PieChart as PieIcon,
  ScatterChart as ScatterIcon,
  Grid as GridIcon,
  Layout as LayoutIcon,
  Radar as RadarIcon,
  Layers,
  Settings,
  Palette,
} from "lucide-react";
import { ChartConfiguration } from "../types";

const hexToRgb = (hex: string) => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  const fullHex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b);
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 99, g: 102, b: 241 }; // default Indigo
};

interface ChartRendererProps {
  data: Record<string, any>[];
  headers: string[];
  config: ChartConfiguration;
  onConfigChange: (newConfig: ChartConfiguration) => void;
}

const COLOR_PALETTES = {
  indigoBreeze: {
    name: "Indigo Breeze",
    colors: ["#6366f1", "#0ea5e9", "#14b8a6", "#a855f7", "#ec4899"],
  },
  emeraldSea: {
    name: "Emerald Sea",
    colors: ["#10b981", "#059669", "#34d399", "#06b6d4", "#3b82f6"],
  },
  sunriseOrange: {
    name: "Sunrise Warmth",
    colors: ["#f97316", "#eab308", "#ef4444", "#f43f5e", "#db2777"],
  },
  slateClassic: {
    name: "Classic Slate",
    colors: ["#475569", "#64748b", "#94a3b8", "#cbd5e1", "#334155"],
  },
  midnightCosmic: {
    name: "Cosmic Glow",
    colors: ["#8b5cf6", "#ec4899", "#f43f5e", "#3b82f6", "#06b6d4"],
  },
};

type PaletteKey = keyof typeof COLOR_PALETTES;

export default function ChartRenderer({ data, headers, config, onConfigChange }: ChartRendererProps) {
  const [activePalette, setActivePalette] = useState<PaletteKey>("indigoBreeze");
  const [showSettings, setShowSettings] = useState(true);

  const colors = COLOR_PALETTES[activePalette].colors;

  // Filter out columns that are primarily string or empty
  const numericColumns = useMemo(() => {
    return headers.filter((h) => {
      // Check if most values are parseable as numbers
      let validNumCount = 0;
      let nonBlankCount = 0;
      data.forEach((row) => {
        const val = row[h];
        if (val !== undefined && val !== null && val !== "") {
          nonBlankCount++;
          if (!isNaN(Number(val))) {
            validNumCount++;
          }
        }
      });
      return nonBlankCount > 0 && validNumCount / nonBlankCount > 0.5;
    });
  }, [headers, data]);

  // Clean data for Recharts (ensuring numbers are numbers, strings are strings)
  const chartData = useMemo(() => {
    return data.map((row) => {
      const cleanRow: Record<string, any> = { ...row };
      headers.forEach((h) => {
        const val = row[h];
        const num = Number(val);
        if (!isNaN(num) && val !== "" && val !== null) {
          cleanRow[h] = num;
        } else {
          cleanRow[h] = val;
        }
      });
      return cleanRow;
    });
  }, [data, headers]);

  // Specific data mapping for Pie Chart (summarizing a single column grouped by X-axis category)
  const pieChartData = useMemo(() => {
    if (config.type !== "pie" || !config.xAxisColumn || config.yAxisColumns.length === 0) return [];

    const yCol = config.yAxisColumns[0];
    const grouped: Record<string, number> = {};

    chartData.forEach((row) => {
      const xVal = String(row[config.xAxisColumn] || "Other");
      const yVal = Number(row[yCol]) || 0;
      grouped[xVal] = (grouped[xVal] || 0) + yVal;
    });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value: Number(value.toFixed(2)),
    }));
  }, [chartData, config]);

  // Specific data mapping for Treemap (aggregating values by X-axis categories)
  const treemapChartData = useMemo(() => {
    if (config.type !== "treemap" || !config.xAxisColumn || config.yAxisColumns.length === 0) return [];

    const yCol = config.yAxisColumns[0];
    const grouped: Record<string, number> = {};

    chartData.forEach((row) => {
      const name = String(row[config.xAxisColumn] || "Other");
      const val = Number(row[yCol]) || 0;
      grouped[name] = (grouped[name] || 0) + val;
    });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value: Math.max(0, Number(value.toFixed(2))), // size must be positive
    }));
  }, [chartData, config]);

  const handleTypeChange = (type: ChartConfiguration["type"]) => {
    onConfigChange({
      ...config,
      type,
      // Stack is default false
      stacked: type === "bar" || type === "area" ? config.stacked : undefined,
    });
  };

  const handleXAxisChange = (xAxisColumn: string) => {
    onConfigChange({ ...config, xAxisColumn });
  };

  const handleYAxisToggle = (column: string) => {
    let yAxisColumns = [...config.yAxisColumns];
    if (config.type === "pie" || config.type === "scatter" || config.type === "treemap") {
      // Pie, Scatter, and Treemap only allow one Y-Axis column at a time
      yAxisColumns = [column];
    } else {
      if (yAxisColumns.includes(column)) {
        if (yAxisColumns.length > 1) {
          yAxisColumns = yAxisColumns.filter((c) => c !== column);
        }
      } else {
        yAxisColumns.push(column);
      }
    }
    onConfigChange({ ...config, yAxisColumns });
  };

  const toggleStack = () => {
    onConfigChange({ ...config, stacked: !config.stacked });
  };

  const renderChart = () => {
    if (chartData.length === 0) {
      return (
        <div className="flex items-center justify-center h-80 text-slate-400 font-medium">
          No data available to display.
        </div>
      );
    }

    if (!config.xAxisColumn || config.yAxisColumns.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-80 text-slate-400">
          <Settings className="w-8 h-8 mb-2 animate-spin-slow text-slate-300" />
          <p className="font-semibold text-sm">Configure your chart dimensions</p>
          <p className="text-xs text-slate-400 mt-1">Please select an X-Axis and at least one Y-Axis column</p>
        </div>
      );
    }

    const aspect = 1.6;

    switch (config.type) {
      case "line":
        return (
          <ResponsiveContainer width="100%" aspect={aspect}>
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey={config.xAxisColumn} stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }}
              />
              <Legend wrapperStyle={{ paddingTop: "10px" }} />
              {config.yAxisColumns.map((col, idx) => (
                <Line
                  key={col}
                  type="monotone"
                  dataKey={col}
                  stroke={colors[idx % colors.length]}
                  strokeWidth={2.5}
                  activeDot={{ r: 6 }}
                  dot={{ r: 3 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      case "bar":
        return (
          <ResponsiveContainer width="100%" aspect={aspect}>
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey={config.xAxisColumn} stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }}
              />
              <Legend wrapperStyle={{ paddingTop: "10px" }} />
              {config.yAxisColumns.map((col, idx) => (
                <Bar
                  key={col}
                  dataKey={col}
                  fill={colors[idx % colors.length]}
                  stackId={config.stacked ? "stack" : undefined}
                  radius={config.stacked ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case "area":
        return (
          <ResponsiveContainer width="100%" aspect={aspect}>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <defs>
                {config.yAxisColumns.map((col, idx) => (
                  <linearGradient key={col} id={`gradient-${col}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors[idx % colors.length]} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={colors[idx % colors.length]} stopOpacity={0.0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey={config.xAxisColumn} stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }}
              />
              <Legend wrapperStyle={{ paddingTop: "10px" }} />
              {config.yAxisColumns.map((col, idx) => (
                <Area
                  key={col}
                  type="monotone"
                  dataKey={col}
                  stroke={colors[idx % colors.length]}
                  strokeWidth={2}
                  fill={`url(#gradient-${col})`}
                  stackId={config.stacked ? "stack" : undefined}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        );

      case "pie":
        return (
          <ResponsiveContainer width="100%" aspect={aspect}>
            <PieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                innerRadius="40%"
                outerRadius="75%"
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              >
                {pieChartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }}
              />
              <Legend layout="horizontal" verticalAlign="bottom" align="center" />
            </PieChart>
          </ResponsiveContainer>
        );

      case "scatter":
        return (
          <ResponsiveContainer width="100%" aspect={aspect}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" dataKey={config.xAxisColumn} name={config.xAxisColumn} stroke="#94a3b8" fontSize={12} />
              <YAxis type="number" dataKey={config.yAxisColumns[0]} name={config.yAxisColumns[0]} stroke="#94a3b8" fontSize={12} />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }}
              />
              <Legend wrapperStyle={{ paddingTop: "10px" }} />
              <Scatter name={`${config.yAxisColumns[0]} vs ${config.xAxisColumn}`} data={chartData} fill={colors[0]} />
            </ScatterChart>
          </ResponsiveContainer>
        );

      case "heatmap": {
        const xValues = chartData.map(row => String(row[config.xAxisColumn] || ""));
        const yCols = config.yAxisColumns;

        // Calculate min/max for each Y column to normalize colors
        const colBounds = yCols.reduce((acc, col) => {
          const vals = chartData.map(d => Number(d[col])).filter(v => !isNaN(v));
          acc[col] = {
            min: Math.min(...vals, 0),
            max: Math.max(...vals, 1),
          };
          return acc;
        }, {} as Record<string, { min: number; max: number }>);

        const baseColorHex = colors[0];
        const rgb = hexToRgb(baseColorHex);

        return (
          <div className="overflow-x-auto py-2">
            <div className="min-w-[600px] select-none font-sans">
              <div className="grid border-b border-slate-200 pb-2 mb-2 font-semibold text-xs text-slate-500 uppercase tracking-wider text-center" style={{ gridTemplateColumns: `150px repeat(${chartData.length}, 1fr)` }}>
                <div className="text-left font-bold text-slate-400">Metric</div>
                {xValues.map((val, idx) => (
                  <div key={idx} className="truncate px-1" title={val}>{val}</div>
                ))}
              </div>
              
              <div className="space-y-2">
                {yCols.map((col) => {
                  const bounds = colBounds[col] || { min: 0, max: 1 };
                  const range = bounds.max - bounds.min || 1;
                  
                  return (
                    <div 
                      key={col} 
                      className="grid items-center text-xs text-center font-medium"
                      style={{ gridTemplateColumns: `150px repeat(${chartData.length}, 1fr)` }}
                    >
                      <div className="text-left font-bold text-slate-600 pr-3 truncate" title={col}>
                        {col}
                      </div>

                      {chartData.map((row, idx) => {
                        const val = Number(row[col]) || 0;
                        const pct = Math.max(0, Math.min(1, (val - bounds.min) / range));
                        const cellBg = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.1 + pct * 0.9})`;
                        const textColor = pct > 0.55 ? "text-white" : "text-slate-800";
                        
                        return (
                          <div
                            key={idx}
                            style={{ backgroundColor: cellBg }}
                            className={`py-3.5 mx-0.5 rounded-lg border border-white/40 transition-all duration-150 hover:scale-105 hover:shadow-xs relative group/cell cursor-help flex flex-col justify-center items-center ${textColor}`}
                          >
                            <span className="font-mono font-bold text-[10px]">
                              {val >= 1000000 
                                ? `${(val / 1000000).toFixed(1)}M` 
                                : val >= 1000 
                                  ? `${(val / 1000).toFixed(1)}k` 
                                  : val.toFixed(1).replace(/\.0$/, "")}
                            </span>
                            
                            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white rounded-lg p-3.5 text-left opacity-0 pointer-events-none group-hover/cell:opacity-100 transition-opacity duration-150 shadow-lg text-xs z-30 w-52 leading-relaxed">
                              <p className="font-bold border-b border-slate-700 pb-1 mb-1.5 text-indigo-300">
                                {row[config.xAxisColumn]}
                              </p>
                              <p className="font-semibold text-slate-300">{col}:</p>
                              <p className="font-mono text-sm font-bold mt-0.5">
                                {typeof val === "number" ? val.toLocaleString() : val}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-1">
                                Intensity: <span className="font-bold text-emerald-400">{(pct * 100).toFixed(0)}%</span>
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }

      case "treemap":
        return (
          <ResponsiveContainer width="100%" aspect={aspect}>
            <Treemap
              data={treemapChartData}
              dataKey="value"
              aspectRatio={4 / 3}
              stroke="#fff"
              fill={colors[0]}
            >
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }}
                formatter={(value: any) => [Number(value).toLocaleString(), config.yAxisColumns[0]]}
              />
            </Treemap>
          </ResponsiveContainer>
        );

      case "radar":
        return (
          <ResponsiveContainer width="100%" aspect={aspect}>
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey={config.xAxisColumn} stroke="#94a3b8" fontSize={11} />
              <PolarRadiusAxis stroke="#cbd5e1" fontSize={10} angle={30} />
              {config.yAxisColumns.map((col, idx) => (
                <Radar
                  key={col}
                  name={col}
                  dataKey={col}
                  stroke={colors[idx % colors.length]}
                  fill={colors[idx % colors.length]}
                  fillOpacity={0.25}
                />
              ))}
              <Tooltip
                contentStyle={{ backgroundColor: "#ffffff", borderRadius: "12px", border: "1px solid #f1f5f9", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)" }}
              />
              <Legend wrapperStyle={{ paddingTop: "10px" }} />
            </RadarChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs">
      {/* Header with quick layout settings */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-800 tracking-tight">
            {config.title || "Interactive Visualizer"}
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Customize parameters and choose chart themes dynamically
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Palette Selector */}
          <div className="flex items-center gap-1.5 border border-slate-200 rounded-xl px-2 py-1 bg-slate-50">
            <Palette className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={activePalette}
              onChange={(e) => setActivePalette(e.target.value as PaletteKey)}
              className="text-xs font-semibold bg-transparent border-0 focus:outline-hidden focus:ring-0 text-slate-600 cursor-pointer"
            >
              {Object.entries(COLOR_PALETTES).map(([key, palette]) => (
                <option key={key} value={key}>
                  {palette.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              showSettings
                ? "bg-blue-50 border-blue-200 text-blue-600"
                : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Settings Panel */}
        {showSettings && (
          <div className="lg:col-span-1 space-y-5 bg-slate-50/50 border border-slate-100 p-5 rounded-xl">
            {/* Chart Type Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                Chart Type
              </label>
              <div className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => handleTypeChange("bar")}
                  title="Bar Chart"
                  className={`p-2 rounded-lg flex justify-center items-center transition-all cursor-pointer ${
                    config.type === "bar" ? "bg-white text-blue-600 shadow-xs animate-fade-in" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleTypeChange("line")}
                  title="Line Chart"
                  className={`p-2 rounded-lg flex justify-center items-center transition-all cursor-pointer ${
                    config.type === "line" ? "bg-white text-blue-600 shadow-xs animate-fade-in" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <LineIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleTypeChange("area")}
                  title="Area Chart"
                  className={`p-2 rounded-lg flex justify-center items-center transition-all cursor-pointer ${
                    config.type === "area" ? "bg-white text-blue-600 shadow-xs animate-fade-in" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <AreaIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleTypeChange("pie")}
                  title="Pie Chart"
                  className={`p-2 rounded-lg flex justify-center items-center transition-all cursor-pointer ${
                    config.type === "pie" ? "bg-white text-blue-600 shadow-xs animate-fade-in" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <PieIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleTypeChange("scatter")}
                  title="Scatter Plot"
                  className={`p-2 rounded-lg flex justify-center items-center transition-all cursor-pointer ${
                    config.type === "scatter" ? "bg-white text-blue-600 shadow-xs animate-fade-in" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <ScatterIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleTypeChange("heatmap")}
                  title="Correlation Heatmap"
                  className={`p-2 rounded-lg flex justify-center items-center transition-all cursor-pointer ${
                    config.type === "heatmap" ? "bg-white text-blue-600 shadow-xs animate-fade-in" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <GridIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleTypeChange("treemap")}
                  title="Hierarchical Treemap"
                  className={`p-2 rounded-lg flex justify-center items-center transition-all cursor-pointer ${
                    config.type === "treemap" ? "bg-white text-blue-600 shadow-xs animate-fade-in" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <LayoutIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleTypeChange("radar")}
                  title="Radar Chart"
                  className={`p-2 rounded-lg flex justify-center items-center transition-all cursor-pointer ${
                    config.type === "radar" ? "bg-white text-blue-600 shadow-xs animate-fade-in" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <RadarIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* X-Axis Field Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                X-Axis (Dimension)
              </label>
              <select
                value={config.xAxisColumn || ""}
                onChange={(e) => handleXAxisChange(e.target.value)}
                className="w-full text-sm font-semibold bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500/15 cursor-pointer"
              >
                <option value="" disabled>
                  Select Column
                </option>
                {headers.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* Y-Axis Metrics Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                {config.type === "pie" || config.type === "scatter"
                  ? "Y-Axis Metric"
                  : "Y-Axis Metrics (Multi-Select)"}
              </label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto border border-slate-200/60 rounded-xl p-3 bg-white scrollbar-thin">
                {numericColumns.length === 0 ? (
                  <p className="text-xs text-slate-400 py-1 font-medium">No numerical columns detected.</p>
                ) : (
                  numericColumns.map((col) => {
                    const isSelected = config.yAxisColumns.includes(col);
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => handleYAxisToggle(col)}
                        className={`w-full flex items-center justify-between text-xs font-semibold px-2.5 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                          isSelected
                            ? "bg-blue-50 border-blue-200 text-blue-700"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span className="truncate pr-2">{col}</span>
                        {isSelected && <span className="w-1.5 h-1.5 bg-blue-500 rounded-full shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Stack option for bar/area charts */}
            {(config.type === "bar" || config.type === "area") && config.yAxisColumns.length > 1 && (
              <div className="pt-2 border-t border-slate-200/60">
                <button
                  type="button"
                  onClick={toggleStack}
                  className={`w-full flex items-center justify-center gap-2 py-2 border rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    config.stacked
                      ? "bg-slate-800 border-slate-800 text-white"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {config.stacked ? "Unstack Series" : "Stack Series"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Chart Viewport */}
        <div className={`flex-1 ${showSettings ? "lg:col-span-3" : "lg:col-span-4"} bg-slate-50/20 border border-slate-100 rounded-xl p-4 flex flex-col justify-center`}>
          {renderChart()}
        </div>
      </div>
    </div>
  );
}
