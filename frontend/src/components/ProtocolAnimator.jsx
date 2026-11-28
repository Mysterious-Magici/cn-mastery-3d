import { useEffect, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";

const SIMULATIONS = {
  tcp: {
    title: "TCP 3-Way Handshake (Connection Establishment)",
    leftNode: "Client (Host A)",
    rightNode: "Server (Host B)",
    steps: [
      {
        dir: "right",
        label: "1. SYN (Seq = 100)",
        color: "bg-indigo-500",
        desc: "Client sends a SYN segment with an initial sequence number (100) to request a connection.",
      },
      {
        dir: "left",
        label: "2. SYN-ACK (Seq = 300, Ack = 101)",
        color: "bg-emerald-500",
        desc: "Server acknowledges Client's SYN (100+1=101) and sends its own SYN (Seq=300).",
      },
      {
        dir: "right",
        label: "3. ACK (Seq = 101, Ack = 301)",
        color: "bg-amber-500",
        desc: "Client acknowledges Server's SYN (300+1=301). Full-duplex TCP connection is now ESTABLISHED!",
      },
    ],
  },
  arq: {
    title: "Stop-and-Wait ARQ (Flow & Error Control)",
    leftNode: "Sender",
    rightNode: "Receiver",
    steps: [
      {
        dir: "right",
        label: "1. Frame 0 Sent",
        color: "bg-blue-500",
        desc: "Sender transmits Frame 0 and starts its retransmission timer.",
      },
      {
        dir: "left",
        label: "2. ACK 1 Received",
        color: "bg-emerald-500",
        desc: "Receiver verifies Frame 0 (no CRC error) and replies with ACK 1 (expecting Frame 1).",
      },
      {
        dir: "right",
        label: "3. Frame 1 Lost! (Timeout)",
        color: "bg-rose-500",
        desc: "Frame 1 is dropped in transit. Sender waits until the timer expires.",
      },
      {
        dir: "right",
        label: "4. Frame 1 Retransmitted",
        color: "bg-amber-500",
        desc: "Timer expires -> Sender retransmits Frame 1 automatically.",
      },
      {
        dir: "left",
        label: "5. ACK 0 Received",
        color: "bg-emerald-500",
        desc: "Receiver gets Frame 1 successfully and sends ACK 0. Reliable delivery achieved!",
      },
    ],
  },
  routing: {
    title: "IP Packet Routing & Encapsulation (Hop-by-Hop)",
    leftNode: "Source Host (192.168.1.5)",
    rightNode: "Dest Server (10.0.0.8)",
    steps: [
      {
        dir: "right",
        label: "1. Encapsulation (Data -> Segment -> Packet -> Frame)",
        color: "bg-purple-500",
        desc: "Source adds TCP, IP, and MAC headers, then transmits Bits over the Physical Layer.",
      },
      {
        dir: "right",
        label: "2. Router Hop 1 (TTL: 64 -> 63)",
        color: "bg-orange-500",
        desc: "Router strips old MAC header, checks Routing Table (OSPF/RIP), decrements TTL, and forwards.",
      },
      {
        dir: "right",
        label: "3. Destination Decapsulation (HTTP 200 OK)",
        color: "bg-cyan-500",
        desc: "Destination verifies IP/Port, strips headers up the OSI stack, and delivers data to the App.",
      },
    ],
  },
};

export default function ProtocolAnimator() {
  const [mode, setMode] = useState("tcp");
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  const sim = SIMULATIONS[mode];
  const currentStep = sim.steps[stepIndex];

  useEffect(() => {
    setStepIndex(0);
    setPlaying(true);
  }, [mode]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % sim.steps.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [playing, sim.steps.length]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Interactive Protocol Simulator</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Watch live packet flows for key B.Tech Computer Networks protocols
          </p>
        </div>

        {/* Protocol Switcher */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "tcp", label: "TCP 3-Way Handshake" },
            { id: "arq", label: "Stop-and-Wait ARQ" },
            { id: "routing", label: "IP Packet Routing" },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setMode(btn.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                mode === btn.id
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Animation Stage */}
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="text-sm font-bold text-center text-indigo-600 dark:text-indigo-400">
          {sim.title}
        </div>

        <div className="flex items-center justify-between gap-4">
          {/* Left Node */}
          <div className="w-28 sm:w-36 p-3 rounded-xl bg-white dark:bg-slate-900 border-2 border-indigo-500 text-center shadow-sm">
            <div className="text-xs font-bold">{sim.leftNode}</div>
          </div>

          {/* Animated Packet Track */}
          <div className="flex-1 relative h-14 flex items-center">
            <div className="w-full h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
            <div
              key={`${mode}-${stepIndex}`}
              className={`absolute px-3 py-1.5 rounded-full text-white text-xs font-bold shadow-md transition-all duration-700 ${
                currentStep.color
              } ${
                currentStep.dir === "right"
                  ? "left-1/2 -translate-x-1/2 animate-bounce"
                  : "left-1/2 -translate-x-1/2 animate-pulse"
              }`}
            >
              {currentStep.dir === "right" ? `${currentStep.label} →` : `← ${currentStep.label}`}
            </div>
          </div>

          {/* Right Node */}
          <div className="w-28 sm:w-36 p-3 rounded-xl bg-white dark:bg-slate-900 border-2 border-emerald-500 text-center shadow-sm">
            <div className="text-xs font-bold">{sim.rightNode}</div>
          </div>
        </div>

        {/* Step Description */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 text-center">
          <span className="font-bold text-indigo-600 dark:text-indigo-400">
            Step {stepIndex + 1} of {sim.steps.length}:{" "}
          </span>
          {currentStep.desc}
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPlaying(!playing)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            onClick={() => setStepIndex((prev) => (prev + 1) % sim.steps.length)}
            className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
          >
            Next Step
          </button>
          <button
            onClick={() => {
              setStepIndex(0);
              setPlaying(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}