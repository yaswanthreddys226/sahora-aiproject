import { useEffect, useRef } from "react";

interface TrailPoint {
  x: number; y: number; age: number; vx: number; vy: number;
}

interface Spark {
  x: number; y: number; vx: number; vy: number; life: number; hue: number;
}

const CustomCursor = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pos = useRef({ x: -200, y: -200 });
  const prevPos = useRef({ x: -200, y: -200 });
  const trail = useRef<TrailPoint[]>([]);
  const sparks = useRef<Spark[]>([]);
  const clickRef = useRef(false);
  const clickFlash = useRef(0);
  const angleRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = window.innerWidth * window.devicePixelRatio;
      canvas.height = window.innerHeight * window.devicePixelRatio;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
    };
    resize();
    window.addEventListener("resize", resize);

    const handleMove = (e: MouseEvent) => {
      prevPos.current = { ...pos.current };
      pos.current = { x: e.clientX, y: e.clientY };
      // Add trail points with velocity
      const vx = pos.current.x - prevPos.current.x;
      const vy = pos.current.y - prevPos.current.y;
      trail.current.push({ x: e.clientX, y: e.clientY, age: 0, vx: vx * 0.3, vy: vy * 0.3 });
      if (trail.current.length > 40) trail.current.shift();
      // Spawn sparks on fast movement
      const speed = Math.sqrt(vx * vx + vy * vy);
      if (speed > 8) {
        for (let i = 0; i < 2; i++) {
          sparks.current.push({
            x: e.clientX, y: e.clientY,
            vx: (Math.random() - 0.5) * 4 - vx * 0.2,
            vy: (Math.random() - 0.5) * 4 - vy * 0.2,
            life: 1, hue: 199 + Math.random() * 30,
          });
        }
      }
    };
    const handleDown = () => {
      clickRef.current = true;
      clickFlash.current = 1;
      // Burst sparks on click
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const sp = 2 + Math.random() * 4;
        sparks.current.push({
          x: pos.current.x, y: pos.current.y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 1, hue: 190 + Math.random() * 40,
        });
      }
    };
    const handleUp = () => { clickRef.current = false; };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mousedown", handleDown);
    window.addEventListener("mouseup", handleUp);

    let raf: number;
    const animate = () => {
      const dpr = window.devicePixelRatio;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      const mx = pos.current.x, my = pos.current.y;
      const time = Date.now() * 0.001;
      const isClick = clickRef.current;
      angleRef.current += 0.06;

      // Decay click flash
      if (clickFlash.current > 0) clickFlash.current -= 0.04;

      // === CLICK FLASH RING ===
      if (clickFlash.current > 0) {
        const r = (1 - clickFlash.current) * 60;
        ctx.save();
        ctx.strokeStyle = `hsla(199, 100%, 75%, ${clickFlash.current * 0.6})`;
        ctx.lineWidth = 2 * clickFlash.current;
        ctx.shadowColor = "hsla(199, 100%, 70%, 0.8)";
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // === TRAIL — glowing ribbon with dissolving particles ===
      for (const t of trail.current) {
        t.age += 0.05;
        t.x += t.vx * 0.3;
        t.y += t.vy * 0.3;
        t.vx *= 0.95;
        t.vy *= 0.95;
      }
      trail.current = trail.current.filter(t => t.age < 1);

      // Draw trail as connected gradient ribbon
      if (trail.current.length > 2) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < trail.current.length; i++) {
          const t = trail.current[i];
          const prev = trail.current[i - 1];
          const progress = i / trail.current.length;
          const alpha = (1 - t.age) * progress * 0.6;
          const width = (1 - t.age) * progress * 4;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(t.x, t.y);
          ctx.strokeStyle = `hsla(${199 + progress * 20}, 100%, 65%, ${alpha})`;
          ctx.lineWidth = width;
          ctx.stroke();
        }
        // Trail particle dots
        for (let i = 0; i < trail.current.length; i += 3) {
          const t = trail.current[i];
          const alpha = (1 - t.age) * 0.5;
          ctx.fillStyle = `hsla(199, 100%, 70%, ${alpha})`;
          ctx.beginPath();
          ctx.arc(t.x, t.y, (1 - t.age) * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // === SPARKS ===
      for (let i = sparks.current.length - 1; i >= 0; i--) {
        const s = sparks.current[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.08; // gravity
        s.vx *= 0.97;
        s.vy *= 0.97;
        s.life -= 0.025;
        if (s.life <= 0) { sparks.current.splice(i, 1); continue; }
        ctx.save();
        ctx.fillStyle = `hsla(${s.hue}, 100%, 70%, ${s.life * 0.8})`;
        ctx.shadowColor = `hsla(${s.hue}, 100%, 65%, ${s.life * 0.5})`;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.life * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // === LARGE AMBIENT GLOW ===
      const glowR = isClick ? 110 : 90;
      const glowGrad = ctx.createRadialGradient(mx, my, 0, mx, my, glowR);
      glowGrad.addColorStop(0, isClick ? "hsla(199, 100%, 60%, 0.15)" : "hsla(217, 80%, 50%, 0.10)");
      glowGrad.addColorStop(0.5, isClick ? "hsla(199, 100%, 55%, 0.05)" : "hsla(217, 80%, 50%, 0.03)");
      glowGrad.addColorStop(1, "transparent");
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(mx, my, glowR, 0, Math.PI * 2);
      ctx.fill();

      // === OUTER ROTATING SEGMENTED RING ===
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(angleRef.current);
      const outerR = isClick ? 20 : 28;
      for (let i = 0; i < 6; i++) {
        const start = (i * Math.PI * 2) / 6;
        const end = start + (Math.PI * 2) / 6 * 0.55;
        const pulse = 0.3 + Math.sin(time * 3 + i) * 0.15;
        ctx.beginPath();
        ctx.arc(0, 0, outerR, start, end);
        ctx.strokeStyle = `hsla(199, 100%, 72%, ${isClick ? 0.8 : pulse})`;
        ctx.lineWidth = isClick ? 2.5 : 1.5;
        ctx.stroke();
      }
      ctx.restore();

      // === INNER COUNTER-ROTATING RING ===
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(-angleRef.current * 0.7);
      const innerR = isClick ? 13 : 18;
      for (let i = 0; i < 4; i++) {
        const start = (i * Math.PI * 2) / 4;
        const end = start + (Math.PI * 2) / 4 * 0.35;
        ctx.beginPath();
        ctx.arc(0, 0, innerR, start, end);
        ctx.strokeStyle = `hsla(217, 80%, 65%, ${isClick ? 0.6 : 0.25})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      // === TINY THIRD RING — fast spin ===
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(angleRef.current * 2);
      const tinyR = isClick ? 9 : 12;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8;
        const dotX = Math.cos(a) * tinyR;
        const dotY = Math.sin(a) * tinyR;
        ctx.fillStyle = `hsla(199, 100%, 75%, ${0.15 + Math.sin(time * 4 + i) * 0.1})`;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // === CROSSHAIR with animated dash ===
      const cLen = isClick ? 10 : 14;
      const cGap = isClick ? 5 : 7;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(angleRef.current * 0.2);
      ctx.strokeStyle = `hsla(199, 100%, 72%, ${isClick ? 0.7 : 0.35})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * cGap, Math.sin(a) * cGap);
        ctx.lineTo(Math.cos(a) * cLen, Math.sin(a) * cLen);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      // === CORE — bright pulsing center ===
      const pulse = 1 + Math.sin(time * 4) * 0.15;
      const coreR = (isClick ? 4 : 3) * pulse;

      // Core outer glow
      const coreGlow = ctx.createRadialGradient(mx, my, 0, mx, my, coreR * 3);
      coreGlow.addColorStop(0, "hsla(199, 100%, 85%, 0.9)");
      coreGlow.addColorStop(0.3, "hsla(199, 100%, 65%, 0.4)");
      coreGlow.addColorStop(1, "transparent");
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(mx, my, coreR * 3, 0, Math.PI * 2);
      ctx.fill();

      // Core solid center
      ctx.save();
      ctx.shadowColor = "hsla(199, 100%, 80%, 0.9)";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "hsla(199, 100%, 92%, 1)";
      ctx.beginPath();
      ctx.arc(mx, my, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // === ORBITING PARTICLES — 2 layers ===
      for (let layer = 0; layer < 2; layer++) {
        const count = layer === 0 ? 6 : 4;
        const orbitR = layer === 0 ? 34 : 42;
        const speed = layer === 0 ? 1.2 : -0.8;
        for (let i = 0; i < count; i++) {
          const a = time * speed + i * (Math.PI * 2 / count) + layer * 0.5;
          const px = mx + Math.cos(a) * orbitR;
          const py = my + Math.sin(a) * orbitR;
          const alpha = 0.2 + Math.sin(time * 3 + i + layer) * 0.12;
          ctx.fillStyle = `hsla(${199 + layer * 20}, 100%, 68%, ${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, 1.2, 0, Math.PI * 2);
          ctx.fill();
          // Faint line to center
          ctx.strokeStyle = `hsla(217, 80%, 55%, 0.04)`;
          ctx.lineWidth = 0.3;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }
      }

      ctx.restore();
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("mouseup", handleUp);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[9999]"
    />
  );
};

export default CustomCursor;
