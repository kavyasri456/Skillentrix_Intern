import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip
} from "recharts";
import { CandidateEvaluation } from "../types";
import { Award, CheckCircle, AlertTriangle, Lightbulb } from "lucide-react";

interface CandidateRadarChartProps {
  evaluation: CandidateEvaluation;
}

export function CandidateRadarChart({ evaluation }: CandidateRadarChartProps) {
  const [viewMode, setViewMode] = useState<"all" | "core" | "competencies">("all");

  // Compile skills safely for radar visualizer
  const chartData = useMemo(() => {
    const matched = evaluation.matchedSkills || [];
    const missing = evaluation.missingSkills || [];
    const additional = evaluation.additionalSkills || [];

    const items: Array<{
      skill: string;
      fullName: string;
      type: "matched" | "missing" | "additional";
      candidate: number;
      required: number;
    }> = [];

    // 1. Add Matched Skills
    matched.forEach((s) => {
      items.push({
        skill: s.length > 14 ? s.substring(0, 12) + "..." : s,
        fullName: s,
        type: "matched",
        candidate: 100,
        required: 100
      });
    });

    // 2. Add Missing Skills
    missing.forEach((s) => {
      items.push({
        skill: s.length > 14 ? s.substring(0, 12) + "..." : s,
        fullName: s,
        type: "missing",
        candidate: 10,
        required: 100
      });
    });

    // 3. Add Additional Skills
    additional.forEach((s) => {
      items.push({
        skill: s.length > 14 ? s.substring(0, 12) + "..." : s,
        fullName: s,
        type: "additional",
        candidate: 85,
        required: 20 // Not strictly required, but Candidate exceeds it!
      });
    });

    // Filter based on viewMode selection to prevent chart overcrowding
    if (viewMode === "core") {
      // Show only direct job requirements (matched + missing)
      return items.filter(item => item.type === "matched" || item.type === "missing").slice(0, 12);
    } else if (viewMode === "competencies") {
      // Highlight candidate strong points (matched + additional)
      return items.filter(item => item.type === "matched" || item.type === "additional").slice(0, 12);
    }

    // Default: balanced snapshot of up to 10 prominent metrics
    // Combine them prioritizing matched, then missing, then additional
    const balanced: typeof items = [];
    const maxItems = 9;

    let mIdx = 0, miIdx = 0, aIdx = 0;
    while (balanced.length < maxItems && (mIdx < matched.length || miIdx < missing.length || aIdx < additional.length)) {
      if (mIdx < matched.length && balanced.length < maxItems) {
        balanced.push(items.find(x => x.fullName === matched[mIdx])!);
        mIdx++;
      }
      if (miIdx < missing.length && balanced.length < maxItems) {
        balanced.push(items.find(x => x.fullName === missing[miIdx])!);
        miIdx++;
      }
      if (aIdx < additional.length && balanced.length < maxItems) {
        balanced.push(items.find(x => x.fullName === additional[aIdx])!);
        aIdx++;
      }
    }

    return balanced.filter(Boolean);
  }, [evaluation, viewMode]);

  // Handle empty state gracefully
  if (chartData.length < 3) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col items-center justify-center min-h-[320bp] text-center">
        <Award className="w-10 h-10 text-slate-300 mb-3" />
        <p className="text-sm font-bold text-slate-800">Visual Skill Map Unavailable</p>
        <p className="text-xs text-slate-500 max-w-sm mt-1">
          The candidate profile requires at least 3 mapped skills or requirements to construct a radar analysis diagram.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-slate-100 pb-4">
        <div>
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Award className="w-4.5 h-4.5 text-indigo-500 shrink-0" />
            Skills Proficiency Mapping
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">Visual fit overview vs. core role requirements.</p>
        </div>

        {/* View toggles */}
        <div className="flex bg-slate-100 p-1 rounded-lg self-start sm:self-center">
          <button
            onClick={() => setViewMode("all")}
            className={`text-[10px] sm:text-xs px-2.5 py-1 rounded-md font-bold transition-all ${
              viewMode === "all" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            All Skills
          </button>
          <button
            onClick={() => setViewMode("core")}
            className={`text-[10px] sm:text-xs px-2.5 py-1 rounded-md font-bold transition-all ${
              viewMode === "core" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Required Only
          </button>
          <button
            onClick={() => setViewMode("competencies")}
            className={`text-[10px] sm:text-xs px-2.5 py-1 rounded-md font-bold transition-all ${
              viewMode === "competencies" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Strengths
          </button>
        </div>
      </div>

      {/* Radar Chart Visualizer Stage */}
      <div className="flex-1 min-h-[290px] relative flex items-center justify-center">
        <ResponsiveContainer width="100%" height={290}>
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
            <PolarGrid stroke="#e2e8f0" strokeDasharray="3 3" />
            <PolarAngleAxis
              dataKey="skill"
              tick={{ fill: "#475569", fontSize: 10, fontWeight: 600 }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              tick={{ fill: "#94a3b8", fontSize: 8 }}
              tickCount={5}
            />
            
            <Radar
              name="Required Standard"
              dataKey="required"
              stroke="#64748b"
              fill="#cbd5e1"
              fillOpacity={0.16}
            />
            <Radar
              name="Candidate Level"
              dataKey="candidate"
              stroke="#4f46e5"
              fill="#c7d2fe"
              fillOpacity={0.45}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-slate-900/95 backdrop-blur-xs text-white p-3 rounded-lg shadow-xl border border-slate-700 max-w-xs text-xs">
                      <div className="font-extrabold text-slate-200 mb-1 border-b border-slate-800 pb-1">
                        {data.fullName}
                      </div>
                      <div className="flex justify-between gap-4 mb-0.5">
                        <span className="text-slate-400">Required level:</span>
                        <span className="font-bold">{data.required}%</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-400">Candidate level:</span>
                        <span className={`font-bold ${data.candidate >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {data.candidate}%
                        </span>
                      </div>
                      <div className="mt-2 text-[10px] italic text-indigo-300 flex items-center gap-1">
                        {data.type === "matched" && (
                          <>
                            <CheckCircle className="w-3 h-3 text-emerald-400" />
                            Direct candidate competency match
                          </>
                        )}
                        {data.type === "missing" && (
                          <>
                            <AlertTriangle className="w-3 h-3 text-rose-400" />
                            Potential competency gap identified
                          </>
                        )}
                        {data.type === "additional" && (
                          <>
                            <Lightbulb className="w-3 h-3 text-amber-400" />
                            Value-add credential (exceeds JD base)
                          </>
                        )}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Strategic Legend Summary Panel */}
      <div className="mt-4 grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
        <div className="flex items-start gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 mt-1 shrink-0"></div>
          <div>
            <p className="font-bold text-slate-800">Candidate Proficiency</p>
            <p className="text-[10px] text-slate-500">Skills clearly demonstrated on resume profile</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-400 mt-1 shrink-0"></div>
          <div>
            <p className="font-bold text-slate-800">Required Benchmark</p>
            <p className="text-[10px] text-slate-500">Absolute expectations of the role target</p>
          </div>
        </div>
      </div>
    </div>
  );
}
