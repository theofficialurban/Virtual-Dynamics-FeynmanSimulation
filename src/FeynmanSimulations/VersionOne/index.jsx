import React, { useState, useEffect, useRef } from "react";

// --- MATH & UTILITY FUNCTIONS ---
const drawArrow = (ctx, x, y, angle) => {
  const headlen = 10;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-headlen, headlen / 2);
  ctx.lineTo(-headlen, -headlen / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

const drawWavyLine = (
  ctx,
  x1,
  y1,
  x2,
  y2,
  amplitude = 8,
  frequency = 0.15,
  offset = 0,
) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(angle);
  ctx.beginPath();
  for (let i = 0; i <= length; i += 2) {
    const y = Math.sin((i + offset) * frequency) * amplitude;
    if (i === 0) ctx.moveTo(i, y);
    else ctx.lineTo(i, y);
  }
  ctx.stroke();
  ctx.restore();
};

export default function App() {
  const canvasRef = useRef(null);
  const [mode, setMode] = useState("omen"); // 'omen' | 'conjuration'
  const [sigil, setSigil] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [simState, setSimState] = useState("IDLE"); // IDLE, RUNNING, COMPLETE
  const [stress, setStress] = useState(0);

  // Simulation variables ref to avoid state stale closures in animation loop
  const sim = useRef({
    frame: 0,
    particles: [],
    vacuum: [],
    phase: 0,
    stressLevel: 0,
  });

  // Initialize the Seething Vacuum
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    // Create vacuum grid
    const cols = Math.floor(canvas.width / 20);
    const rows = Math.floor(canvas.height / 20);
    sim.current.vacuum = [];
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        sim.current.vacuum.push({
          x: i * 20 + 10,
          y: j * 20 + 10,
          phase: Math.random() * Math.PI * 2,
          speed: 0.05 + Math.random() * 0.05,
        });
      }
    }

    if (!isRunning) drawIdle(ctx, canvas);
  }, [isRunning]);

  const drawIdle = (ctx, canvas) => {
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(0, 255, 0, 0.1)";
    sim.current.vacuum.forEach((v) => {
      v.phase += v.speed;
      const radius = Math.abs(Math.sin(v.phase)) * 2;
      ctx.beginPath();
      ctx.arc(v.x, v.y, radius, 0, Math.PI * 2);
      ctx.fill();
    });

    if (!isRunning) {
      requestAnimationFrame(() => drawIdle(ctx, canvas));
    }
  };

  const startSimulation = () => {
    if (isRunning) return;
    setIsRunning(true);
    setSimState("RUNNING");
    setStress(0);

    const canvas = canvasRef.current;
    sim.current.frame = 0;
    sim.current.phase = 0;
    sim.current.stressLevel = 0;
    sim.current.particles = [];

    // Animation Loop
    const loop = () => {
      const ctx = canvas.getContext("2d");
      sim.current.frame++;

      // Draw Vacuum Background
      ctx.fillStyle = "rgba(5, 5, 5, 0.3)"; // Trail effect
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Seething matrix effect
      ctx.fillStyle = "rgba(0, 255, 100, 0.05)";
      sim.current.vacuum.forEach((v) => {
        v.phase +=
          mode === "conjuration" && sim.current.phase === 1
            ? v.speed * 5
            : v.speed; // Agitate during annihilation
        const radius =
          Math.abs(Math.sin(v.phase)) *
          (sim.current.stressLevel > 0.8 ? 3 : 1.5);
        ctx.beginPath();
        ctx.arc(v.x, v.y, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      if (mode === "omen") runOmenEngine(ctx, canvas);
      else runConjurationEngine(ctx, canvas);

      if (sim.current.frame < 350) {
        requestAnimationFrame(loop);
      } else {
        setIsRunning(false);
        setSimState("COMPLETE");
      }
    };

    requestAnimationFrame(loop);
  };

  const runOmenEngine = (ctx, canvas) => {
    const { frame } = sim.current;
    const cy = canvas.height / 2;
    const cx = canvas.width / 2;

    // Draw rigid entity lines (Ego 1 and Ego 2)
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";

    // Phase 0: Approach
    if (frame < 120) {
      sim.current.stressLevel = frame / 120;
      setStress(sim.current.stressLevel);

      const x1 = 50 + (cx - 100) * (frame / 120);
      const x2 = canvas.width - 50 - (cx - 100) * (frame / 120);

      // Entity 1
      ctx.beginPath();
      ctx.moveTo(50, cy - 40);
      ctx.lineTo(x1, cy - 40);
      ctx.stroke();
      drawArrow(ctx, x1, cy - 40, 0);

      // Entity 2
      ctx.beginPath();
      ctx.moveTo(canvas.width - 50, cy + 40);
      ctx.lineTo(x2, cy + 40);
      ctx.stroke();
      drawArrow(ctx, x2, cy + 40, Math.PI);
    }
    // Phase 1: Vertex & Virtual Photon & Resolution
    else {
      sim.current.stressLevel = Math.max(0, 1 - (frame - 120) / 30);
      setStress(sim.current.stressLevel);

      const t = Math.min(1, (frame - 120) / 100); // 0 to 1 progress of resolution
      const startX1 = cx - 50;
      const startX2 = cx + 50;

      // Draw past approach paths
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.beginPath();
      ctx.moveTo(50, cy - 40);
      ctx.lineTo(startX1, cy - 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(canvas.width - 50, cy + 40);
      ctx.lineTo(startX2, cy + 40);
      ctx.stroke();

      // Draw Virtual Photon (Acausal Omen)
      ctx.strokeStyle = "#ff00ff";
      ctx.lineWidth = 2;
      drawWavyLine(ctx, startX1, cy - 40, startX2, cy + 40, 5, 0.2, frame);

      // Draw Diverging Paths
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;

      const curX1 = startX1 + cx * t;
      const curY1 = cy - 40 - 100 * t;
      ctx.beginPath();
      ctx.moveTo(startX1, cy - 40);
      ctx.lineTo(curX1, curY1);
      ctx.stroke();
      drawArrow(ctx, curX1, curY1, Math.atan2(-100, cx));

      const curX2 = startX2 - cx * t;
      const curY2 = cy + 40 + 100 * t;
      ctx.beginPath();
      ctx.moveTo(startX2, cy + 40);
      ctx.lineTo(curX2, curY2);
      ctx.stroke();
      drawArrow(ctx, curX2, curY2, Math.atan2(100, -cx));

      // Labels
      ctx.font = "12px monospace";
      ctx.fillStyle = "#ff00ff";
      ctx.fillText("γ (SYNCHRONICITY EVENT)", cx + 20, cy);
    }
  };

  const runConjurationEngine = (ctx, canvas) => {
    const { frame } = sim.current;
    const cy = canvas.height / 3;
    const cx = canvas.width / 2;

    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";

    // Phase 0: Approach (Belief vs Anti-Belief)
    if (frame < 100) {
      sim.current.phase = 0;
      const t = frame / 100;
      const x1 = 50 + (cx - 50) * t;
      const x2 = canvas.width - 50 - (cx - 50) * t;

      // Belief (Electron -> Forward)
      ctx.strokeStyle = "#00ffff";
      ctx.fillStyle = "#00ffff";
      ctx.beginPath();
      ctx.moveTo(50, cy);
      ctx.lineTo(x1, cy);
      ctx.stroke();
      drawArrow(ctx, x1, cy, 0);
      ctx.fillText("BELIEF (e-)", 50, cy - 10);

      // Anti-Belief (Positron -> Backward arrow mathematically, but moving left)
      ctx.strokeStyle = "#ff3300";
      ctx.fillStyle = "#ff3300";
      ctx.beginPath();
      ctx.moveTo(canvas.width - 50, cy);
      ctx.lineTo(x2, cy);
      ctx.stroke();
      drawArrow(ctx, x2, cy, 0); // Arrow pointing towards origin, entity moving towards center
      ctx.fillText("ANTI-BELIEF (e+)", canvas.width - 150, cy - 10);
    }
    // Phase 1: Annihilation Vertex
    else if (frame >= 100 && frame < 120) {
      sim.current.phase = 1;

      // Draw past lines dimmed
      ctx.strokeStyle = "rgba(0, 255, 255, 0.2)";
      ctx.beginPath();
      ctx.moveTo(50, cy);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 51, 0, 0.2)";
      ctx.beginPath();
      ctx.moveTo(canvas.width - 50, cy);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      // Annihilation Flash
      const radius = (frame - 100) * 3;
      ctx.fillStyle = `rgba(255, 255, 255, ${1 - (frame - 100) / 20})`;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    // Phase 2: Free Energy Descent
    else if (frame >= 120 && frame < 200) {
      sim.current.phase = 2;
      const t = (frame - 120) / 80;
      const targetY = canvas.height * 0.8;
      const currentY = cy + (targetY - cy) * t;

      ctx.strokeStyle = "#ff00ff";
      ctx.lineWidth = 4;
      drawWavyLine(ctx, cx, cy, cx, currentY, 15, 0.1, -frame);

      // Target Reticle
      if (sigil) {
        ctx.strokeStyle = "rgba(0, 255, 100, 0.5)";
        ctx.strokeRect(cx - 30, targetY - 10, 60, 20);
        ctx.fillStyle = "#00ff66";
        ctx.textAlign = "center";
        ctx.fillText(`[${sigil.toUpperCase()}]`, cx, targetY + 25);
      }
    }
    // Phase 3: Manifestation / Wasted Energy
    else if (frame >= 200) {
      sim.current.phase = 3;
      const targetY = canvas.height * 0.8;
      const t = Math.min(1, (frame - 200) / 60);

      // Draw Heavy Photon Path
      ctx.strokeStyle = "rgba(255, 0, 255, 0.3)";
      ctx.lineWidth = 4;
      drawWavyLine(ctx, cx, cy, cx, targetY, 15, 0.1, -frame);

      if (!sigil) {
        // Wasted Energy: Gamma Ray scatter
        ctx.strokeStyle = "#ffaa00";
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          const angle = (Math.PI / 4) * i + Math.PI / 4;
          const endX = cx + Math.cos(angle) * (150 * t);
          const endY = targetY + Math.sin(angle) * (150 * t);
          drawWavyLine(ctx, cx, targetY, endX, endY, 3, 0.3, frame + i);
        }
        ctx.fillStyle = "#ffaa00";
        ctx.textAlign = "center";
        ctx.fillText("UNCONTROLLED EMISSION (FANTASY/WASTE)", cx, targetY + 50);
      } else {
        // Sigil Flesh: Quark/Antiquark Pair diverging
        ctx.strokeStyle = "#00ff66";
        ctx.lineWidth = 5;

        const qX = cx - 150 * t;
        const qY = targetY + 100 * t;
        ctx.beginPath();
        ctx.moveTo(cx, targetY);
        ctx.lineTo(qX, qY);
        ctx.stroke();
        drawArrow(ctx, qX, qY, Math.atan2(100, -150));

        const aqX = cx + 150 * t;
        const aqY = targetY + 100 * t;
        ctx.beginPath();
        ctx.moveTo(cx, targetY);
        ctx.lineTo(aqX, aqY);
        ctx.stroke();
        drawArrow(ctx, aqX, aqY, Math.atan2(100, 150));

        ctx.fillStyle = "#00ff66";
        ctx.textAlign = "center";
        ctx.font = "bold 16px monospace";
        ctx.fillText(
          `MATERIALIZED EVENT: ${sigil.toUpperCase()}`,
          cx,
          targetY - 20,
        );

        // Render Sigil Glyph core
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx, targetY, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono p-4 flex flex-col md:flex-row gap-6 selection:bg-magenta-900 selection:text-white">
      {/* Control Panel */}
      <div className="w-full md:w-1/3 bg-gray-950 border border-green-800 p-6 flex flex-col gap-6 shadow-[0_0_15px_rgba(0,255,0,0.1)]">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1 tracking-tighter">
            FEYNMAN<span className="text-pink-600">/</span>SORCERY
          </h1>
          <h2 className="text-sm text-green-700 tracking-widest border-b border-green-900 pb-2 mb-4">
            VIRTUAL MECHANICS ENGINE v1.0
          </h2>
          <p className="text-xs text-gray-400 mb-4 leading-relaxed">
            Hacking reality via topological annihilation. Acausal generation
            from the seething vacuum.
          </p>
        </div>

        {/* Engine Mode Selection */}
        <div className="flex flex-col gap-2">
          <label className="text-xs text-green-600 uppercase tracking-widest">
            Select Sub-Routine
          </label>
          <div className="flex bg-gray-900 border border-green-900 rounded p-1">
            <button
              className={`flex-1 py-2 text-xs font-bold uppercase transition-colors ${mode === "omen" ? "bg-green-800 text-black" : "text-green-600 hover:bg-gray-800"}`}
              onClick={() => !isRunning && setMode("omen")}
            >
              A: Omen (Repulsion)
            </button>
            <button
              className={`flex-1 py-2 text-xs font-bold uppercase transition-colors ${mode === "conjuration" ? "bg-green-800 text-black" : "text-green-600 hover:bg-gray-800"}`}
              onClick={() => !isRunning && setMode("conjuration")}
            >
              B: Conjure (Annihilate)
            </button>
          </div>
        </div>

        {/* Dynamic Inputs based on mode */}
        <div className="bg-black border border-gray-800 p-4 min-h-[150px]">
          {mode === "omen" ? (
            <div className="flex flex-col gap-2 text-xs text-gray-400">
              <span className="text-pink-500 font-bold mb-2">
                ++ THE OMEN ENGINE ++
              </span>
              <p>
                Simulates stress between rigid ego-states (fixed mathematical
                charge).
              </p>
              <p>
                Because neither entity yields, a{" "}
                <span className="text-white">virtual photon</span> forces a
                trajectory correction via spontaneous synchronization (an omen).
              </p>

              <div className="mt-4">
                <div className="flex justify-between mb-1">
                  <span>Systemic Tension</span>
                  <span className="text-red-500">
                    {(stress * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-900 h-2">
                  <div
                    className="bg-red-600 h-2 transition-all duration-75"
                    style={{ width: `${stress * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2 text-xs text-gray-400">
              <span className="text-cyan-500 font-bold mb-2">
                ++ THE CONJURATION ENGINE ++
              </span>
              <p>
                Collides Belief ($e^-$) and Anti-Belief ($e^+$) based on the
                Spare/Neither-Neither principle.
              </p>
              <p>Total obliteration yields massive Free Energy.</p>

              <div className="mt-4">
                <label className="text-green-500 uppercase tracking-widest block mb-2">
                  Latent Target Array (Sigil)
                </label>
                <input
                  type="text"
                  disabled={isRunning}
                  value={sigil}
                  onChange={(e) => setSigil(e.target.value)}
                  placeholder="e.g. ABRAHADABRA (leave blank for random waste)"
                  className="w-full bg-gray-900 border border-green-800 text-white px-3 py-2 focus:outline-none focus:border-green-400 disabled:opacity-50"
                />
              </div>
            </div>
          )}
        </div>

        {/* Execution */}
        <button
          disabled={isRunning}
          onClick={startSimulation}
          className={`mt-auto py-4 text-sm font-bold tracking-[0.2em] border transition-all ${
            isRunning
              ? "bg-red-900 border-red-700 text-red-300 opacity-50 cursor-not-allowed"
              : "bg-green-950 border-green-500 text-green-400 hover:bg-green-900 hover:text-white shadow-[0_0_10px_rgba(0,255,0,0.2)] hover:shadow-[0_0_20px_rgba(0,255,0,0.4)]"
          }`}
        >
          {isRunning ? "EXECUTING VIRTUAL COLLISION..." : "INITIALIZE SEQUENCE"}
        </button>

        {/* Telemetry output */}
        <div className="text-[10px] text-gray-600 font-mono flex flex-col gap-1">
          <div className="flex justify-between">
            <span>STATUS:</span>{" "}
            <span
              className={
                simState === "RUNNING"
                  ? "text-green-400 animate-pulse"
                  : "text-gray-400"
              }
            >
              {simState}
            </span>
          </div>
          <div className="flex justify-between">
            <span>VACUUM:</span> <span>SEETHING (ACTIVE)</span>
          </div>
          <div className="flex justify-between">
            <span>TOPOLOGY:</span> <span>FEYNMAN-MACE MANIFOLD</span>
          </div>
        </div>
      </div>

      {/* Main Canvas Display */}
      <div className="w-full md:w-2/3 bg-gray-950 border border-gray-800 relative flex items-center justify-center p-2">
        <div className="absolute top-4 left-4 text-xs text-gray-500 opacity-50 z-10 pointer-events-none">
          OBSERVATION GRID ACTIVE
          <br />
          PARTICLE TRAILS: ENABLED
        </div>
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="w-full h-full max-h-[80vh] object-contain border border-green-900/30"
          style={{ imageRendering: "pixelated" }}
        />

        {/* CRT Scanline Overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] opacity-20"></div>
      </div>
    </div>
  );
}
