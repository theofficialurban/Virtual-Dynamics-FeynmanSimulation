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

const drawFermionLoop = (ctx, cx, cy, radius, frame) => {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#00ffff";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Draw circulation arrows
  const angle1 = (frame * 0.05) % (Math.PI * 2);
  const angle2 = (frame * 0.05 + Math.PI) % (Math.PI * 2);
  drawArrow(
    ctx,
    cx + Math.cos(angle1) * radius,
    cy + Math.sin(angle1) * radius,
    angle1 + Math.PI / 2,
  );
  drawArrow(
    ctx,
    cx + Math.cos(angle2) * radius,
    cy + Math.sin(angle2) * radius,
    angle2 + Math.PI / 2,
  );
  ctx.restore();
};

export default function App() {
  const canvasRef = useRef(null);
  const [mode, setMode] = useState("omen"); // 'omen' | 'conjuration' | 'vacuum'
  const [sigil, setSigil] = useState("");
  const [loopOrder, setLoopOrder] = useState("tree"); // 'tree' | '1-loop'
  const [isRunning, setIsRunning] = useState(false);
  const [simState, setSimState] = useState("IDLE");
  const [stress, setStress] = useState(0);
  const [telemetry, setTelemetry] = useState({
    state: "ON-SHELL",
    propagator: "N/A",
  });

  const sim = useRef({
    frame: 0,
    particles: [],
    vacuum: [],
    phase: 0,
    stressLevel: 0,
    decayPoints: [],
  });

  // Initialize the Seething Vacuum
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const cols = Math.floor(canvas.width / 20);
    const rows = Math.floor(canvas.height / 20);

    sim.current.vacuum = [];
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        sim.current.vacuum.push({
          x: i * 20 + 10,
          y: j * 20 + 10,
          phase: Math.random() * Math.PI * 2,
          speed: 0.02 + Math.random() * 0.04,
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
    setTelemetry({ state: "ON-SHELL (p² = m²)", propagator: "ASYMPTOTIC" });

    const canvas = canvasRef.current;
    sim.current.frame = 0;
    sim.current.phase = 0;
    sim.current.stressLevel = 0;

    // Pre-calculate decay points for vacuum mode
    if (mode === "vacuum") {
      sim.current.decayPoints = Array(5)
        .fill(0)
        .map(() => ({
          x: canvas.width * 0.2 + Math.random() * (canvas.width * 0.6),
          y: canvas.height * 0.2 + Math.random() * (canvas.height * 0.6),
          angle: Math.random() * Math.PI * 2,
          delay: Math.floor(Math.random() * 50) + 50,
        }));
    }

    const loop = () => {
      const ctx = canvas.getContext("2d");
      sim.current.frame++;

      ctx.fillStyle = "rgba(5, 5, 5, 0.3)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Seething matrix
      ctx.fillStyle = "rgba(0, 255, 100, 0.05)";
      sim.current.vacuum.forEach((v) => {
        let agitation = v.speed;
        if (mode === "conjuration" && sim.current.phase === 1) agitation *= 5;
        if (mode === "vacuum" && sim.current.stressLevel > 0.5) agitation *= 4;

        v.phase += agitation;
        const radius =
          Math.abs(Math.sin(v.phase)) *
          (sim.current.stressLevel > 0.8 ? 3 : 1.5);
        ctx.beginPath();
        ctx.arc(v.x, v.y, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      if (mode === "omen") runOmenEngine(ctx, canvas);
      else if (mode === "conjuration") runConjurationEngine(ctx, canvas);
      else runVacuumEngine(ctx, canvas);

      if (sim.current.frame < 350) {
        requestAnimationFrame(loop);
      } else {
        setIsRunning(false);
        setSimState("COMPLETE");
        setTelemetry({
          state: "ASYMPTOTIC / RESOLVED",
          propagator: "OBSERVED",
        });
      }
    };

    requestAnimationFrame(loop);
  };

  const runOmenEngine = (ctx, canvas) => {
    const { frame } = sim.current;
    const cy = canvas.height / 2;
    const cx = canvas.width / 2;

    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";

    if (frame < 120) {
      sim.current.stressLevel = frame / 120;
      setStress(sim.current.stressLevel);

      const x1 = 50 + (cx - 100) * (frame / 120);
      const x2 = canvas.width - 50 - (cx - 100) * (frame / 120);

      ctx.beginPath();
      ctx.moveTo(50, cy - 60);
      ctx.lineTo(x1, cy - 60);
      ctx.stroke();
      drawArrow(ctx, x1, cy - 60, 0);

      ctx.beginPath();
      ctx.moveTo(canvas.width - 50, cy + 60);
      ctx.lineTo(x2, cy + 60);
      ctx.stroke();
      drawArrow(ctx, x2, cy + 60, Math.PI);
    } else {
      sim.current.stressLevel = Math.max(0, 1 - (frame - 120) / 30);
      setStress(sim.current.stressLevel);
      if (frame === 120)
        setTelemetry({
          state: "OFF-SHELL (p² ≠ m²)",
          propagator: "1/(k² - m² + iε)",
        });

      const t = Math.min(1, (frame - 120) / 100);
      const startX1 = cx - 50;
      const startX2 = cx + 50;

      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.beginPath();
      ctx.moveTo(50, cy - 60);
      ctx.lineTo(startX1, cy - 60);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(canvas.width - 50, cy + 60);
      ctx.lineTo(startX2, cy + 60);
      ctx.stroke();

      // Virtual Photon Exchange (with optional 1-loop)
      ctx.strokeStyle = "#ff00ff";
      ctx.lineWidth = 2;

      if (loopOrder === "tree") {
        drawWavyLine(ctx, startX1, cy - 60, startX2, cy + 60, 5, 0.2, frame);
      } else {
        // 1-Loop Vacuum Polarization
        const midX = cx;
        const midY = cy;
        const loopRadius = 20;

        // Draw wavy lines to and from the bubble
        drawWavyLine(
          ctx,
          startX1,
          cy - 60,
          midX - 10,
          midY - 10,
          5,
          0.2,
          frame,
        );
        drawWavyLine(
          ctx,
          midX + 10,
          midY + 10,
          startX2,
          cy + 60,
          5,
          0.2,
          frame,
        );

        // Draw Fermion loop
        drawFermionLoop(ctx, midX, midY, loopRadius, frame);

        ctx.font = "10px monospace";
        ctx.fillStyle = "#00ffff";
        ctx.fillText("VACUUM POLARIZATION (e+e-)", cx + 25, cy);
      }

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;

      const curX1 = startX1 + cx * t;
      const curY1 = cy - 60 - 100 * t;
      ctx.beginPath();
      ctx.moveTo(startX1, cy - 60);
      ctx.lineTo(curX1, curY1);
      ctx.stroke();
      drawArrow(ctx, curX1, curY1, Math.atan2(-100, cx));

      const curX2 = startX2 - cx * t;
      const curY2 = cy + 60 + 100 * t;
      ctx.beginPath();
      ctx.moveTo(startX2, cy + 60);
      ctx.lineTo(curX2, curY2);
      ctx.stroke();
      drawArrow(ctx, curX2, curY2, Math.atan2(100, -cx));

      ctx.font = "12px monospace";
      ctx.fillStyle = "#ff00ff";
      ctx.fillText(
        loopOrder === "tree" ? "γ (SYNCHRONICITY EVENT)" : "γ* -> e+e- -> γ*",
        cx + 30,
        cy + 30,
      );
    }
  };

  const runConjurationEngine = (ctx, canvas) => {
    const { frame } = sim.current;
    const cy = canvas.height / 3;
    const cx = canvas.width / 2;

    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";

    if (frame < 100) {
      sim.current.phase = 0;
      const t = frame / 100;
      const x1 = 50 + (cx - 50) * t;
      const x2 = canvas.width - 50 - (cx - 50) * t;

      ctx.strokeStyle = "#00ffff";
      ctx.fillStyle = "#00ffff";
      ctx.beginPath();
      ctx.moveTo(50, cy);
      ctx.lineTo(x1, cy);
      ctx.stroke();
      drawArrow(ctx, x1, cy, 0);
      ctx.fillText("BELIEF (e-)", 50, cy - 10);

      ctx.strokeStyle = "#ff3300";
      ctx.fillStyle = "#ff3300";
      ctx.beginPath();
      ctx.moveTo(canvas.width - 50, cy);
      ctx.lineTo(x2, cy);
      ctx.stroke();
      drawArrow(ctx, x2, cy, 0);
      ctx.fillText("ANTI-BELIEF (e+)", canvas.width - 150, cy - 10);
    } else if (frame >= 100 && frame < 120) {
      sim.current.phase = 1;
      if (frame === 100)
        setTelemetry({ state: "ANNIHILATION VERTEX", propagator: "DIVERGENT" });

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

      const radius = (frame - 100) * 4;
      ctx.fillStyle = `rgba(255, 255, 255, ${1 - (frame - 100) / 20})`;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (frame >= 120 && frame < 200) {
      sim.current.phase = 2;
      if (frame === 120)
        setTelemetry({
          state: "OFF-SHELL (p² ≠ m²)",
          propagator: "FREE ENERGY STATE",
        });

      const t = (frame - 120) / 80;
      const targetY = canvas.height * 0.8;
      const currentY = cy + (targetY - cy) * t;

      ctx.strokeStyle = "#ff00ff";
      ctx.lineWidth = 4;
      drawWavyLine(ctx, cx, cy, cx, currentY, 15, 0.1, -frame);

      if (sigil) {
        ctx.strokeStyle = "rgba(0, 255, 100, 0.5)";
        ctx.strokeRect(cx - 30, targetY - 10, 60, 20);
        ctx.fillStyle = "#00ff66";
        ctx.textAlign = "center";
        ctx.fillText(`[${sigil.toUpperCase()}]`, cx, targetY + 25);
      }
    } else if (frame >= 200) {
      sim.current.phase = 3;
      if (frame === 200)
        setTelemetry({
          state: "PHASE TRANSITION",
          propagator: "ON-SHELL (p² = m²)",
        });

      const targetY = canvas.height * 0.8;
      const t = Math.min(1, (frame - 200) / 60);

      ctx.strokeStyle = "rgba(255, 0, 255, 0.3)";
      ctx.lineWidth = 4;
      drawWavyLine(ctx, cx, cy, cx, targetY, 15, 0.1, -frame);

      if (!sigil) {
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
        ctx.fillText("UNCONTROLLED EMISSION (GAMMA WASTE)", cx, targetY + 50);
      } else {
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

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx, targetY, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const runVacuumEngine = (ctx, canvas) => {
    const { frame, decayPoints } = sim.current;

    // Global Field Stress
    if (frame < 100) {
      sim.current.stressLevel = frame / 100;
      setStress(sim.current.stressLevel);
      setTelemetry({ state: "VACUUM POLARIZATION", propagator: "ΔE Δt ≥ ℏ/2" });

      // Draw background electric field tension
      ctx.strokeStyle = `rgba(255, 0, 255, ${sim.current.stressLevel * 0.3})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
    } else {
      sim.current.stressLevel = Math.max(0, 1 - (frame - 100) / 50);
      setStress(sim.current.stressLevel);
      if (frame === 100)
        setTelemetry({
          state: "SCHWINGER DECAY",
          propagator: "ON-SHELL (p² = m²)",
        });

      // Spawn pairs
      decayPoints.forEach((pt) => {
        if (frame > pt.delay) {
          const t = Math.min(1, (frame - pt.delay) / 80);
          const spread = 80 * t;

          // Positron
          const px = pt.x + Math.cos(pt.angle) * spread;
          const py = pt.y + Math.sin(pt.angle) * spread;
          ctx.strokeStyle = "#ff3300";
          ctx.fillStyle = "#ff3300";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(px, py);
          ctx.stroke();
          drawArrow(ctx, px, py, pt.angle);

          // Electron
          const ex = pt.x + Math.cos(pt.angle + Math.PI) * spread;
          const ey = pt.y + Math.sin(pt.angle + Math.PI) * spread;
          ctx.strokeStyle = "#00ffff";
          ctx.fillStyle = "#00ffff";
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          drawArrow(ctx, ex, ey, pt.angle + Math.PI);

          // Flash at origin
          ctx.fillStyle = `rgba(255, 255, 255, ${1 - t})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 5 + 10 * (1 - t), 0, Math.PI * 2);
          ctx.fill();
        }
      });

      ctx.fillStyle = "#ffffff";
      ctx.font = "14px monospace";
      ctx.textAlign = "center";
      ctx.fillText(
        "SPONTANEOUS VACUUM DECAY (PAIR PRODUCTION)",
        canvas.width / 2,
        30,
      );
    }
  };

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono p-4 flex flex-col xl:flex-row gap-6 selection:bg-magenta-900 selection:text-white">
      {/* Control Panel */}
      <div className="w-full xl:w-1/3 bg-gray-950 border border-green-800 p-6 flex flex-col gap-6 shadow-[0_0_15px_rgba(0,255,0,0.1)]">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1 tracking-tighter">
            FEYNMAN<span className="text-pink-600">/</span>SORCERY
          </h1>
          <h2 className="text-sm text-green-700 tracking-widest border-b border-green-900 pb-2 mb-4">
            VIRTUAL MECHANICS ENGINE v2.0
          </h2>
          <p className="text-xs text-gray-400 mb-4 leading-relaxed">
            Hacking reality via topological annihilation and Schwinger vacuum
            decay. Simulating the non-conservation of virtual intermediaries.
          </p>
        </div>

        {/* Engine Mode Selection */}
        <div className="flex flex-col gap-2">
          <label className="text-xs text-green-600 uppercase tracking-widest">
            Select Sub-Routine
          </label>
          <div className="flex flex-col gap-1 bg-gray-900 border border-green-900 p-1 rounded">
            <button
              className={`py-2 px-2 text-left text-xs font-bold uppercase transition-colors ${mode === "omen" ? "bg-green-800 text-black" : "text-green-600 hover:bg-gray-800"}`}
              onClick={() => !isRunning && setMode("omen")}
            >
              A: Omen (Scattering / Repulsion)
            </button>
            <button
              className={`py-2 px-2 text-left text-xs font-bold uppercase transition-colors ${mode === "conjuration" ? "bg-green-800 text-black" : "text-green-600 hover:bg-gray-800"}`}
              onClick={() => !isRunning && setMode("conjuration")}
            >
              B: Conjure (Annihilation Phase)
            </button>
            <button
              className={`py-2 px-2 text-left text-xs font-bold uppercase transition-colors ${mode === "vacuum" ? "bg-green-800 text-black" : "text-green-600 hover:bg-gray-800"}`}
              onClick={() => !isRunning && setMode("vacuum")}
            >
              C: Vacuum Decay (Schwinger)
            </button>
          </div>
        </div>

        {/* Dynamic Inputs based on mode */}
        <div className="bg-black border border-gray-800 p-4 min-h-[160px]">
          {mode === "omen" && (
            <div className="flex flex-col gap-3 text-xs text-gray-400">
              <span className="text-pink-500 font-bold">
                ++ THE OMEN ENGINE ++
              </span>
              <p>
                Simulates stress between rigid ego-states. An off-shell{" "}
                <span className="text-white">virtual photon</span> forces
                trajectory correction.
              </p>

              <div className="mt-2 border-t border-gray-800 pt-2">
                <label className="text-green-600 uppercase tracking-widest mb-1 block">
                  Perturbation Order
                </label>
                <select
                  disabled={isRunning}
                  value={loopOrder}
                  onChange={(e) => setLoopOrder(e.target.value)}
                  className="w-full bg-gray-900 text-green-400 border border-green-900 p-1 outline-none"
                >
                  <option value="tree">Tree-Level (Born Approximation)</option>
                  <option value="1-loop">
                    1-Loop (Vacuum Polarization Bubble)
                  </option>
                </select>
                <p className="text-[10px] mt-1 text-gray-500 italic">
                  {loopOrder === "1-loop"
                    ? "Adds a virtual e+e- pair inside the photon propagator."
                    : "Direct vertex-to-vertex virtual exchange."}
                </p>
              </div>
            </div>
          )}

          {mode === "conjuration" && (
            <div className="flex flex-col gap-2 text-xs text-gray-400">
              <span className="text-cyan-500 font-bold mb-2">
                ++ THE CONJURATION ENGINE ++
              </span>
              <p>
                Collides Belief ($e^-$) and Anti-Belief ($e^+$). Total
                obliteration yields massive Free Energy collapsing into physical
                forms.
              </p>

              <div className="mt-2">
                <label className="text-green-500 uppercase tracking-widest block mb-1">
                  Latent Target Array (Sigil)
                </label>
                <input
                  type="text"
                  disabled={isRunning}
                  value={sigil}
                  onChange={(e) => setSigil(e.target.value)}
                  placeholder="e.g. ABRAHADABRA"
                  className="w-full bg-gray-900 border border-green-800 text-white px-3 py-2 focus:outline-none focus:border-green-400 disabled:opacity-50"
                />
              </div>
            </div>
          )}

          {mode === "vacuum" && (
            <div className="flex flex-col gap-2 text-xs text-gray-400">
              <span className="text-yellow-500 font-bold mb-2">
                ++ THE SCHWINGER ENGINE ++
              </span>
              <p>
                Models the "seething vacuum". When field tension exceeds the
                threshold, energy is borrowed ($\Delta E \Delta t \ge \hbar/2$)
                to spontaneously tear real $e^+e^-$ pairs out of nothingness.
              </p>
              <p className="italic text-[10px] mt-2 text-gray-500">
                "The existence of virtual pairs shows the days of fixed particle
                numbers are over." - V. Weisskopf
              </p>
            </div>
          )}

          {/* Real-time Tension Bar */}
          <div className="mt-4">
            <div className="flex justify-between mb-1 text-xs">
              <span>Systemic Tension</span>
              <span className="text-red-500">{(stress * 100).toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-900 h-1">
              <div
                className="bg-red-600 h-1 transition-all duration-75"
                style={{ width: `${stress * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Telemetry output */}
        <div className="bg-[#0a0a0a] border border-gray-800 p-3 text-[10px] text-gray-500 font-mono flex flex-col gap-2 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-green-900/50"></div>
          <div className="flex justify-between pl-2">
            <span className="text-green-700">KINEMATICS:</span>
            <span
              className={
                telemetry.state.includes("OFF-SHELL")
                  ? "text-pink-500 font-bold animate-pulse"
                  : "text-green-400"
              }
            >
              {telemetry.state}
            </span>
          </div>
          <div className="flex justify-between pl-2">
            <span className="text-green-700">PROPAGATOR:</span>
            <span className="text-gray-300">{telemetry.propagator}</span>
          </div>
          <div className="flex justify-between pl-2">
            <span className="text-green-700">ONTOLOGY:</span>
            <span className="text-gray-400">
              {telemetry.state.includes("OFF-SHELL")
                ? "INSTRUMENTAL (MATH-CRUTCH)"
                : "REAL (MEASURABLE)"}
            </span>
          </div>
        </div>

        {/* Execution */}
        <button
          disabled={isRunning}
          onClick={startSimulation}
          className={`mt-auto py-3 text-sm font-bold tracking-[0.2em] border transition-all ${
            isRunning
              ? "bg-red-950 border-red-900 text-red-500 opacity-50 cursor-not-allowed"
              : "bg-green-950 border-green-500 text-green-400 hover:bg-green-900 hover:text-white shadow-[0_0_10px_rgba(0,255,0,0.1)] hover:shadow-[0_0_20px_rgba(0,255,0,0.3)]"
          }`}
        >
          {isRunning ? "EXECUTING DYNAMICS..." : "INITIALIZE SEQUENCE"}
        </button>
      </div>

      {/* Main Canvas Display */}
      <div className="w-full xl:w-2/3 bg-gray-950 border border-gray-800 relative flex items-center justify-center p-2 min-h-[400px]">
        <div className="absolute top-4 left-4 text-xs text-green-800/60 z-10 pointer-events-none font-bold">
          [QFT OBSERVATION GRID]
          <br />
          STATUS: {simState}
          <br />
          TOPOLOGY: {loopOrder.toUpperCase()}
        </div>

        {/* Decorative Grid Corners */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-gray-700 pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-gray-700 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-gray-700 pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-gray-700 pointer-events-none"></div>

        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="w-full h-full max-h-[85vh] object-contain border border-green-900/20"
          style={{ imageRendering: "pixelated" }}
        />

        {/* CRT Scanline Overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] opacity-20"></div>
      </div>
    </div>
  );
}
