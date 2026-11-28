import { useEffect, useState } from "react";
import { Routes, Route, NavLink, Link } from "react-router-dom";
import axios from "axios";
import {
  Home,
  BookOpen,
  PlayCircle,
  Award,
  Bot,
  Sun,
  Moon,
  Layers,
  Sparkles,
  CheckCircle2,
  Send,
  Upload,
  ArrowRight,
  Calculator,
} from "lucide-react";
import Osi3DScene from "./components/Osi3DScene";
import ProtocolAnimator from "./components/ProtocolAnimator";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api/cn";
const STUDENT_ID = "btech-student-1";

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [modules, setModules] = useState([]);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [progress, setProgress] = useState({
    xp: 0,
    level: 1,
    completedModules: [],
    badges: [],
  });

  // Quiz State
  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  // AI Tutor State
  const [tutorQuestion, setTutorQuestion] = useState("");
  const [tutorAnswer, setTutorAnswer] = useState("");
  const [tutorLoading, setTutorLoading] = useState(false);

  // Diagram Analyzer State
  const [diagramFile, setDiagramFile] = useState(null);
  const [diagramAnalysis, setDiagramAnalysis] = useState(null);
  const [diagramLoading, setDiagramLoading] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const modRes = await axios.get(`${API_BASE}/modules`);
        if (modRes.data.success) {
          setModules(modRes.data.modules);
          setSelectedUnit(modRes.data.modules[0]);
        }
        const progRes = await axios.get(`${API_BASE}/progress/${STUDENT_ID}`);
        if (progRes.data.success) {
          setProgress(progRes.data.progress);
        }
      } catch (err) {
        console.error("Failed to fetch backend data:", err.message);
      }
    };
    fetchData();
  }, []);

  const handleQuizSubmit = async () => {
    if (!selectedUnit) return;
    let score = 0;
    selectedUnit.quiz.forEach((q, idx) => {
      if (answers[idx] === q.answer) score += 1;
    });

    try {
      const res = await axios.post(`${API_BASE}/quiz/submit`, {
        studentId: STUDENT_ID,
        moduleId: selectedUnit.id,
        score,
        total: selectedUnit.quiz.length,
      });
      if (res.data.success) {
        setProgress(res.data.progress);
        setQuizResult({
          score,
          total: selectedUnit.quiz.length,
          xpEarned: res.data.xpEarned,
        });
      }
    } catch {
      setQuizResult({
        score,
        total: selectedUnit.quiz.length,
        xpEarned: score * 25,
      });
    }
  };

  const handleAskTutor = async (e) => {
    e.preventDefault();
    if (!tutorQuestion.trim()) return;
    setTutorLoading(true);
    setTutorAnswer("");
    try {
      const res = await axios.post(`${API_BASE}/ai-tutor`, {
        question: tutorQuestion,
        topic: selectedUnit ? selectedUnit.title : "Computer Networks",
      });
      setTutorAnswer(res.data.answer);
    } catch {
      setTutorAnswer("Error contacting Groq AI Tutor. Check backend/.env GROQ_API_KEY.");
    } finally {
      setTutorLoading(false);
    }
  };

  const handleAnalyzeDiagram = async (e) => {
    e.preventDefault();
    if (!diagramFile) return;
    setDiagramLoading(true);
    setDiagramAnalysis(null);
    const formData = new FormData();
    formData.append("diagram", diagramFile);
    try {
      const res = await axios.post(`${API_BASE}/analyze-diagram`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setDiagramAnalysis(res.data);
    } catch {
      setDiagramAnalysis({
        analysis: "Error analyzing diagram. Ensure backend is running and GROQ_API_KEY is valid.",
      });
    } finally {
      setDiagramLoading(false);
    }
  };

  const navItems = [
    { to: "/", label: "Home", icon: Home },
    { to: "/syllabus", label: "Syllabus & Notes", icon: BookOpen },
    { to: "/animations", label: "3D & Animations", icon: PlayCircle },
    { to: "/quiz", label: "Quizzes & Rewards", icon: Award },
    { to: "/ai-studio", label: "AI Tutor & Vision", icon: Bot },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Persistent Multi-Page Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">CN Mastery 3D</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Complete B.Tech Computer Networks
              </p>
            </div>
          </Link>

          {/* Page Navigation Links */}
          <nav className="flex flex-wrap items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right Controls: XP + Dark/Light Mode */}
          <div className="flex items-center gap-2.5">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              <Award className="w-3.5 h-3.5" />
              <span>Lvl {progress.level} • {progress.xp} XP</span>
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition"
            >
              {darkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Route Views */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        <Routes>
          {/* PAGE 1: HOME */}
          <Route
            path="/"
            element={
              <div className="space-y-8">
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="lg:col-span-6 space-y-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      <Sparkles className="w-3.5 h-3.5" /> 100% Free B.Tech CSE Learning Platform
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
                      Master Complete Computer Networks in 3D
                    </h2>
                    <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                      From Physical Layer signals and MAC protocols to IPv4 Subnetting, TCP Congestion Control, DNS/HTTP, and Cryptography — learn every B.Tech unit with interactive animations, exam formulas, quizzes, and a free Groq AI Tutor.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <Link
                        to="/syllabus"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition"
                      >
                        Start Learning Syllabus <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        to="/animations"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-semibold text-sm transition"
                      >
                        Launch Animation Lab
                      </Link>
                    </div>
                  </div>
                  <div className="lg:col-span-6">
                    <Osi3DScene modules={modules} activeLayerNumber={4} darkMode={darkMode} />
                  </div>
                </section>

                {/* 6-Unit Roadmap Grid */}
                <section className="space-y-4">
                  <h3 className="text-xl font-bold">Complete 6-Unit B.Tech Syllabus Roadmap</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {modules.map((mod) => (
                      <Link
                        key={mod.id}
                        to="/syllabus"
                        onClick={() => setSelectedUnit(mod)}
                        className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition shadow-sm space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: mod.color }}
                          >
                            Unit {mod.unitNumber}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            PDU: {mod.pdu}
                          </span>
                        </div>
                        <h4 className="font-bold text-base">{mod.shortTitle}</h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {mod.summary}
                        </p>
                      </Link>
                    ))}
                  </div>
                </section>
              </div>
            }
          />

          {/* PAGE 2: COMPLETE SYLLABUS & NOTES */}
          <Route
            path="/syllabus"
            element={
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <aside className="lg:col-span-4 space-y-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 h-fit">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    Select B.Tech CN Unit
                  </h2>
                  {modules.map((mod) => {
                    const active = selectedUnit?.id === mod.id;
                    const done = progress.completedModules?.includes(mod.id);
                    return (
                      <button
                        key={mod.id}
                        onClick={() => setSelectedUnit(mod)}
                        className={`w-full text-left px-3.5 py-3 rounded-xl flex items-center justify-between border transition ${
                          active
                            ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent"
                            : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: mod.color }}
                          />
                          <span className="text-sm font-semibold">
                            Unit {mod.unitNumber}: {mod.shortTitle}
                          </span>
                        </div>
                        {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                      </button>
                    );
                  })}
                </aside>

                <section className="lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6">
                  {selectedUnit && (
                    <>
                      <div>
                        <span
                          className="px-3 py-1 rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: selectedUnit.color }}
                        >
                          Unit {selectedUnit.unitNumber} • PDU: {selectedUnit.pdu}
                        </span>
                        <h2 className="text-2xl font-bold mt-3">{selectedUnit.title}</h2>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                          {selectedUnit.summary}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                          Key Network Devices
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedUnit.devices?.map((d) => (
                            <span
                              key={d}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                          Structured Exam Notes
                        </h3>
                        <ul className="space-y-2.5">
                          {selectedUnit.notes?.map((note, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                            >
                              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                              <span>{note}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {selectedUnit.formulas && (
                        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                            <Calculator className="w-4 h-4" /> GATE & University Exam Formulas
                          </h3>
                          <ul className="space-y-1.5 text-sm font-mono text-amber-900 dark:text-amber-200">
                            {selectedUnit.formulas.map((f, idx) => (
                              <li key={idx}>• {f}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  )}
                </section>
              </div>
            }
          />

          {/* PAGE 3: 3D & PROTOCOL ANIMATION LAB */}
          <Route
            path="/animations"
            element={
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-bold">3D OSI Model Visualization</h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Select any unit below to highlight its active layer in 3D space
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {modules.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setSelectedUnit(m)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                            selectedUnit?.id === m.id
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          Unit {m.unitNumber}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Osi3DScene
                    modules={modules}
                    activeLayerNumber={selectedUnit?.layerNumber || 1}
                    darkMode={darkMode}
                  />
                </div>

                {/* Live Animated Protocol Simulator */}
                <ProtocolAnimator />
              </div>
            }
          />

          {/* PAGE 4: QUIZZES & REWARDS ARENA */}
          <Route
            path="/quiz"
            element={
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <aside className="lg:col-span-4 space-y-4">
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                      Your Progress
                    </h2>
                    <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                      Level {progress.level}
                    </div>
                    <div className="text-sm font-medium">{progress.xp} Total XP</div>
                    <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 transition-all"
                        style={{ width: `${progress.xp % 100}%` }}
                      />
                    </div>
                    <div className="pt-2">
                      <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">
                        Earned Badges
                      </h3>
                      {progress.badges?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {progress.badges.map((b) => (
                            <span
                              key={b}
                              className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                            >
                              {b}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Score on quizzes to unlock Packet Explorer, Routing Ninja & OSI Grandmaster.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">
                      Choose Unit Quiz
                    </h3>
                    {modules.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => {
                          setSelectedUnit(m);
                          setAnswers({});
                          setQuizResult(null);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border ${
                          selectedUnit?.id === m.id
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        Unit {m.unitNumber}: {m.shortTitle}
                      </button>
                    ))}
                  </div>
                </aside>

                <section className="lg:col-span-8 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5">
                  {selectedUnit && (
                    <>
                      <h2 className="text-xl font-bold">
                        Quiz: {selectedUnit.shortTitle} (+25 XP / correct)
                      </h2>
                      {selectedUnit.quiz?.map((q, qIdx) => (
                        <div
                          key={qIdx}
                          className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3"
                        >
                          <p className="font-semibold text-sm">
                            {qIdx + 1}. {q.question}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, optIdx) => (
                              <button
                                key={optIdx}
                                onClick={() => setAnswers({ ...answers, [qIdx]: optIdx })}
                                className={`text-left px-3.5 py-2 rounded-lg text-sm border transition ${
                                  answers[qIdx] === optIdx
                                    ? "bg-indigo-600 text-white border-indigo-600"
                                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}

                      <button
                        onClick={handleQuizSubmit}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm"
                      >
                        Submit Quiz & Claim XP
                      </button>

                      {quizResult && (
                        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-semibold">
                          Score: {quizResult.score} / {quizResult.total} • Earned +{quizResult.xpEarned} XP!
                        </div>
                      )}
                    </>
                  )}
                </section>
              </div>
            }
          />

          {/* PAGE 5: GROQ AI TUTOR & DIAGRAM VISION STUDIO */}
          <Route
            path="/ai-studio"
            element={
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Groq AI CN Tutor */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Bot className="w-5 h-5 text-indigo-500" /> Groq AI CN Tutor
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ask any B.Tech Computer Networks doubt (subnetting numericals, routing, TCP, or security).
                  </p>
                  <form onSubmit={handleAskTutor} className="flex gap-2">
                    <input
                      type="text"
                      value={tutorQuestion}
                      onChange={(e) => setTutorQuestion(e.target.value)}
                      placeholder="e.g., Solve /26 subnetting for 192.168.10.0..."
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={tutorLoading}
                      className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      {tutorLoading ? "..." : "Ask"}
                    </button>
                  </form>
                  {tutorAnswer && (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                      {tutorAnswer}
                    </div>
                  )}
                </div>

                {/* Image Processing + Groq Vision Diagram Analyzer */}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Upload className="w-5 h-5 text-cyan-500" /> Network Diagram Analyzer
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Upload a topology or protocol diagram. Sharp enhances the image and Groq Vision explains it.
                  </p>
                  <form onSubmit={handleAnalyzeDiagram} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setDiagramFile(e.target.files[0])}
                      className="flex-1 text-xs file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:font-semibold file:bg-indigo-50 file:text-indigo-700 dark:file:bg-indigo-950 dark:file:text-indigo-300"
                    />
                    <button
                      type="submit"
                      disabled={!diagramFile || diagramLoading}
                      className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-semibold"
                    >
                      {diagramLoading ? "Analyzing..." : "Analyze"}
                    </button>
                  </form>
                  {diagramAnalysis && (
                    <div className="space-y-2">
                      {diagramAnalysis.imageStats && (
                        <div className="text-xs text-slate-500">
                          Sharp Processed: {diagramAnalysis.imageStats.processedWidth}x
                          {diagramAnalysis.imageStats.processedHeight}px ({diagramAnalysis.imageStats.sizeKB} KB)
                        </div>
                      )}
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                        {diagramAnalysis.analysis}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  );
}