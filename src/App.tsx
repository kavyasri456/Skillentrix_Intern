import React, { useState, useEffect, useRef, FormEvent, ChangeEvent, MouseEvent } from "react";
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Search, 
  Copy, 
  Check, 
  RotateCcw, 
  History, 
  User, 
  Mail, 
  Phone, 
  ArrowRight,
  Briefcase,
  Layers,
  Sparkles,
  ChevronRight,
  Trash2,
  ThumbsUp,
  AlertCircle,
  Plus,
  FileDown,
  FileJson,
  Share2,
  HelpCircle
} from "lucide-react";
import { PRESETS, PresetProfile } from "./presets";
import { CandidateEvaluation, ScreenHistoryItem } from "./types";
import { generateEvaluationPDF } from "./utils/pdfGenerator";
import { downloadAsDocx } from "./utils/docxGenerator";
import { CandidateRadarChart } from "./components/CandidateRadarChart";

export default function App() {
  // Input states
  const [jobTitle, setJobTitle] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  
  // App states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const [evaluation, setEvaluation] = useState<CandidateEvaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<ScreenHistoryItem[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<number | null>(null);
  const [tab, setTab] = useState<"screen" | "history">("screen");
  const [fileError, setFileError] = useState<string | null>(null);

  // Skill filter search
  const [skillSearch, setSkillSearch] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history & drafted inputs from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("resume_screen_history");
      if (stored) {
        const parsed = JSON.parse(stored) as ScreenHistoryItem[];
        setHistory(parsed);
      }
    } catch (e) {
      console.error("Failed to load history from localStorage", e);
    }

    try {
      const savedJobTitle = localStorage.getItem("screener_job_title");
      const savedResumeText = localStorage.getItem("screener_resume_text");
      const savedJobDescription = localStorage.getItem("screener_job_description");
      if (savedJobTitle !== null) setJobTitle(savedJobTitle);
      if (savedResumeText !== null) setResumeText(savedResumeText);
      if (savedJobDescription !== null) setJobDescription(savedJobDescription);
    } catch (e) {
      console.error("Failed to load drafted input from localStorage", e);
    }
  }, []);

  // Auto-save input fields to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("screener_job_title", jobTitle);
      localStorage.setItem("screener_resume_text", resumeText);
      localStorage.setItem("screener_job_description", jobDescription);
    } catch (e) {
      console.error("Failed to auto-save inputs to localStorage", e);
    }
  }, [jobTitle, resumeText, jobDescription]);

  // Save history helper
  const saveHistory = (newHistory: ScreenHistoryItem[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem("resume_screen_history", JSON.stringify(newHistory));
    } catch (e) {
      console.error("Failed to save history to localStorage", e);
    }
  };

  // Preset loader helper
  const loadPreset = (index: number) => {
    const preset = PRESETS[index];
    setJobTitle(preset.jobTitle);
    setResumeText(preset.resumeText);
    setJobDescription(preset.jobDescription);
    setActivePreset(index);
    setError(null);
    setFileError(null);
  };

  // Reset inputs
  const handleClear = () => {
    setJobTitle("");
    setResumeText("");
    setJobDescription("");
    setActivePreset(null);
    setEvaluation(null);
    setError(null);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit screening to Backend
  const handleAnalyze = async (e: FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim()) {
      setError("Please provide candidates' resume details.");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Please provide the target job description.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setEvaluation(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeText,
          jobDescription,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to analyze resume.");
      }

      const data: CandidateEvaluation = await response.json();
      setEvaluation(data);

      // Create history record
      const finalTitle = jobTitle.trim() || data.candidateName || "Screening Evaluation";
      const newHistoryItem: ScreenHistoryItem = {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        timestamp: new Date().toLocaleString(),
        jobTitle: finalTitle,
        evaluation: data,
        rawResumeText: resumeText,
        rawJobDescription: jobDescription,
      };

      const revisedHistory = [newHistoryItem, ...history];
      saveHistory(revisedHistory);
      setActiveHistoryId(newHistoryItem.id);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while communicating with the server.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle direct file uploading
  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isTxt = file.type === "text/plain" || file.name.endsWith(".txt");
    const isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");

    if (!isTxt && !isPdf) {
      setFileError("Supported formats are plain text (.txt) and PDF (.pdf) files. Please copy and paste directly for other formats.");
      return;
    }

    setFileError(null);
    setError(null);

    if (isTxt) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setResumeText(event.target.result as string);
          // Automatically probe candidate name / metadata if empty
          if (!jobTitle) {
            const firstLine = (event.target.result as string).split("\n")[0]?.trim();
            if (firstLine && firstLine.length < 50) {
              setJobTitle(`${file.name.replace(/\.[^/.]+$/, "")}`);
            }
          }
        }
      };
      reader.readAsText(file);
    } else if (isPdf) {
      setIsExtractingPdf(true);
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const resultStr = event.target?.result as string;
          
          const response = await fetch("/api/parse-pdf", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              base64Data: resultStr,
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || "Failed to extract text from PDF.");
          }

          const data = await response.json();
          if (data.text) {
            setResumeText(data.text);
            if (!jobTitle) {
              setJobTitle(`${file.name.replace(/\.[^/.]+$/, "")}`);
            }
          } else {
            throw new Error("No readable text content extracted from PDF.");
          }
        } catch (err: any) {
          console.error(err);
          setFileError(err.message || "An error occurred while uploading and parsing the PDF.");
        } finally {
          setIsExtractingPdf(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Generate exact-format plain text representation requested in prompt instruction 9
  const getExactFormatText = (evalData: CandidateEvaluation): string => {
    const lineStr = "--------------------------------------------------";
    
    const formatSkillList = (arr: string[]) => {
      if (!arr || arr.length === 0) return "• None";
      return arr.map(item => `• ${item}`).join("\n");
    };

    return [
      lineStr,
      "CANDIDATE INFORMATION",
      lineStr,
      `Name: ${evalData.candidateName || "N/A"}`,
      `Email: ${evalData.candidateEmail || "N/A"}`,
      `Phone: ${evalData.candidatePhone || "N/A"}`,
      "",
      lineStr,
      "EXTRACTED SKILLS",
      lineStr,
      formatSkillList(evalData.extractedSkills),
      "",
      lineStr,
      "MATCHED SKILLS",
      lineStr,
      formatSkillList(evalData.matchedSkills),
      "",
      lineStr,
      "MISSING SKILLS",
      lineStr,
      formatSkillList(evalData.missingSkills),
      "",
      lineStr,
      "MATCH SCORE",
      lineStr,
      `${evalData.matchScore || 0}/100`,
      "",
      lineStr,
      "STRENGTHS",
      lineStr,
      formatSkillList(evalData.strengths),
      "",
      lineStr,
      "WEAKNESSES",
      lineStr,
      formatSkillList(evalData.weaknesses),
      "",
      lineStr,
      "RECOMMENDED INTERVIEW QUESTIONS",
      lineStr,
      evalData.recommendedQuestions && evalData.recommendedQuestions.length > 0
        ? evalData.recommendedQuestions.map((q, idx) => `${idx + 1}. ${q}`).join("\n")
        : "• None generated",
      "",
      lineStr,
      "CANDIDATE SUMMARY",
      lineStr,
      evalData.summary || "No summary provided.",
      "",
      lineStr,
      "HIRING RECOMMENDATION",
      lineStr,
      evalData.recommendation || "Consider with Reservations",
      lineStr
    ].join("\n");
  };

  // Text copy action
  const handleCopyText = (evalData: CandidateEvaluation) => {
    const fullText = getExactFormatText(evalData);
    navigator.clipboard.writeText(fullText).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    }).catch(e => {
      console.error("Could not copy response text", e);
    });
  };

  // Download entire evaluation object as JSON file
  const handleDownloadJSON = (evalData: CandidateEvaluation) => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(evalData, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      
      const candidateNameStr = (evalData.candidateName || "Candidate")
        .trim()
        .replace(/[^a-z0-9]/gi, "_")
        .substring(0, 30);
      const fileName = `${candidateNameStr}_Evaluation_Report.json`;
      
      downloadAnchor.setAttribute("download", fileName);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      console.error("Could not download evaluation JSON", e);
    }
  };

  // Share candidate evaluation report
  const handleShareReport = async (evalData: CandidateEvaluation) => {
    const candidateName = evalData.candidateName || "Candidate";
    const matchScore = evalData.matchScore || 0;
    const recommendation = evalData.recommendation || "Needs Review";

    const shareTitle = `Candidate screening: ${candidateName}`;
    const shareText = `Candidate ${candidateName} has a match score of ${matchScore}% for the role, with recommendation: "${recommendation}".`;
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        setShareStatus("Opening native system share...");
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setShareSuccess(true);
        setShareStatus("Successfully shared!");
        setTimeout(() => {
          setShareSuccess(false);
          setShareStatus(null);
        }, 3000);
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          console.warn("[Share API Error] Falling back to pre-filled email draft", err);
          triggerEmailFallback(evalData);
        } else {
          setShareStatus(null);
        }
      }
    } else {
      triggerEmailFallback(evalData);
    }
  };

  const triggerEmailFallback = (evalData: CandidateEvaluation) => {
    const candidateName = evalData.candidateName || "Candidate";
    const matchScore = evalData.matchScore || 0;
    const recommendation = evalData.recommendation || "Needs Review";

    const subject = encodeURIComponent(`Candidate Screening Evaluation: ${candidateName} (${matchScore}% Match)`);
    
    const strengthsStr = (evalData.strengths || []).map(s => `• ${s}`).join("\n");
    const missingStr = (evalData.missingSkills || []).map(s => `• ${s}`).join("\n");
    const questionsStr = (evalData.recommendedQuestions || []).map((q, idx) => `${idx + 1}. ${q}`).join("\n");
    
    const emailBody = encodeURIComponent(
      `Candidate Screening Evaluation Report\n` +
      `====================================\n\n` +
      `Candidate Name: ${candidateName}\n` +
      `Match Score: ${matchScore}%\n` +
      `Hiring Recommendation: ${recommendation}\n` +
      `Job Title Target: ${jobTitle || "Standard Profile"}\n\n` +
      `Executive Summary:\n` +
      `${evalData.summary || "No executive narrative available."}\n\n` +
      `Key Candidate Strengths:\n` +
      `${strengthsStr || "• None flagged"}\n\n` +
      `Targeted Gaps & Areas for Improvement:\n` +
      `${missingStr || "• Fully matches requested profile criteria"}\n\n` +
      `Recommended Interview Questions:\n` +
      `${questionsStr || "• None generated"}\n\n` +
      `---\n` +
      `Generated via automated AI Talent Screener: ${window.location.href}\n`
    );
    
    setShareStatus("Creating pre-filled email draft...");
    setShareSuccess(true);
    
    try {
      window.location.href = `mailto:?subject=${subject}&body=${emailBody}`;
    } catch (e) {
      console.error("Email draft fallback navigation failed", e);
      setShareStatus("Could not open native email draft.");
    }
    
    setTimeout(() => {
      setShareSuccess(false);
      setShareStatus(null);
    }, 3500);
  };

  // Delete a history record
  const handleDeleteHistory = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    saveHistory(updated);
    if (activeHistoryId === id) {
      if (updated.length > 0) {
        setActiveHistoryId(updated[0].id);
        setEvaluation(updated[0].evaluation);
        setResumeText(updated[0].rawResumeText);
        setJobDescription(updated[0].rawJobDescription);
      } else {
        setActiveHistoryId(null);
        setEvaluation(null);
      }
    }
  };

  // Load a historical evaluation
  const handleSelectHistory = (item: ScreenHistoryItem) => {
    setActiveHistoryId(item.id);
    setEvaluation(item.evaluation);
    setJobTitle(item.jobTitle);
    setResumeText(item.rawResumeText);
    setJobDescription(item.rawJobDescription);
    setError(null);
    setFileError(null);
    setTab("screen");
  };

  // Color badges based on hiring recommendation
  const getRecBadgeStyles = (rec: string) => {
    switch (rec) {
      case "Highly Recommended":
        return {
          bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
          text: "text-emerald-600",
          progressBg: "bg-emerald-500",
          icon: <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
        };
      case "Recommended":
        return {
          bg: "bg-teal-50 text-teal-700 border-teal-200",
          text: "text-teal-600",
          progressBg: "bg-teal-500",
          icon: <ThumbsUp className="w-5 h-5 text-teal-500 shrink-0" />
        };
      case "Consider with Reservations":
        return {
          bg: "bg-amber-50 text-amber-700 border-amber-200",
          text: "text-amber-600",
          progressBg: "bg-amber-500",
          icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
        };
      case "Not Recommended":
        return {
          bg: "bg-rose-50 text-rose-700 border-rose-200",
          text: "text-rose-600",
          progressBg: "bg-rose-500",
          icon: <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
        };
      default:
        return {
          bg: "bg-gray-100 text-gray-700 border-gray-200",
          text: "text-gray-600",
          progressBg: "bg-gray-500",
          icon: <AlertCircle className="w-5 h-5 text-gray-400 shrink-0" />
        };
    }
  };

  // Dynamic color for Match Score
  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (score >= 70) return "text-teal-600 bg-teal-50 border-teal-100";
    if (score >= 50) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-rose-600 bg-rose-50 border-rose-100";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col selection:bg-slate-200 antialiased font-sans">
      {/* Upper Navigation Banner */}
      <header id="header_container" className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div id="header_content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 text-white p-2.5 rounded-xl flex items-center justify-center shadow-md">
              <FileText className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">AI Resume Screening Assistant</h1>
              <p className="text-xs text-slate-500 font-medium">Enterprise Evaluation Platform • Fully Unbiased Evaluator</p>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60 font-medium text-sm">
            <button
              id="tab_screen"
              onClick={() => setTab("screen")}
              className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2 ${
                tab === "screen" 
                  ? "bg-white text-slate-900 shadow-xs font-semibold" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Screener
            </button>
            <button
              id="tab_history"
              onClick={() => setTab("history")}
              className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2 ${
                tab === "history" 
                  ? "bg-white text-slate-900 shadow-xs font-semibold" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <History className="w-4 h-4" />
              History ({history.length})
            </button>
          </div>
        </div>
      </header>

      {/* Main Body Grid */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {tab === "history" ? (
          /* History View */
          <div id="history_panel" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Evaluation History</h2>
                <p className="text-xs text-slate-500">View and reload screening records stored locally in your browser.</p>
              </div>
              <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 font-semibold">
                {history.length} Record{history.length === 1 ? "" : "s"}
              </span>
            </div>

            {history.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="bg-slate-100 text-slate-400 p-4 rounded-full inline-block mb-3">
                  <History className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-800">No screenings recorded</h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
                  Once you enter a candidate's resume and corresponding job description, the screening analysis reports will accumulate here.
                </p>
                <button
                  onClick={() => setTab("screen")}
                  className="mt-6 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition shadow-xs"
                >
                  Start First Screening
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {history.map((item) => {
                  const recObj = getRecBadgeStyles(item.evaluation.recommendation);
                  return (
                    <div 
                      key={item.id}
                      onClick={() => handleSelectHistory(item)}
                      className="border border-slate-200 hover:border-slate-350 hover:shadow-md transition duration-200 rounded-xl p-5 cursor-pointer bg-slate-50 flex flex-col justify-between group h-full"
                    >
                      <div>
                        <div className="flex items-start justify-between mb-3 gap-2">
                          <span className={`text-xs px-2.5 py-1 rounded-md border font-semibold tracking-wide ${recObj.bg}`}>
                            {item.evaluation.recommendation}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 shrink-0">
                            {item.timestamp.split(",")[0]}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900 group-hover:text-slate-950 transition line-clamp-1 mb-1">
                          {item.evaluation.candidateName || "Candidate"}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-1 mb-3">
                          Role: {item.jobTitle}
                        </p>

                        <div className="flex items-center gap-4 mb-4">
                          <div className={`text-xs px-2.5 py-1 rounded-md font-bold ${getScoreColor(item.evaluation.matchScore)}`}>
                            Score: {item.evaluation.matchScore}/100
                          </div>
                          <span className="text-xs text-slate-400 font-medium">• {item.evaluation.matchedSkills.length} matched skills</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-200/50 pt-3 mt-auto">
                        <span className="text-xs text-slate-500 font-semibold group-hover:text-slate-800 transition flex items-center gap-1">
                          Reload Report <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
                        </span>
                        <button
                          onClick={(e) => handleDeleteHistory(item.id, e)}
                          title="Delete history item"
                          className="text-slate-400 hover:text-rose-600 transition p-1.5 rounded-lg hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Main Screener Tab */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Hand: Controls & Inputs */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              {/* Preset Selection Hub */}
              <div id="presets_container" className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <div className="mb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-slate-500" />
                    Quick Selection Profiles
                  </h3>
                  <p className="text-xs text-slate-500">Directly test candidates with predefined compatibility levels.</p>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => loadPreset(idx)}
                      className={`text-left p-3 rounded-xl border text-xs transition duration-200 ${
                        activePreset === idx
                          ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300"
                      }`}
                    >
                      <div className="font-bold tracking-tight">{preset.title}</div>
                      <div className={`mt-0.5 text-[10px] ${activePreset === idx ? "text-slate-300" : "text-slate-450 text-slate-550"}`}>
                        {preset.subtitle}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Analysis Input Form */}
              <form id="screen_form" onSubmit={handleAnalyze} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col gap-5 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-slate-700" />
                    <h3 className="font-bold text-slate-950 text-base">Evaluation Input Parameters</h3>
                  </div>
                  {(resumeText || jobDescription || jobTitle) && (
                    <button
                      type="button"
                      onClick={handleClear}
                      className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 transition font-semibold"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Clear All
                    </button>
                  )}
                </div>

                {/* Optional Record / Job Title */}
                <div>
                  <label htmlFor="job_title_input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Job Title / Label <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    id="job_title_input"
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Senior Frontend Specialist"
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition placeholder:text-slate-400 bg-slate-50/50"
                  />
                </div>

                {/* Candidate's Resume Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="resume_input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Candidate Resume Text <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="file"
                        id="resume_file_upload"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        accept=".txt,.pdf"
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={isExtractingPdf}
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs text-indigo-600 hover:text-indigo-800 disabled:text-slate-400 transition font-semibold flex items-center gap-1"
                        title="Upload plain text or PDF resume"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {isExtractingPdf ? "Extracting..." : "Upload TXT / PDF"}
                      </button>
                    </div>
                  </div>

                  <div className="relative">
                    <textarea
                      id="resume_input"
                      rows={7}
                      required
                      value={resumeText}
                      disabled={isExtractingPdf}
                      onChange={(e) => {
                        setResumeText(e.target.value);
                        setActivePreset(null);
                      }}
                      placeholder="Copy and paste the candidate's resume or drop content here as plain text or PDF..."
                      className="w-full text-xs font-mono p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition placeholder:text-slate-450 bg-slate-50/50 placeholder:font-sans leading-relaxed disabled:opacity-50"
                    />
                    {isExtractingPdf && (
                      <div className="absolute inset-0 bg-slate-50/80 rounded-xl flex flex-col items-center justify-center gap-2">
                        <svg className="animate-spin h-6 w-6 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="text-xs font-bold text-slate-700 animate-pulse">Extracting text from PDF resume...</span>
                      </div>
                    )}
                  </div>

                  {fileError && (
                    <p className="mt-1.5 text-xs text-rose-600 flex items-center gap-1.5 font-medium leading-tight">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {fileError}
                    </p>
                  )}
                </div>

                {/* Job Description Input */}
                <div>
                  <label htmlFor="jd_input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Target Job Description (JD) <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="jd_input"
                    rows={7}
                    required
                    value={jobDescription}
                    onChange={(e) => {
                      setJobDescription(e.target.value);
                      setActivePreset(null);
                    }}
                    placeholder="Provide the target job description requirements, responsibilities, and expected target skills..."
                    className="w-full text-xs font-mono p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition placeholder:text-slate-450 bg-slate-50/50 placeholder:font-sans leading-relaxed"
                  />
                </div>

                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2 font-medium">
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <div>{error}</div>
                  </div>
                )}

                <button
                  id="action_btn_analyze"
                  type="submit"
                  disabled={isAnalyzing}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-sm tracking-wide transition duration-150 flex items-center justify-center gap-2 shadow-xs ${
                    isAnalyzing
                      ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                      : "bg-slate-900 hover:bg-slate-800 text-white active:scale-[0.99]"
                  }`}
                >
                  {isAnalyzing ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Evaluating Credentials with Gemini...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-white" />
                      Screen and Calculate Match
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Hand: Output Report panel */}
            <div className="lg:col-span-7">
              {evaluation ? (
                <div id="evaluation_output" className="flex flex-col gap-6">
                  
                  {/* Key Stats Overview Section */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs relative overflow-hidden">
                    
                    {/* Top background graphic details */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full translate-x-12 -translate-y-12 -z-0"></div>

                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                      
                      {/* Score Dial Wrapper */}
                      <div className="flex items-center gap-5">
                        <div className={`w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center font-bold text-2xl tracking-tight shadow-inner shrink-0 ${
                          evaluation.matchScore >= 80 
                            ? "border-emerald-500 text-emerald-800 bg-emerald-50" 
                            : evaluation.matchScore >= 65 
                              ? "border-teal-500 text-teal-800 bg-teal-50"
                              : "border-amber-500 text-amber-800 bg-amber-50"
                        }`}>
                          {evaluation.matchScore}
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest -mt-1">Match</span>
                        </div>

                        <div>
                          <div className="text-xs font-extrabold text-slate-450 uppercase tracking-widest text-slate-500">Applicant evaluation</div>
                          <h2 className="text-xl font-extrabold text-slate-900 mt-0.5 tracking-tight">{evaluation.candidateName || "Candidate"}</h2>
                          <div className="flex flex-wrap items-center gap-y-1 gap-x-3 mt-1.5 text-xs text-slate-600 font-medium">
                            <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{evaluation.candidateEmail || "N/A"}</span>
                            <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{evaluation.candidatePhone || "N/A"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Score description badge */}
                      <div className="w-full md:w-auto flex flex-col gap-1.5 md:items-end">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Recommendation</span>
                        <div className={`flex items-center gap-2.5 px-4.5 py-2.5 rounded-xl border text-sm font-bold shadow-xs ${getRecBadgeStyles(evaluation.recommendation).bg}`}>
                          {getRecBadgeStyles(evaluation.recommendation).icon}
                          {evaluation.recommendation}
                        </div>
                      </div>
                    </div>

                    {/* Progress tracking line */}
                    <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs gap-4">
                      <span className="text-slate-500 font-semibold uppercase tracking-wider shrink-0">Match Level:</span>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex self-center">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ${getRecBadgeStyles(evaluation.recommendation).progressBg}`}
                          style={{ width: `${evaluation.matchScore}%` }}
                        ></div>
                                            <span className="font-bold text-slate-800 shrink-0">{evaluation.matchScore}%</span>
                    </div>
                  </div>

                  {/* Actions / Export Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-900 text-white p-4 rounded-xl shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${shareStatus ? "bg-indigo-400" : "bg-emerald-400"}`}></div>
                      <span className="text-xs font-semibold text-slate-300">
                        {shareStatus ? shareStatus : "Format strictly compliant with system specifications."}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        id="action_btn_download_pdf"
                        onClick={() => generateEvaluationPDF(evaluation, jobTitle)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] rounded-lg transition-all flex items-center gap-2 font-bold text-xs text-white shadow-xs"
                        title="Download elegant printable PDF evaluation report"
                      >
                        <FileDown className="w-4 h-4" />
                        Download PDF Report
                      </button>
                      <button
                        id="action_btn_download_docx"
                        onClick={() => downloadAsDocx(evaluation, jobTitle)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] rounded-lg transition-all flex items-center gap-2 font-bold text-xs text-white shadow-xs"
                        title="Download professionally formatted Word document (.docx)"
                      >
                        <FileText className="w-4 h-4" />
                        Download Word Report
                      </button>
                      <button
                        id="action_btn_download_json"
                        onClick={() => handleDownloadJSON(evaluation)}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 active:scale-[0.98] rounded-lg transition-all flex items-center gap-2 font-bold text-xs text-white shadow-xs border border-slate-700"
                        title="Download talent acquisition machine-readable JSON data"
                      >
                        <FileJson className="w-4 h-4 text-indigo-400" />
                        Download JSON
                      </button>
                      <button
                        id="action_btn_share_report"
                        onClick={() => handleShareReport(evaluation)}
                        className={`px-4 py-2 rounded-lg active:scale-[0.98] transition-all flex items-center gap-2 font-bold text-xs text-white theme-transition ${
                          shareSuccess ? "bg-emerald-600 hover:bg-emerald-500" : "bg-slate-800 hover:bg-slate-700 border border-slate-700"
                        }`}
                        title="Share this evaluation report via native dialog or mail draft"
                      >
                        <Share2 className="w-4 h-4 text-indigo-400" />
                        {shareSuccess ? "Report Shared!" : "Share Report"}
                      </button>
                      <button
                        id="action_btn_copy_report"
                        onClick={() => handleCopyText(evaluation)}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 active:scale-[0.98] rounded-lg transition-all flex items-center gap-2 font-bold text-xs text-white"
                      >
                        {copySuccess ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-400" />
                            Copied Exact Format!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy screening Report
                          </>
                        )}
                      </button>
                    </div>
                  </div>  </div>

                  {/* Skills Radar Analysis Map */}
                  <CandidateRadarChart evaluation={evaluation} />

                  {/* Skills Mapping Bento Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* Left: Matched & Extracted Skills */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col gap-4 shadow-xs">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                          <CheckCircle className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                          Matched Credentials ({evaluation.matchedSkills.length})
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">Skills clearly demonstrating direct eligibility.</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {evaluation.matchedSkills.length > 0 ? (
                          evaluation.matchedSkills.map((skill, i) => (
                            <span key={i} className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-lg">
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 italic">No direct matching skills mapped.</span>
                        )}
                      </div>

                      <div className="border-t border-slate-100 pt-4 mt-2">
                        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2 mb-2">
                          <Layers className="w-4.5 h-4.5 text-blue-500 shrink-0" />
                          Extracted Candidate Skills ({evaluation.extractedSkills.length})
                        </h4>
                        <p className="text-xs text-slate-500 mb-3">All skills extracted from their resume profile.</p>
                        
                        {/* Search overlay for skills */}
                        <div className="relative mb-3">
                          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                          <input 
                            type="text"
                            placeholder="Filter extracted skills..."
                            value={skillSearch}
                            onChange={(e) => setSkillSearch(e.target.value)}
                            className="w-full text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                          />
                        </div>

                        <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
                          {evaluation.extractedSkills
                            .filter(s => s.toLowerCase().includes(skillSearch.toLowerCase()))
                            .map((skill, i) => (
                              <span key={i} className="text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md">
                                {skill}
                              </span>
                          ))}
                          {evaluation.extractedSkills.length === 0 && (
                            <span className="text-xs text-slate-400 italic">No skills extracted.</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Missing & Additional Skills */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col gap-4 shadow-xs">
                      <div>
                        <h4 className="font-bold text-slate-950 text-sm flex items-center gap-2">
                          <XCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
                          Identified Competency Gaps ({evaluation.missingSkills.length})
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">Key aspects requested in JD but absent/missing.</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {evaluation.missingSkills.length > 0 ? (
                          evaluation.missingSkills.map((skill, i) => (
                            <span key={i} className="text-xs font-semibold bg-rose-50/50 text-rose-700 border border-rose-100 px-2.5 py-1 rounded-lg">
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400 italic">No crucial skill gaps detected. Excellent!</span>
                        )}
                      </div>

                      <div className="border-t border-slate-100 pt-4 mt-2">
                        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2 mb-2">
                          <Plus className="w-4.5 h-4.5 text-indigo-500 shrink-0" />
                          Additional Relevant Skills ({evaluation.additionalSkills?.length || 0})
                        </h4>
                        <p className="text-xs text-slate-500 mb-3">Possessed beneficial extra technical/non-technical values.</p>

                        <div className="flex flex-wrap gap-1.5">
                          {evaluation.additionalSkills && evaluation.additionalSkills.length > 0 ? (
                            evaluation.additionalSkills.map((skill, i) => (
                              <span key={i} className="text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-1 rounded-lg">
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400 italic">No extra relevant skills mentioned.</span>
                          )}
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Highlights, Strengths, and Guidance */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col gap-5 shadow-xs">
                    <h3 className="font-bold text-slate-900 text-sm tracking-wide uppercase border-b border-slate-100 pb-2">Screening Matrix breakdown</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      
                      {/* Strengths */}
                      <div className="flex flex-col gap-2.5">
                        <h4 className="text-xs font-bold text-slate-500 tracking-wider uppercase">Candidate Strengths</h4>
                        <ul className="flex flex-col gap-2">
                          {evaluation.strengths.map((str, i) => (
                            <li key={i} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                              <span className="text-emerald-500 font-extrabold shrink-0 mt-0.5">✓</span>
                              <span>{str}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Weaknesses */}
                      <div className="flex flex-col gap-2.5">
                        <h4 className="text-xs font-bold text-slate-500 tracking-wider uppercase">Areas for Reservation / Weaknesses</h4>
                        <ul className="flex flex-col gap-2">
                          {evaluation.weaknesses.map((weak, i) => (
                            <li key={i} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                              <span className="text-amber-500 font-extrabold shrink-0 mt-0.5">!</span>
                              <span>{weak}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Areas for Improvement */}
                    {evaluation.areasForImprovement && evaluation.areasForImprovement.length > 0 && (
                      <div className="mt-1 pt-4 border-t border-slate-100 flex flex-col gap-2">
                        <h4 className="text-xs font-bold text-slate-500 tracking-wider uppercase">Actionable Upskilling Recommendations</h4>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                          {evaluation.areasForImprovement.map((area, i) => (
                            <li key={i} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                              <span className="text-indigo-500 font-extrabold shrink-0 mt-0.5">→</span>
                              <span>{area}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Summary Narrative */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col gap-3 shadow-xs">
                    <h3 className="text-xs font-bold text-slate-500 tracking-wider uppercase">Executive Candidate Summary</h3>
                    <p className="text-xs text-slate-700 font-medium leading-relaxed italic bg-slate-50 p-4.5 rounded-xl border border-slate-100">
                      &ldquo;{evaluation.summary}&rdquo;
                    </p>
                  </div>

                  {/* Recommended Interview Questions */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col gap-4 shadow-xs">
                    <div className="flex items-start gap-3 border-b border-slate-100 pb-3">
                      <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
                        <HelpCircle className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">Recommended Interview Questions</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">Highly tailored role-specific questions probing candidate gaps and verifying key strengths.</p>
                      </div>
                    </div>
                    {evaluation.recommendedQuestions && evaluation.recommendedQuestions.length > 0 ? (
                      <div className="flex flex-col gap-3">
                        {evaluation.recommendedQuestions.map((q, i) => (
                          <div key={i} className="flex gap-3.5 items-start bg-slate-50 p-4 rounded-xl border border-slate-100 transition-all hover:bg-slate-100">
                            <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-indigo-600 text-white font-bold text-xs shrink-0 mt-0.5 shadow-xs">
                              {i + 1}
                            </span>
                            <p className="text-xs text-slate-700 font-medium leading-relaxed">
                              {q}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No interview questions generated.</p>
                    )}
                  </div>

                  {/* Exact Raw Format Interactive Copy Area */}
                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 text-slate-100 shadow-md">
                    <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <Layers className="w-4.5 h-4.5 text-indigo-400" />
                          Strict System Output Clipboard
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Verify exact output template alignment required in prompt guidelines.</p>
                      </div>
                      <button
                        onClick={() => handleCopyText(evaluation)}
                        className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-semibold text-white tracking-wide transition flex items-center gap-2 border border-white/5 active:scale-[0.97]"
                      >
                        {copySuccess ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            Copied Format
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy Raw Text
                          </>
                        )}
                      </button>
                    </div>

                    <pre className="text-[11px] font-mono whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto bg-black/40 p-4 rounded-xl text-slate-300 border border-white/5 scrollbar-thin">
                      {getExactFormatText(evaluation)}
                    </pre>
                  </div>

                </div>
              ) : (
                /* Empty display panel prompting action */
                <div id="empty_display" className="bg-white rounded-2xl border border-slate-200 py-24 px-8 text-center flex flex-col items-center justify-center h-full shadow-xs">
                  <div className="bg-slate-150 p-4.5 rounded-2xl text-slate-400 inline-block mb-4 border border-slate-100 shadow-xs">
                    <FileText className="w-10 h-10 stroke-[1.5]" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">Awaiting Screening Inputs</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
                    Select a quick candidate profile or enter original resume metrics and job constraints on the left.
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-1 leading-relaxed italic">
                    The assistant will automatically compute the match score, map strengths, check missing traits, and draft the structured summary.
                  </p>

                  <div className="mt-8 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => loadPreset(0)}
                      className="text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 py-2 px-4 rounded-xl transition duration-150 text-slate-700 font-semibold"
                    >
                      Load Jane Doe (High Match)
                    </button>
                    <button
                      type="button"
                      onClick={() => loadPreset(2)}
                      className="text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 py-2 px-4 rounded-xl transition duration-150 text-slate-700 font-semibold"
                    >
                      Load Alex Smith (Low Match)
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}
      </main>

      {/* Footer metadata */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-medium">
          <div>
            &copy; 2026 AI Resume Screening Assistant • Powered by DeepMind & Gemini 3.5 Flash
          </div>
          <div className="flex items-center gap-1.5 font-semibold text-slate-600 bg-slate-100 border border-slate-200/60 px-3 py-1 rounded-md">
            <span>Status: Unified Model Analysis Stable</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
