import { useRef, useEffect, useState, useCallback } from "react";
import brainImage from "@/assets/brain-glow.png";

interface BrainRegion {
  name: string;
  function: string;
  emotion: string;
  color: string;
  glowColor: string;
  bx: number; by: number; brx: number; bry: number;
  angle: number;
  labelSide: "left" | "right" | "top" | "bottom";
}

const BRAIN_REGIONS: BrainRegion[] = [
  { name: "Prefrontal Cortex", function: "Decision Making & Focus", emotion: "Rational Thinking", color: "rgba(59, 130, 246, 0.15)", glowColor: "rgba(59, 130, 246, 0.8)", bx: 0.18, by: 0.30, brx: 0.12, bry: 0.14, angle: -0.2, labelSide: "left" },
  { name: "Motor Cortex", function: "Movement Control", emotion: "Action & Drive", color: "rgba(16, 185, 129, 0.15)", glowColor: "rgba(16, 185, 129, 0.8)", bx: 0.35, by: 0.12, brx: 0.08, bry: 0.06, angle: 0.3, labelSide: "top" },
  { name: "Parietal Lobe", function: "Sensory Processing", emotion: "Body Awareness", color: "rgba(251, 191, 36, 0.15)", glowColor: "rgba(251, 191, 36, 0.8)", bx: 0.50, by: 0.15, brx: 0.10, bry: 0.08, angle: 0.2, labelSide: "top" },
  { name: "Occipital Lobe", function: "Visual Processing", emotion: "Perception & Dreams", color: "rgba(6, 182, 212, 0.15)", glowColor: "rgba(6, 182, 212, 0.8)", bx: 0.72, by: 0.25, brx: 0.09, bry: 0.12, angle: 0.3, labelSide: "right" },
  { name: "Temporal Lobe", function: "Language & Hearing", emotion: "Communication", color: "rgba(34, 197, 94, 0.15)", glowColor: "rgba(34, 197, 94, 0.8)", bx: 0.28, by: 0.55, brx: 0.10, bry: 0.08, angle: 0.1, labelSide: "left" },
  { name: "Amygdala", function: "Fear & Threat Detection", emotion: "Anxiety & Fear", color: "rgba(239, 68, 68, 0.15)", glowColor: "rgba(239, 68, 68, 0.8)", bx: 0.38, by: 0.50, brx: 0.05, bry: 0.05, angle: 0, labelSide: "bottom" },
  { name: "Hippocampus", function: "Memory Formation", emotion: "Nostalgia & Recall", color: "rgba(168, 85, 247, 0.15)", glowColor: "rgba(168, 85, 247, 0.8)", bx: 0.48, by: 0.48, brx: 0.06, bry: 0.05, angle: 0.2, labelSide: "bottom" },
  { name: "Cerebellum", function: "Motor Control & Balance", emotion: "Coordination", color: "rgba(244, 114, 182, 0.15)", glowColor: "rgba(244, 114, 182, 0.8)", bx: 0.68, by: 0.62, brx: 0.10, bry: 0.09, angle: 0.1, labelSide: "right" },
];

// Neural pathway connections between regions
const NEURAL_PATHS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 6], [6, 3], [3, 7], [0, 5], [1, 4], [2, 6], [6, 7],
];

interface Particle {
  x: number; y: number; baseX: number; baseY: number;
  vx: number; vy: number; size: number; opacity: number;
  regionIndex: number; pulsePhase: number;
}

interface SynapticBolt {
  x1: number; y1: number; x2: number; y2: number;
  life: number; maxLife: number; color: string;
}

interface EnergyWave {
  cx: number; cy: number; radius: number; maxRadius: number;
  life: number; color: string;
}

interface DataStream {
  pathIndex: number; t: number; speed: number; color: string;
}

interface Props {
  onRegionHover?: (region: typeof BRAIN_REGIONS[0] | null) => void;
}

