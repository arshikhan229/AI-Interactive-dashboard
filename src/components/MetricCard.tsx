import { ReactNode } from "react";

interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: ReactNode;
  trend?: {
    value: number;
    label: string;
    isPositive: boolean;
  };
}

export default function MetricCard({ title, value, description, icon, trend }: MetricCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs hover:shadow-md hover:border-slate-200 transition-all duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 tracking-tight">{title}</p>
          <h3 className="text-2xl font-semibold text-slate-900 mt-2 font-sans tracking-tight">
            {value}
          </h3>
        </div>
        {icon && (
          <div className="p-3 bg-slate-50 rounded-xl text-slate-600 border border-slate-100">
            {icon}
          </div>
        )}
      </div>
      
      {(description || trend) && (
        <div className="flex items-center gap-2 mt-4">
          {trend && (
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center ${
                trend.isPositive
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                  : "bg-rose-50 text-rose-700 border border-rose-100"
              }`}
            >
              {trend.isPositive ? "+" : ""}
              {trend.value}%
            </span>
          )}
          {description && (
            <span className="text-xs text-slate-400 font-medium leading-none">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