const InteractiveBrainMap = ({ onRegionHover }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const particlesRef = useRef<Particle[]>([]);
  const boltsRef = useRef<SynapticBolt[]>([]);
  const wavesRef = useRef<EnergyWave[]>([]);
  const streamsRef = useRef<DataStream[]>([]);
  const animFrameRef = useRef<number>(0);
  const hoveredRef = useRef<number>(-1);
  const brainImgRef = useRef<HTMLImageElement | null>(null);
  const [dims, setDims] = useState({ w: 800, h: 600 });

  const isInEllipse = (px: number, py: number, cx: number, cy: number, rx: number, ry: number, a: number) => {
    const cos = Math.cos(-a), sin = Math.sin(-a);
    const dx = px - cx, dy = py - cy;
    const tdx = cos * dx + sin * dy, tdy = -sin * dx + cos * dy;
    return (tdx * tdx) / (rx * rx) + (tdy * tdy) / (ry * ry) <= 1;
  };

  const getBrainRect = useCallback((w: number, h: number) => {
    const size = Math.min(w, h) * 0.82;
    return { x: (w - size) / 2, y: (h - size) / 2, size };
  }, []);

  const toCanvas = useCallback((bx: number, by: number, br: { x: number; y: number; size: number }) => {
    return { x: br.x + bx * br.size, y: br.y + by * br.size };
  }, []);

  const createParticles = useCallback((w: number, h: number) => {
    const particles: Particle[] = [];
    const br = getBrainRect(w, h);

    for (let i = 0; i < 400; i++) {
      const bx = Math.random();
      const by = Math.random();
      const x = br.x + bx * br.size;
      const y = br.y + by * br.size;
      const cx = 0.45, cy = 0.40;
      const dx = (bx - cx) / 0.42, dy = (by - cy) / 0.38;
      if (dx * dx + dy * dy > 1) continue;

      let regionIndex = -1;
      for (let r = 0; r < BRAIN_REGIONS.length; r++) {
        const reg = BRAIN_REGIONS[r];
        const rc = toCanvas(reg.bx, reg.by, br);
        if (isInEllipse(x, y, rc.x, rc.y, reg.brx * br.size, reg.bry * br.size, reg.angle)) {
          regionIndex = r; break;
        }
      }

      particles.push({
        x, y, baseX: x, baseY: y, vx: 0, vy: 0,
        size: regionIndex >= 0 ? 1.8 : 1,
        opacity: regionIndex >= 0 ? 0.6 : 0.2,
        regionIndex, pulsePhase: Math.random() * Math.PI * 2,
      });
    }

    // Initialize data streams along neural paths
    streamsRef.current = [];
    for (let i = 0; i < 15; i++) {
      const pi = Math.floor(Math.random() * NEURAL_PATHS.length);
      const [a, b] = NEURAL_PATHS[pi];
      streamsRef.current.push({
        pathIndex: pi, t: Math.random(),
        speed: 0.003 + Math.random() * 0.004,
        color: BRAIN_REGIONS[a].glowColor,
      });
    }

    return particles;
  }, [getBrainRect, toCanvas]);

  useEffect(() => {
    const img = new Image();
    img.src = brainImage;
    img.onload = () => { brainImgRef.current = img; };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        setDims({ w: rect.width, h: rect.height });
        particlesRef.current = createParticles(rect.width, rect.height);
      }
    };
    resize();
    window.addEventListener("resize", resize);
    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => { mouseRef.current = { x: -1000, y: -1000 }; };
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, [createParticles]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio;
    const interactRadius = 130;

    const animate = () => {
      const w = dims.w, h = dims.h;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      const mouse = mouseRef.current;
      const particles = particlesRef.current;
      const bolts = boltsRef.current;
      const waves = wavesRef.current;
      const streams = streamsRef.current;
      const time = Date.now() * 0.001;
      const br = getBrainRect(w, h);
      const bcx = br.x + br.size * 0.45, bcy = br.y + br.size * 0.40;

      // === HEXAGONAL GRID BACKGROUND ===
      const hexSize = 30;
      const hexH = hexSize * Math.sqrt(3);
      ctx.save();
      ctx.strokeStyle = "hsla(217, 80%, 40%, 0.025)";
      ctx.lineWidth = 0.5;
      for (let row = -1; row < h / hexH + 1; row++) {
        for (let col = -1; col < w / (hexSize * 1.5) + 1; col++) {
          const cx = col * hexSize * 1.5;
          const cy = row * hexH + (col % 2 ? hexH / 2 : 0);
          const dist = Math.sqrt((cx - bcx) ** 2 + (cy - bcy) ** 2);
          if (dist > br.size * 0.65) continue;
          const proximity = 1 - dist / (br.size * 0.65);
          ctx.globalAlpha = proximity * 0.3;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i - Math.PI / 6;
            const hx = cx + hexSize * 0.4 * Math.cos(a);
            const hy = cy + hexSize * 0.4 * Math.sin(a);
            i === 0 ? ctx.moveTo(hx, hy) : ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // === ROTATING ORBITAL RINGS ===
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.translate(bcx, bcy);
        ctx.rotate(time * 0.1 * (i % 2 === 0 ? 1 : -1) * (1 + i * 0.3) + i * 0.8);
        const alpha = 0.04 + Math.sin(time + i) * 0.015;
        ctx.strokeStyle = `hsla(${200 + i * 15}, 80%, 55%, ${alpha})`;
        ctx.lineWidth = 0.6;
        ctx.setLineDash([2 + i * 2, 6 + i * 3]);
        ctx.beginPath();
        ctx.ellipse(0, 0, br.size * (0.38 + i * 0.05), br.size * (0.28 + i * 0.04), i * 0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        // Orbiting dots on rings
        const dotAngle = time * (0.5 + i * 0.2);
        const dx = Math.cos(dotAngle) * br.size * (0.38 + i * 0.05);
        const dy = Math.sin(dotAngle) * br.size * (0.28 + i * 0.04);
        ctx.fillStyle = `hsla(${200 + i * 15}, 100%, 65%, ${0.4 + Math.sin(time * 3 + i) * 0.2})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // === SCANNING LINES (dual) ===
      for (let s = 0; s < 2; s++) {
        const scanY = br.y + ((time * (30 + s * 20) + s * br.size * 0.5) % br.size);
        const scanGrad = ctx.createLinearGradient(br.x, scanY, br.x + br.size, scanY);
        scanGrad.addColorStop(0, "transparent");
        scanGrad.addColorStop(0.2, `hsla(${199 + s * 20}, 100%, 60%, 0.05)`);
        scanGrad.addColorStop(0.8, `hsla(${199 + s * 20}, 100%, 60%, 0.05)`);
        scanGrad.addColorStop(1, "transparent");
        ctx.fillStyle = scanGrad;
        ctx.fillRect(br.x, scanY - 1, br.size, 2);
      }

      // === NEURAL PATHWAYS between regions (always visible) ===
      for (let pi = 0; pi < NEURAL_PATHS.length; pi++) {
        const [a, b] = NEURAL_PATHS[pi];
        const ra = BRAIN_REGIONS[a], rb = BRAIN_REGIONS[b];
        const pa = toCanvas(ra.bx, ra.by, br);
        const pb = toCanvas(rb.bx, rb.by, br);
        const isActive = a === hoveredRef.current || b === hoveredRef.current;

        // Curved path via midpoint offset
        const mx = (pa.x + pb.x) / 2 + Math.sin(pi * 1.5) * 20;
        const my = (pa.y + pb.y) / 2 + Math.cos(pi * 1.5) * 20;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.quadraticCurveTo(mx, my, pb.x, pb.y);
        if (isActive) {
          ctx.strokeStyle = `hsla(199, 100%, 65%, 0.25)`;
          ctx.lineWidth = 1.5;
          ctx.shadowColor = "hsla(199, 100%, 60%, 0.5)";
          ctx.shadowBlur = 6;
        } else {
          ctx.strokeStyle = `hsla(217, 70%, 45%, 0.06)`;
          ctx.lineWidth = 0.5;
        }
        ctx.stroke();
        ctx.restore();
      }

      // === DATA STREAMS along neural paths ===
      for (const stream of streams) {
        const [a, b] = NEURAL_PATHS[stream.pathIndex];
        const ra = BRAIN_REGIONS[a], rb = BRAIN_REGIONS[b];
        const pa = toCanvas(ra.bx, ra.by, br);
        const pb = toCanvas(rb.bx, rb.by, br);
        const mx = (pa.x + pb.x) / 2 + Math.sin(stream.pathIndex * 1.5) * 20;
        const my = (pa.y + pb.y) / 2 + Math.cos(stream.pathIndex * 1.5) * 20;

        stream.t += stream.speed;
        if (stream.t > 1) { stream.t = 0; stream.pathIndex = Math.floor(Math.random() * NEURAL_PATHS.length); }

        const t = stream.t;
        const it = 1 - t;
        const sx = it * it * pa.x + 2 * it * t * mx + t * t * pb.x;
        const sy = it * it * pa.y + 2 * it * t * my + t * t * pb.y;

        const isActive = a === hoveredRef.current || b === hoveredRef.current;
        const alpha = isActive ? 0.8 : 0.3;

        ctx.save();
        ctx.fillStyle = stream.color.replace("0.8", `${alpha}`);
        ctx.shadowColor = stream.color;
        ctx.shadowBlur = isActive ? 10 : 4;
        ctx.beginPath();
        ctx.arc(sx, sy, isActive ? 2.5 : 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Trail
        for (let trail = 1; trail <= 4; trail++) {
          const tt = Math.max(0, t - trail * 0.02);
          const tit = 1 - tt;
          const tx = tit * tit * pa.x + 2 * tit * tt * mx + tt * tt * pb.x;
          const ty = tit * tit * pa.y + 2 * tit * tt * my + tt * tt * pb.y;
          ctx.globalAlpha = (alpha * (1 - trail / 5));
          ctx.beginPath();
          ctx.arc(tx, ty, (isActive ? 2 : 1) - trail * 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // === BRAIN IMAGE ===
      if (brainImgRef.current) {
        ctx.save();
        ctx.filter = "blur(45px)";
        ctx.globalAlpha = 0.15;
        ctx.drawImage(brainImgRef.current, br.x - 15, br.y - 15, br.size + 30, br.size + 30);
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.drawImage(brainImgRef.current, br.x, br.y, br.size, br.size);
        ctx.restore();

        if (hoveredRef.current >= 0) {
          ctx.save();
          ctx.globalAlpha = 0.18;
          ctx.globalCompositeOperation = "screen";
          ctx.drawImage(brainImgRef.current, br.x, br.y, br.size, br.size);
          ctx.restore();
        }
      }

      // === DETECT HOVER ===
      let newHovered = -1;
      for (let r = 0; r < BRAIN_REGIONS.length; r++) {
        const reg = BRAIN_REGIONS[r];
        const rc = toCanvas(reg.bx, reg.by, br);
        if (isInEllipse(mouse.x, mouse.y, rc.x, rc.y, reg.brx * br.size * 1.3, reg.bry * br.size * 1.3, reg.angle)) {
          newHovered = r; break;
        }
      }
      if (newHovered !== hoveredRef.current) {
        hoveredRef.current = newHovered;
        onRegionHover?.(newHovered >= 0 ? BRAIN_REGIONS[newHovered] : null);
        // Spawn energy wave on hover change
        if (newHovered >= 0) {
          const rc = toCanvas(BRAIN_REGIONS[newHovered].bx, BRAIN_REGIONS[newHovered].by, br);
          waves.push({ cx: rc.x, cy: rc.y, radius: 0, maxRadius: br.size * 0.3, life: 1, color: BRAIN_REGIONS[newHovered].glowColor });
        }
      }

      // === ENERGY WAVES ===
      for (let i = waves.length - 1; i >= 0; i--) {
        const wv = waves[i];
        wv.radius += 2;
        wv.life -= 0.015;
        if (wv.life <= 0) { waves.splice(i, 1); continue; }
        ctx.save();
        ctx.strokeStyle = wv.color.replace("0.8", `${wv.life * 0.3}`);
        ctx.lineWidth = 1.5 * wv.life;
        ctx.beginPath();
        ctx.arc(wv.cx, wv.cy, wv.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // === REGION GLOWS & LABELS ===
      for (let r = 0; r < BRAIN_REGIONS.length; r++) {
        const reg = BRAIN_REGIONS[r];
        const rc = toCanvas(reg.bx, reg.by, br);
        const isH = r === newHovered;
        const rxPx = reg.brx * br.size;
        const ryPx = reg.bry * br.size;

        ctx.save();
        ctx.translate(rc.x, rc.y);
        ctx.rotate(reg.angle);
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(rxPx, ryPx) * 2);
        if (isH) {
          grad.addColorStop(0, reg.color.replace("0.15", "0.55"));
          grad.addColorStop(0.4, reg.color.replace("0.15", "0.25"));
          grad.addColorStop(1, "transparent");
        } else {
          grad.addColorStop(0, reg.color.replace("0.15", "0.06"));
          grad.addColorStop(1, "transparent");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, rxPx * 2, ryPx * 2, 0, 0, Math.PI * 2);
        ctx.fill();

        if (isH) {
          // Pulse rings
          for (let ring = 0; ring < 4; ring++) {
            const s = 1 + Math.sin(time * 2.5 + ring * 0.9) * 0.3;
            ctx.strokeStyle = reg.glowColor.replace("0.8", `${0.3 - ring * 0.06}`);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(0, 0, rxPx * s * (1.1 + ring * 0.3), ryPx * s * (1.1 + ring * 0.3), 0, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Rotating arc segments
          for (let seg = 0; seg < 3; seg++) {
            const startA = time * 2 + seg * (Math.PI * 2 / 3);
            ctx.strokeStyle = reg.glowColor.replace("0.8", "0.35");
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 0, rxPx * 2.2, ryPx * 2.2, 0, startA, startA + 0.5);
            ctx.stroke();
          }

          // Spawn bolts
          if (Math.random() < 0.12) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.max(rxPx, ryPx) * 3;
            bolts.push({ x1: rc.x, y1: rc.y, x2: rc.x + Math.cos(angle) * dist, y2: rc.y + Math.sin(angle) * dist, life: 1, maxLife: 1, color: reg.glowColor });
          }

          // Small orbiting particles around hovered region
          for (let op = 0; op < 8; op++) {
            const oa = time * 3 + op * (Math.PI * 2 / 8);
            const orx = rxPx * 1.6 * Math.cos(oa);
            const ory = ryPx * 1.6 * Math.sin(oa);
            ctx.fillStyle = reg.glowColor.replace("0.8", `${0.5 + Math.sin(time * 4 + op) * 0.2}`);
            ctx.beginPath();
            ctx.arc(orx, ory, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();

        // === ALWAYS-VISIBLE SMALL NOTATION ===
        if (!isH) {
          ctx.save();
          // Small dot marker
          ctx.fillStyle = reg.glowColor.replace("0.8", "0.4");
          ctx.beginPath();
          ctx.arc(rc.x, rc.y, 2, 0, Math.PI * 2);
          ctx.fill();

          // Tiny label near region
          let nlx: number, nly: number, nAlign: CanvasTextAlign;
          const nPad = 14;
          switch (reg.labelSide) {
            case "left": nlx = rc.x - nPad; nly = rc.y; nAlign = "right"; break;
            case "right": nlx = rc.x + nPad; nly = rc.y; nAlign = "left"; break;
            case "top": nlx = rc.x; nly = rc.y - nPad; nAlign = "center"; break;
            case "bottom": nlx = rc.x; nly = rc.y + nPad + 4; nAlign = "center"; break;
          }

          // Thin connector line
          ctx.strokeStyle = reg.glowColor.replace("0.8", "0.12");
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(rc.x, rc.y);
          ctx.lineTo(nlx!, nly!);
          ctx.stroke();

          ctx.textAlign = nAlign!;
          ctx.font = "500 7px 'JetBrains Mono', monospace";
          ctx.fillStyle = reg.glowColor.replace("0.8", "0.35");
          ctx.fillText(reg.name, nlx!, nly! + 2);
          ctx.restore();
        }

        // === FULL LABEL ON HOVER ===
        if (isH) {
          let lx: number, ly: number, textAlign: CanvasTextAlign;
          const pad = 25;
          switch (reg.labelSide) {
            case "left": lx = br.x - pad; ly = rc.y; textAlign = "right"; break;
            case "right": lx = br.x + br.size + pad; ly = rc.y; textAlign = "left"; break;
            case "top": lx = rc.x; ly = br.y - pad; textAlign = "center"; break;
            case "bottom": lx = rc.x; ly = br.y + br.size + pad + 10; textAlign = "center"; break;
          }

          ctx.save();
          ctx.strokeStyle = reg.glowColor.replace("0.8", "0.35");
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(rc.x, rc.y);
          ctx.lineTo(lx!, ly!);
          ctx.stroke();
          ctx.setLineDash([]);

          // Glowing dot at source
          ctx.fillStyle = reg.glowColor;
          ctx.shadowColor = reg.glowColor;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(rc.x, rc.y, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          // Label background pill
          const metrics = (() => { ctx.font = "600 12px 'Outfit', sans-serif"; return ctx.measureText(reg.name); })();
          const pillW = metrics.width + 16;
          const pillH = 38;
          let pillX = lx!;
          if (textAlign! === "right") pillX = lx! - pillW;
          else if (textAlign! === "center") pillX = lx! - pillW / 2;
          ctx.fillStyle = "hsla(228, 18%, 7%, 0.7)";
          ctx.beginPath();
          ctx.roundRect(pillX, ly! - 14, pillW, pillH, 6);
          ctx.fill();
          ctx.strokeStyle = reg.glowColor.replace("0.8", "0.25");
          ctx.lineWidth = 0.5;
          ctx.stroke();

          ctx.textAlign = textAlign!;
          ctx.shadowColor = reg.glowColor;
          ctx.shadowBlur = 10;
          ctx.font = "600 12px 'Outfit', sans-serif";
          ctx.fillStyle = reg.glowColor;
          ctx.fillText(reg.name, lx!, ly! - 1);
          ctx.shadowBlur = 0;
          ctx.font = "400 8px 'JetBrains Mono', monospace";
          ctx.fillStyle = reg.glowColor.replace("0.8", "0.5");
          ctx.fillText(reg.emotion + " · " + reg.function, lx!, ly! + 14);
          ctx.restore();
        }
      }

      // === SYNAPTIC BOLTS ===
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        b.life -= 0.02;
        if (b.life <= 0) { bolts.splice(i, 1); continue; }
        ctx.save();
        ctx.strokeStyle = b.color.replace("0.8", `${b.life * 0.7}`);
        ctx.lineWidth = 1.8 * b.life;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        for (let s = 1; s <= 6; s++) {
          const t = s / 6;
          const jitter = (1 - t) * 18 * b.life;
          ctx.lineTo(
            b.x1 + (b.x2 - b.x1) * t + (Math.random() - 0.5) * jitter,
            b.y1 + (b.y2 - b.y1) * t + (Math.random() - 0.5) * jitter
          );
        }
        ctx.stroke();
        ctx.restore();
      }

      // === UPDATE PARTICLES ===
      for (const p of particles) {
        const dx = mouse.x - p.x, dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < interactRadius) {
          const force = (interactRadius - dist) / interactRadius;
          const angle = Math.atan2(dy, dx);
          if (dist < interactRadius * 0.3) {
            p.vx -= Math.cos(angle) * force * 1.8;
            p.vy -= Math.sin(angle) * force * 1.8;
          } else {
            p.vx += Math.cos(angle) * force * 0.35;
            p.vy += Math.sin(angle) * force * 0.35;
          }
        }
        p.vx += (p.baseX - p.x) * 0.02;
        p.vy += (p.baseY - p.y) * 0.02;
        p.vx += Math.sin(time * 0.5 + p.pulsePhase) * 0.025;
        p.vy += Math.cos(time * 0.4 + p.pulsePhase) * 0.025;
        p.vx *= 0.94; p.vy *= 0.94;
        p.x += p.vx; p.y += p.vy;
      }

      // === CONNECTIONS ===
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        for (let j = i + 1; j < Math.min(i + 14, particles.length); j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 55) {
            const alpha = (1 - dist / 55) * 0.14;
            const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
            const md = Math.sqrt((mouse.x - mx) ** 2 + (mouse.y - my) ** 2);
            const glow = md < interactRadius ? (1 - md / interactRadius) : 0;

            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);

            if (p.regionIndex >= 0 && p.regionIndex === q.regionIndex && p.regionIndex === newHovered) {
              ctx.strokeStyle = BRAIN_REGIONS[p.regionIndex].glowColor.replace("0.8", `${alpha + glow * 0.6}`);
              ctx.lineWidth = 0.7 + glow * 2;
            } else if (glow > 0) {
              ctx.strokeStyle = `hsla(199,90%,60%,${alpha + glow * 0.35})`;
              ctx.lineWidth = 0.5 + glow * 1.2;
            } else {
              ctx.strokeStyle = `rgba(37,99,235,${alpha * 0.4})`;
              ctx.lineWidth = 0.3;
            }
            ctx.stroke();

            // Electric flash
            if (glow > 0.7 && Math.random() < 0.01) {
              ctx.save();
              ctx.strokeStyle = `hsla(199,100%,80%,0.9)`;
              ctx.lineWidth = 2.5;
              ctx.shadowColor = "hsla(199,100%,70%,0.8)";
              ctx.shadowBlur = 8;
              ctx.stroke();
              ctx.restore();
            }
          }
        }
      }

      // === DRAW PARTICLES ===
      for (const p of particles) {
        const md = Math.sqrt((mouse.x - p.x) ** 2 + (mouse.y - p.y) ** 2);
        const near = md < interactRadius;
        const glow = near ? (1 - md / interactRadius) : 0;
        const pulse = Math.sin(time * 2 + p.pulsePhase) * 0.3 + 0.7;
        const inHovered = p.regionIndex >= 0 && p.regionIndex === newHovered;

        if (glow > 0.12 || inHovered) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 8);
          if (inHovered) {
            g.addColorStop(0, BRAIN_REGIONS[p.regionIndex].glowColor.replace("0.8", `${0.4 + glow * 0.3}`));
          } else {
            g.addColorStop(0, `hsla(199,100%,60%,${glow * 0.3})`);
          }
          g.addColorStop(1, "transparent");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + glow * 2.5, 0, Math.PI * 2);
        if (inHovered) {
          ctx.fillStyle = BRAIN_REGIONS[p.regionIndex].glowColor;
        } else if (near) {
          ctx.fillStyle = `hsla(199,100%,65%,${p.opacity + glow * 0.4})`;
        } else {
          ctx.fillStyle = `hsla(217,80%,55%,${p.opacity * pulse * 0.45})`;
        }
        ctx.fill();
      }

      // === FLOATING DATA NODES ===
      for (let i = 0; i < 10; i++) {
        const angle = time * 0.25 + (i * Math.PI * 2) / 10;
        const dist = br.size * 0.46 + Math.sin(time * 0.8 + i * 0.7) * 12;
        const nx = bcx + Math.cos(angle) * dist;
        const ny = bcy + Math.sin(angle) * dist;
        const alpha = 0.15 + Math.sin(time * 2 + i) * 0.1;
        ctx.save();
        ctx.fillStyle = `hsla(${190 + i * 8}, 100%, 60%, ${alpha})`;
        ctx.shadowColor = `hsla(${190 + i * 8}, 100%, 60%, 0.3)`;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(nx, ny, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `hsla(217, 80%, 50%, 0.03)`;
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(bcx, bcy);
        ctx.stroke();
        ctx.restore();
      }

      // === ELECTRIC FIELD LINES (radial from brain center) ===
      ctx.save();
      for (let i = 0; i < 24; i++) {
        const baseAngle = (i * Math.PI * 2) / 24 + time * 0.05;
        const len = br.size * 0.35 + Math.sin(time * 1.5 + i * 0.8) * br.size * 0.08;
        const startR = br.size * 0.08;
        const sx = bcx + Math.cos(baseAngle) * startR;
        const sy = bcy + Math.sin(baseAngle) * startR;
        const ex = bcx + Math.cos(baseAngle) * len;
        const ey = bcy + Math.sin(baseAngle) * len;
        const pulse = 0.5 + Math.sin(time * 3 + i * 0.5) * 0.5;
        const grad = ctx.createLinearGradient(sx, sy, ex, ey);
        grad.addColorStop(0, `hsla(217, 100%, 60%, ${0.12 * pulse})`);
        grad.addColorStop(0.6, `hsla(199, 100%, 55%, ${0.04 * pulse})`);
        grad.addColorStop(1, "transparent");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        const mid1x = sx + (ex - sx) * 0.33 + Math.sin(time * 4 + i) * 4;
        const mid1y = sy + (ey - sy) * 0.33 + Math.cos(time * 4 + i) * 4;
        const mid2x = sx + (ex - sx) * 0.66 + Math.sin(time * 3 + i + 1) * 3;
        const mid2y = sy + (ey - sy) * 0.66 + Math.cos(time * 3 + i + 1) * 3;
        ctx.bezierCurveTo(mid1x, mid1y, mid2x, mid2y, ex, ey);
        ctx.stroke();
      }
      ctx.restore();

      // === DNA HELIX ORBITAL ===
      ctx.save();
      const helixRadius = br.size * 0.42;
      const helixPoints = 80;
      for (let strand = 0; strand < 2; strand++) {
        ctx.beginPath();
        for (let i = 0; i <= helixPoints; i++) {
          const t = i / helixPoints;
          const a = t * Math.PI * 4 + time * 0.6 + strand * Math.PI;
          const r = helixRadius + Math.sin(a) * br.size * 0.04;
          const px = bcx + Math.cos(t * Math.PI * 2 + time * 0.15) * r;
          const py = bcy + Math.sin(t * Math.PI * 2 + time * 0.15) * r * 0.7;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `hsla(${strand === 0 ? 217 : 280}, 80%, 55%, 0.06)`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      for (let i = 0; i < 20; i++) {
        const t = i / 20;
        const a1 = t * Math.PI * 4 + time * 0.6;
        const a2 = a1 + Math.PI;
        const r1 = helixRadius + Math.sin(a1) * br.size * 0.04;
        const r2 = helixRadius + Math.sin(a2) * br.size * 0.04;
        const baseA = t * Math.PI * 2 + time * 0.15;
        const p1x = bcx + Math.cos(baseA) * r1;
        const p1y = bcy + Math.sin(baseA) * r1 * 0.7;
        const p2x = bcx + Math.cos(baseA) * r2;
        const p2y = bcy + Math.sin(baseA) * r2 * 0.7;
        ctx.strokeStyle = `hsla(199, 70%, 55%, ${0.04 + Math.sin(time * 2 + i) * 0.02})`;
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        ctx.moveTo(p1x, p1y);
        ctx.lineTo(p2x, p2y);
        ctx.stroke();
      }
      ctx.restore();

      // === NEURON FLASH BURSTS ===
      if (Math.random() < 0.08) {
        const ri = Math.floor(Math.random() * BRAIN_REGIONS.length);
        const reg = BRAIN_REGIONS[ri];
        const rc = toCanvas(reg.bx, reg.by, br);
        const flashX = rc.x + (Math.random() - 0.5) * reg.brx * br.size * 1.5;
        const flashY = rc.y + (Math.random() - 0.5) * reg.bry * br.size * 1.5;
        waves.push({ cx: flashX, cy: flashY, radius: 0, maxRadius: 25 + Math.random() * 15, life: 0.6, color: reg.glowColor });
      }

      // === AURORA / NEBULA GLOW ===
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const ax = bcx + Math.sin(time * 0.3 + i * 2) * br.size * 0.15;
        const ay = bcy + Math.cos(time * 0.25 + i * 1.5) * br.size * 0.12;
        const aSize = br.size * (0.25 + i * 0.05);
        const aGrad = ctx.createRadialGradient(ax, ay, 0, ax, ay, aSize);
        const hue = 200 + i * 40 + Math.sin(time * 0.5 + i) * 20;
        aGrad.addColorStop(0, `hsla(${hue}, 100%, 50%, 0.025)`);
        aGrad.addColorStop(0.5, `hsla(${hue}, 80%, 40%, 0.012)`);
        aGrad.addColorStop(1, "transparent");
        ctx.fillStyle = aGrad;
        ctx.beginPath();
        ctx.arc(ax, ay, aSize, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.restore();

      // === MICRO SPARKLES ===
      ctx.save();
      for (let i = 0; i < 30; i++) {
        const sparkPhase = time * 1.5 + i * 1.7;
        const sparkAlpha = Math.max(0, Math.sin(sparkPhase) * 0.6);
        if (sparkAlpha < 0.1) continue;
        const sa = (i / 30) * Math.PI * 2;
        const sr = br.size * (0.1 + (i % 7) * 0.04);
        const sx = bcx + Math.cos(sa + time * 0.1) * sr;
        const sy = bcy + Math.sin(sa + time * 0.1) * sr * 0.85;
        ctx.fillStyle = `hsla(${200 + (i * 13) % 60}, 100%, 75%, ${sparkAlpha * 0.3})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // === CIRCUIT BOARD TRACES around brain ===
      ctx.save();
      for (let t2 = 0; t2 < 16; t2++) {
        const startAngle = (t2 / 16) * Math.PI * 2;
        const traceR = br.size * (0.48 + (t2 % 3) * 0.04);
        const sx = bcx + Math.cos(startAngle) * traceR;
        const sy = bcy + Math.sin(startAngle) * traceR * 0.85;

        // Right-angle circuit traces
        const dirX = Math.cos(startAngle + Math.PI / 2);
        const dirY = Math.sin(startAngle + Math.PI / 2) * 0.85;
        const segLen = 15 + (t2 % 4) * 10;

        ctx.strokeStyle = `hsla(217, 70%, 50%, ${0.04 + Math.sin(time * 1.2 + t2) * 0.02})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        // Horizontal segment
        ctx.lineTo(sx + dirX * segLen, sy);
        // Vertical segment
        ctx.lineTo(sx + dirX * segLen, sy + dirY * segLen * 0.7);
        // Another horizontal
        ctx.lineTo(sx + dirX * segLen * 1.5, sy + dirY * segLen * 0.7);
        ctx.stroke();

        // Node dot at end
        ctx.fillStyle = `hsla(199, 100%, 65%, ${0.15 + Math.sin(time * 3 + t2) * 0.1})`;
        ctx.beginPath();
        ctx.arc(sx + dirX * segLen * 1.5, sy + dirY * segLen * 0.7, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Junction squares
        ctx.fillStyle = `hsla(217, 80%, 55%, 0.08)`;
        ctx.fillRect(sx + dirX * segLen - 1.5, sy - 1.5, 3, 3);
      }
      ctx.restore();

      // === NEURAL NETWORK MESH (deep learning layers around brain) ===
      ctx.save();
      const nnLayers = [
        { r: br.size * 0.52, count: 12 },
        { r: br.size * 0.58, count: 16 },
        { r: br.size * 0.64, count: 12 },
      ];
      const nnNodes: { x: number; y: number; layer: number }[] = [];
      for (let l = 0; l < nnLayers.length; l++) {
        const layer = nnLayers[l];
        for (let n = 0; n < layer.count; n++) {
          const a = (n / layer.count) * Math.PI * 2 + time * 0.03 * (l % 2 === 0 ? 1 : -1);
          const nx = bcx + Math.cos(a) * layer.r;
          const ny = bcy + Math.sin(a) * layer.r * 0.85;
          nnNodes.push({ x: nx, y: ny, layer: l });

          // Node
          const activation = 0.5 + Math.sin(time * 2 + n * 0.8 + l * 1.5) * 0.5;
          ctx.fillStyle = `hsla(${199 + l * 20}, 100%, 65%, ${0.1 + activation * 0.15})`;
          ctx.beginPath();
          ctx.arc(nx, ny, 1.5 + activation, 0, Math.PI * 2);
          ctx.fill();

          // Glow on high activation
          if (activation > 0.7) {
            const grd = ctx.createRadialGradient(nx, ny, 0, nx, ny, 8);
            grd.addColorStop(0, `hsla(${199 + l * 20}, 100%, 65%, ${(activation - 0.7) * 0.3})`);
            grd.addColorStop(1, "transparent");
            ctx.fillStyle = grd;
            ctx.beginPath();
            ctx.arc(nx, ny, 8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      // Connect between layers
      for (let i = 0; i < nnNodes.length; i++) {
        const n1 = nnNodes[i];
        for (let j = i + 1; j < nnNodes.length; j++) {
          const n2 = nnNodes[j];
          if (Math.abs(n1.layer - n2.layer) !== 1) continue;
          const dx = n1.x - n2.x, dy = n1.y - n2.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > br.size * 0.15) continue;
          const signalT = (time * 0.5 + i * 0.1 + j * 0.07) % 1;
          ctx.strokeStyle = `hsla(210, 80%, 55%, ${0.02 + Math.sin(time + i + j) * 0.01})`;
          ctx.lineWidth = 0.3;
          ctx.beginPath();
          ctx.moveTo(n1.x, n1.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.stroke();

          // Signal pulse
          if (Math.sin(signalT * Math.PI) > 0.6) {
            const px = n1.x + (n2.x - n1.x) * signalT;
            const py = n1.y + (n2.y - n1.y) * signalT;
            ctx.fillStyle = `hsla(199, 100%, 70%, ${0.3 * Math.sin(signalT * Math.PI)})`;
            ctx.beginPath();
            ctx.arc(px, py, 1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();

      // === SIGNAL PROPAGATION WAVES (expanding rings from random regions) ===
      ctx.save();
      for (let sw = 0; sw < 4; sw++) {
        const waveTime = (time * 0.3 + sw * 1.7) % 3;
        if (waveTime > 2) continue;
        const ri = sw % BRAIN_REGIONS.length;
        const reg = BRAIN_REGIONS[ri];
        const rc = toCanvas(reg.bx, reg.by, br);
        const waveR = waveTime * br.size * 0.2;
        const waveAlpha = Math.max(0, 0.12 * (1 - waveTime / 2));
        ctx.strokeStyle = reg.glowColor.replace("0.8", `${waveAlpha}`);
        ctx.lineWidth = 0.8;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.arc(rc.x, rc.y, waveR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();

      // === PARTICLE TRAILS (comet-like around outer edge) ===
      ctx.save();
      for (let c = 0; c < 6; c++) {
        const cAngle = time * (0.15 + c * 0.05) + c * (Math.PI * 2 / 6);
        const cR = br.size * (0.5 + Math.sin(time * 0.5 + c) * 0.03);
        const cx2 = bcx + Math.cos(cAngle) * cR;
        const cy2 = bcy + Math.sin(cAngle) * cR * 0.85;

        // Comet head
        ctx.fillStyle = `hsla(${199 + c * 15}, 100%, 70%, 0.35)`;
        ctx.shadowColor = `hsla(${199 + c * 15}, 100%, 60%, 0.4)`;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(cx2, cy2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Trail
        for (let trail = 1; trail <= 10; trail++) {
          const tAngle = cAngle - trail * 0.03;
          const tx = bcx + Math.cos(tAngle) * cR;
          const ty = bcy + Math.sin(tAngle) * cR * 0.85;
          ctx.fillStyle = `hsla(${199 + c * 15}, 100%, 65%, ${0.2 * (1 - trail / 10)})`;
          ctx.beginPath();
          ctx.arc(tx, ty, 1.5 * (1 - trail / 10), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // === MATRIX DATA RAIN (subtle vertical streams around brain) ===
      ctx.save();
      ctx.font = "6px 'JetBrains Mono', monospace";
      for (let col = 0; col < 12; col++) {
        const colX = bcx + (col - 6) * br.size * 0.09;
        const distFromCenter = Math.abs(col - 6) / 6;
        if (distFromCenter < 0.3) continue; // skip center where brain is
        for (let row = 0; row < 6; row++) {
          const charY = ((time * 30 + row * 25 + col * 47) % (br.size * 0.8)) + br.y + br.size * 0.1;
          const charAlpha = 0.06 + Math.sin(time * 3 + col + row) * 0.03;
          ctx.fillStyle = `hsla(199, 100%, 60%, ${charAlpha})`;
          const chars = "01αβγδ∑∆Ω∫";
          ctx.fillText(chars[Math.floor((time * 2 + col * row) % chars.length)], colX, charY);
        }
      }
      ctx.restore();

      // === PULSING CORE ===
      ctx.save();
      const coreAlpha = 0.04 + Math.sin(time * 1.5) * 0.02;
      const coreGrad = ctx.createRadialGradient(bcx, bcy, 0, bcx, bcy, br.size * 0.15);
      coreGrad.addColorStop(0, `hsla(217, 100%, 70%, ${coreAlpha * 2})`);
      coreGrad.addColorStop(0.5, `hsla(199, 100%, 55%, ${coreAlpha})`);
      coreGrad.addColorStop(1, "transparent");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(bcx, bcy, br.size * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // === CORNER DATA READOUTS ===
      ctx.save();
      ctx.font = "300 8px 'JetBrains Mono', monospace";
      ctx.fillStyle = "hsla(217, 60%, 50%, 0.15)";
      ctx.textAlign = "left";
      const status = newHovered >= 0 ? "REGION.ACTIVE" : "SCAN.IDLE";
      ctx.fillText(`SYS: ${status}`, 12, h - 12);
      ctx.textAlign = "right";
      ctx.fillText(`NEURAL.v3.1 // ${Math.floor(time % 100).toString().padStart(2, "0")}:${Math.floor((time * 60) % 60).toString().padStart(2, "0")}`, w - 12, h - 12);
      if (newHovered >= 0) {
        ctx.textAlign = "right";
        ctx.fillStyle = BRAIN_REGIONS[newHovered].glowColor.replace("0.8", "0.2");
        ctx.fillText(`REGION: ${BRAIN_REGIONS[newHovered].name.toUpperCase()}`, w - 12, 20);
      }
      ctx.restore();

      ctx.restore();
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [dims, onRegionHover, getBrainRect, toCanvas]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ touchAction: "none" }}
    />
  );
};

export { BRAIN_REGIONS };
export default InteractiveBrainMap;
