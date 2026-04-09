import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Brain, Activity, Zap, Shield, Sparkles, BarChart3, HeartPulse, Eye } from "lucide-react";
import InteractiveBrainMap, { BRAIN_REGIONS } from "@/components/InteractiveBrainMap";

// Canvas background for scroll sections
const SectionCanvas = ({ hue = 217 }: { hue?: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = window.devicePixelRatio;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: { x: number; y: number; vx: number; vy: number; size: number; phase: number }[] = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * 0.0003,
        vy: (Math.random() - 0.5) * 0.0003,
        size: 0.5 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
      });
    }

    let raf: number;
    const animate = () => {
      const w = canvas.width / dpr, h = canvas.height / dpr;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);
      const time = Date.now() * 0.001;

      for (const p of particles) {
        p.x += p.vx + Math.sin(time * 0.3 + p.phase) * 0.00005;
        p.y += p.vy + Math.cos(time * 0.2 + p.phase) * 0.00005;
        if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 1; if (p.y > 1) p.y = 0;

        const px = p.x * w, py = p.y * h;
        const pulse = 0.5 + Math.sin(time * 2 + p.phase) * 0.3;
        ctx.fillStyle = `hsla(${hue}, 80%, 55%, ${0.1 * pulse})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < Math.min(i + 6, particles.length); j++) {
          const dx = (particles[i].x - particles[j].x) * w;
          const dy = (particles[i].y - particles[j].y) * h;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.strokeStyle = `hsla(${hue}, 70%, 50%, ${(1 - d / 100) * 0.04})`;
            ctx.lineWidth = 0.3;
            ctx.beginPath();
            ctx.moveTo(particles[i].x * w, particles[i].y * h);
            ctx.lineTo(particles[j].x * w, particles[j].y * h);
            ctx.stroke();
          }
        }
      }

      ctx.restore();
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [hue]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};

// Hexagonal grid background
const HexGrid = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = window.devicePixelRatio;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    let raf: number;
    const drawHex = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    const animate = () => {
      const w = canvas.width / dpr, h = canvas.height / dpr;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);
      const time = Date.now() * 0.001;
      const hexR = 40;
      const hexW = hexR * Math.sqrt(3);
      const hexH = hexR * 2;

      for (let row = -1; row < h / (hexH * 0.75) + 1; row++) {
        for (let col = -1; col < w / hexW + 1; col++) {
          const cx = col * hexW + (row % 2 ? hexW / 2 : 0);
          const cy = row * hexH * 0.75;
          const dist = Math.sqrt((cx - w / 2) ** 2 + (cy - h / 2) ** 2);
          const pulse = Math.sin(time * 0.5 + dist * 0.005) * 0.5 + 0.5;
          const opacity = Math.max(0, 0.03 - dist * 0.00003) * pulse;

          if (opacity > 0.001) {
            ctx.strokeStyle = `hsla(217, 80%, 55%, ${opacity})`;
            ctx.lineWidth = 0.5;
            drawHex(cx, cy, hexR);
            ctx.stroke();
          }
        }
      }

      ctx.restore();
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};

// Flowing wave canvas
const WaveCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = window.devicePixelRatio;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    let raf: number;
    const animate = () => {
      const w = canvas.width / dpr, h = canvas.height / dpr;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);
      const time = Date.now() * 0.001;

      for (let wave = 0; wave < 5; wave++) {
        ctx.beginPath();
        const baseY = h * 0.3 + wave * h * 0.12;
        const hue = 217 + wave * 8;
        const opacity = 0.04 - wave * 0.006;

        for (let x = 0; x <= w; x += 2) {
          const y = baseY +
            Math.sin(x * 0.008 + time * 0.5 + wave) * 25 +
            Math.sin(x * 0.015 + time * 0.3 + wave * 2) * 12 +
            Math.cos(x * 0.003 + time * 0.2) * 18;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }

        ctx.strokeStyle = `hsla(${hue}, 80%, 55%, ${opacity})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Fill below
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fillStyle = `hsla(${hue}, 80%, 55%, ${opacity * 0.3})`;
        ctx.fill();
      }

      ctx.restore();
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};

const Index = () => {
  const [hoveredRegion, setHoveredRegion] = useState<typeof BRAIN_REGIONS[0] | null>(null);

  return (
    <main className="relative">
      {/* ─── HERO ─── */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <InteractiveBrainMap onRegionHover={setHoveredRegion} />
        </div>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full bg-primary/[0.03] blur-[200px] pointer-events-none" />
        <motion.div
          className="absolute top-1/3 left-1/3 w-[500px] h-[500px] rounded-full blur-[150px] pointer-events-none"
          animate={{ background: hoveredRegion ? hoveredRegion.color.replace("0.15", "0.08") : "rgba(59,130,246,0.02)" }}
          transition={{ duration: 0.4 }}
        />
        <motion.div
          className="absolute bottom-1/3 right-1/4 w-80 h-80 rounded-full blur-[120px] pointer-events-none"
          animate={{ background: hoveredRegion ? hoveredRegion.color.replace("0.15", "0.05") : "rgba(6,182,212,0.015)" }}
          transition={{ duration: 0.6 }}
        />

        {/* Region info card */}
        <AnimatePresence mode="wait">
          {hoveredRegion && (
            <motion.div
              key={hoveredRegion.name}
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute top-24 right-8 z-10 pointer-events-none"
            >
              <div className="glass-card rounded-xl p-6 w-64 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full rounded-full" style={{ background: hoveredRegion.glowColor }} />
                <motion.div
                  className="absolute inset-0 opacity-20"
                  style={{ background: `radial-gradient(circle at 30% 30%, ${hoveredRegion.color.replace("0.15", "0.3")}, transparent)` }}
                  animate={{ opacity: [0.1, 0.25, 0.1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <div className="pl-3 relative">
                  <p className="text-[10px] font-mono text-muted-foreground/50 tracking-[0.2em] uppercase mb-1">Brain Region</p>
                  <h3 className="text-lg font-heading font-bold mb-3" style={{ color: hoveredRegion.glowColor }}>{hoveredRegion.name}</h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-[9px] font-mono text-muted-foreground/40 tracking-wider uppercase">Function</p>
                      <p className="text-sm text-foreground/80">{hoveredRegion.function}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-mono text-muted-foreground/40 tracking-wider uppercase">Emotion</p>
                      <p className="text-sm font-medium" style={{ color: hoveredRegion.glowColor }}>{hoveredRegion.emotion}</p>
                    </div>
                  </div>
                </div>
                <motion.div className="mt-4 h-1 rounded-full overflow-hidden bg-secondary">
                  <motion.div className="h-full rounded-full" style={{ background: hoveredRegion.glowColor }} initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 1.5 }} />
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom legend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="flex flex-wrap justify-center gap-2 max-w-2xl">
            {BRAIN_REGIONS.map((region) => (
              <motion.div key={region.name} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all duration-300"
                style={{
                  borderColor: hoveredRegion?.name === region.name ? region.glowColor : "hsl(228 12% 12% / 0.5)",
                  background: hoveredRegion?.name === region.name ? region.color : "hsl(228 18% 7% / 0.6)",
                  backdropFilter: "blur(12px)",
                  boxShadow: hoveredRegion?.name === region.name ? `0 0 15px ${region.color}` : "none",
                }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: region.glowColor, boxShadow: hoveredRegion?.name === region.name ? `0 0 8px ${region.glowColor}` : "none" }} />
                <span className="text-[10px] font-mono tracking-wide transition-colors duration-300" style={{ color: hoveredRegion?.name === region.name ? region.glowColor : "hsl(215 15% 48%)" }}>{region.emotion}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.4 }} transition={{ delay: 1 }} className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-mono text-muted-foreground/30 tracking-[0.3em] uppercase z-10">
          Hover over the brain to explore
        </motion.p>

        {/* Corner frames */}
        <div className="absolute top-4 left-4 w-14 h-14 border-l border-t border-primary/8 rounded-tl-lg pointer-events-none" />
        <div className="absolute top-4 right-4 w-14 h-14 border-r border-t border-primary/8 rounded-tr-lg pointer-events-none" />
        <div className="absolute bottom-4 left-4 w-14 h-14 border-l border-b border-primary/8 rounded-bl-lg pointer-events-none" />
        <div className="absolute bottom-4 right-4 w-14 h-14 border-r border-b border-primary/8 rounded-br-lg pointer-events-none" />

        {["NEURAL.SYNC", "ACTIVE.SCAN", "v3.1.0"].map((label, i) => (
          <motion.div key={label} className="absolute text-[8px] font-mono text-primary/12 tracking-widest pointer-events-none hidden md:block"
            style={{ top: `${20 + i * 30}%`, [i % 2 === 0 ? "left" : "right"]: "12px" }}
            animate={{ opacity: [0.05, 0.2, 0.05] }} transition={{ duration: 4, delay: i * 1.5, repeat: Infinity }}>
            {label}
          </motion.div>
        ))}
      </section>

      {/* ─── BRAIN REGIONS ─── */}
      <section className="py-28 relative overflow-hidden">
        <SectionCanvas hue={217} />
        <div className="absolute inset-0 bg-gradient-to-b from-background to-background/95 pointer-events-none" />

        <div className="container relative z-10">
          {/* Asymmetric header — left aligned */}
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="mb-16 max-w-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-[2px] bg-primary" />
              <span className="text-[11px] font-mono text-primary/70 tracking-[0.4em] uppercase">Regions</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-heading font-extrabold text-foreground leading-[1.1]">
              Mapping the<br /><span className="text-primary">architecture</span> of thought
            </h2>
          </motion.div>

          {/* Staggered 2-column layout instead of uniform grid */}
          <div className="grid md:grid-cols-2 gap-x-6 gap-y-4 max-w-4xl">
            {BRAIN_REGIONS.slice(0, 8).map((region, i) => (
              <motion.div
                key={region.name}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="flex items-start gap-4 p-4 rounded-lg border border-border/20 bg-card/30 backdrop-blur-sm group hover:border-border/40 transition-all duration-300"
                style={{ marginLeft: i % 2 === 1 ? "2rem" : "0" }}
              >
                <motion.div className="w-10 h-10 rounded-md flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: region.color, border: `1px solid ${region.glowColor.replace("0.8", "0.2")}` }}
                  whileHover={{ scale: 1.1 }}>
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: region.glowColor, boxShadow: `0 0 10px ${region.glowColor}` }} />
                </motion.div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between mb-1">
                    <h3 className="text-sm font-heading font-semibold text-foreground">{region.name}</h3>
                    <span className="text-[9px] font-mono tracking-wider" style={{ color: region.glowColor }}>{region.emotion}</span>
                  </div>
                  <p className="text-xs text-muted-foreground/60 leading-relaxed">{region.function}</p>
                  {/* Thin accent bar */}
                  <div className="mt-2 h-[1px] w-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: `linear-gradient(90deg, ${region.glowColor.replace("0.8", "0.4")}, transparent)` }} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── STATS MARQUEE ─── */}
      <section className="py-20 relative overflow-hidden border-y border-border/8">
        <HexGrid />
        <div className="absolute inset-0 bg-background/80 pointer-events-none" />
        
        {/* Animated scan line */}
        <motion.div
          className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent pointer-events-none"
          animate={{ top: ["0%", "100%"] }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        />

        <div className="container relative z-10">
          <div className="flex items-center justify-between max-w-3xl mx-auto">
            {[
              { value: "8+", label: "Brain Regions", color: "#3B82F6" },
              { value: "97%", label: "Accuracy", color: "#06B6D4" },
              { value: "24/7", label: "Monitoring", color: "#A855F7" },
              { value: "50K+", label: "Emotions Tracked", color: "#10B981" },
            ].map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                transition={{ delay: i * 0.1, type: "spring" }} className="text-center px-4 relative group">
                {/* Glow ring on hover */}
                <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(circle, ${stat.color}10, transparent 70%)` }} />
                <motion.span
                  className="text-3xl md:text-4xl font-heading font-bold block"
                  style={{ color: stat.color }}
                  animate={{ textShadow: [`0 0 20px ${stat.color}40`, `0 0 40px ${stat.color}60`, `0 0 20px ${stat.color}40`] }}
                  transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
                >
                  {stat.value}
                </motion.span>
                <span className="text-[9px] font-mono text-muted-foreground/40 tracking-[0.2em] uppercase">{stat.label}</span>
                {/* Bottom accent dot */}
                <motion.div className="w-1 h-1 rounded-full mx-auto mt-3" style={{ background: stat.color }}
                  animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CAPABILITIES — editorial layout ─── */}
      <section className="py-28 relative overflow-hidden">
        <SectionCanvas hue={199} />
        <WaveCanvas />
        <div className="absolute inset-0 bg-gradient-to-b from-background/98 to-background/90 pointer-events-none" />

        {/* Floating orbs */}
        {[
          { x: "10%", y: "20%", size: 200, color: "#3B82F6", delay: 0 },
          { x: "80%", y: "60%", size: 150, color: "#06B6D4", delay: 2 },
          { x: "60%", y: "10%", size: 100, color: "#A855F7", delay: 4 },
        ].map((orb, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full pointer-events-none"
            style={{ left: orb.x, top: orb.y, width: orb.size, height: orb.size, background: `radial-gradient(circle, ${orb.color}08, transparent)`, filter: "blur(40px)" }}
            animate={{ y: [-20, 20, -20], x: [-10, 10, -10], scale: [1, 1.2, 1] }}
            transition={{ duration: 8, repeat: Infinity, delay: orb.delay, ease: "easeInOut" }}
          />
        ))}

        <div className="container relative z-10">
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="mb-16 max-w-xl ml-auto text-right">
            <div className="flex items-center justify-end gap-3 mb-4">
              <span className="text-[11px] font-mono text-foreground/40 tracking-[0.4em] uppercase">What we do</span>
              <div className="w-8 h-[2px] bg-accent" />
            </div>
            <h2 className="text-4xl md:text-5xl font-heading font-extrabold text-foreground leading-[1.1]">
              Built for<br /><span className="text-accent text-glow-accent">precision</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-5xl mx-auto">
            {[
              { icon: Brain, title: "Neural Mapping", desc: "Real-time brain region analysis", accent: "#3B82F6", span: "" },
              { icon: HeartPulse, title: "Emotion Tracking", desc: "Monitor emotional patterns", accent: "#06B6D4", span: "md:col-span-2" },
              { icon: Shield, title: "Privacy", desc: "End-to-end encrypted", accent: "#10B981", span: "" },
              { icon: BarChart3, title: "AI Insights", desc: "Data-driven mental health reports", accent: "#FBBF24", span: "" },
              { icon: Activity, title: "Live Monitoring", desc: "Continuous biomarker tracking", accent: "#A855F7", span: "md:col-span-2" },
              { icon: Zap, title: "Instant Alerts", desc: "Proactive notifications", accent: "#EF4444", span: "" },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className={`${f.span} rounded-lg border border-border/15 bg-card/30 backdrop-blur-sm p-5 group hover:bg-card/50 transition-all duration-300 relative overflow-hidden`}
              >
                <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, ${f.accent}33, transparent)` }} />
                {/* Corner glow on hover */}
                <div className="absolute -top-10 -right-10 w-20 h-20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                  style={{ background: `radial-gradient(circle, ${f.accent}20, transparent)` }} />
                {/* Animated border shimmer */}
                <motion.div className="absolute bottom-0 left-0 h-[1px]"
                  style={{ background: `linear-gradient(90deg, transparent, ${f.accent}40, transparent)` }}
                  animate={{ width: ["0%", "100%", "0%"], left: ["0%", "0%", "100%"] }}
                  transition={{ duration: 4, repeat: Infinity, delay: i * 0.5 }} />
                <div className="relative">
                  <motion.div
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 6, repeat: Infinity, delay: i * 0.3 }}
                  >
                    <f.icon className="w-5 h-5 mb-3" style={{ color: f.accent, filter: `drop-shadow(0 0 6px ${f.accent}50)` }} />
                  </motion.div>
                  <h3 className="text-sm font-heading font-semibold text-foreground mb-1">{f.title}</h3>
                  <p className="text-xs text-muted-foreground/50 leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── NEURAL WAVE DIVIDER ─── */}
      <section className="py-4 relative overflow-hidden">
        <div className="h-32 relative">
          <WaveCanvas />
        </div>
      </section>

      {/* ─── HOW IT WORKS — horizontal timeline ─── */}
      <section className="py-28 relative overflow-hidden">
        <HexGrid />
        <div className="absolute inset-0 bg-background/90 pointer-events-none" />
        
        <div className="container relative z-10">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-4">
              <motion.div className="w-6 h-[2px] bg-primary/30"
                animate={{ width: [24, 48, 24] }}
                transition={{ duration: 3, repeat: Infinity }} />
              <span className="text-[11px] font-mono text-muted-foreground/50 tracking-[0.4em] uppercase">Process</span>
              <motion.div className="w-6 h-[2px] bg-primary/30"
                animate={{ width: [24, 48, 24] }}
                transition={{ duration: 3, repeat: Infinity, delay: 1.5 }} />
            </div>
            <h2 className="text-3xl md:text-5xl font-heading font-extrabold text-foreground">
              Three steps to <span className="text-primary text-glow">clarity</span>
            </h2>
          </motion.div>

          <div className="max-w-3xl mx-auto relative">
            {/* Vertical line with pulse */}
            <div className="absolute left-6 md:left-8 top-0 bottom-0 w-px bg-border/20" />
            <motion.div
              className="absolute left-6 md:left-8 w-px bg-primary/40"
              style={{ top: 0 }}
              animate={{ height: ["0%", "100%"] }}
              transition={{ duration: 3, repeat: Infinity }}
            />

            {[
              { num: "01", title: "Connect", desc: "Link your biometric data sources and neural sensors to Sahora's platform.", icon: Activity, color: "#3B82F6" },
              { num: "02", title: "Analyze", desc: "Our AI processes neural patterns in real-time across all 8 brain regions simultaneously.", icon: Brain, color: "#A855F7" },
              { num: "03", title: "Understand", desc: "Receive clear, actionable insights about your mental health — no medical jargon.", icon: Sparkles, color: "#06B6D4" },
            ].map((step, i) => (
              <motion.div key={step.num} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="flex gap-6 mb-12 last:mb-0 relative group">
                <div className="relative z-10 shrink-0">
                  <motion.div className="w-12 h-12 md:w-16 md:h-16 rounded-lg border border-border/20 bg-card/50 flex items-center justify-center relative overflow-hidden"
                    whileHover={{ borderColor: `${step.color}50`, scale: 1.05 }}>
                    {/* Inner glow */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{ background: `radial-gradient(circle, ${step.color}15, transparent)` }} />
                    <step.icon className="w-5 h-5 relative z-10" style={{ color: step.color }} />
                  </motion.div>
                  {/* Pulse ring */}
                  <motion.div className="absolute inset-0 rounded-lg border"
                    style={{ borderColor: step.color }}
                    animate={{ scale: [1, 1.4, 1.4], opacity: [0.3, 0, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }} />
                </div>
                <div className="pt-2 md:pt-4">
                  <span className="text-[10px] font-mono tracking-wider" style={{ color: `${step.color}80` }}>{step.num}</span>
                  <h3 className="text-lg font-heading font-bold text-foreground mt-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground/50 leading-relaxed mt-1 max-w-md">{step.desc}</p>
                  {/* Progress bar */}
                  <motion.div className="mt-3 h-[2px] rounded-full overflow-hidden bg-border/10 w-32"
                    initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
                    <motion.div className="h-full rounded-full" style={{ background: step.color }}
                      initial={{ width: "0%" }}
                      whileInView={{ width: "100%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, delay: i * 0.3 }} />
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-primary/[0.03] to-transparent pointer-events-none" />
        {/* Radiating rings */}
        {[1, 2, 3].map((ring) => (
          <motion.div
            key={ring}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/5 pointer-events-none"
            style={{ width: ring * 250, height: ring * 250 }}
            animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 4, repeat: Infinity, delay: ring * 0.5 }}
          />
        ))}
        <div className="container text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <motion.div
              className="w-16 h-16 mx-auto mb-6 rounded-2xl border border-primary/20 flex items-center justify-center relative"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Brain className="w-7 h-7 text-primary" />
              <div className="absolute inset-0 rounded-2xl" style={{ boxShadow: "0 0 30px hsla(217, 80%, 46%, 0.2)" }} />
            </motion.div>
            <h2 className="text-3xl md:text-5xl font-heading font-extrabold mb-4 text-foreground">
              Start exploring your <span className="text-primary text-glow">mind</span>
            </h2>
            <p className="text-sm text-muted-foreground/40 mb-8 max-w-sm mx-auto font-mono">
              No setup required. Begin in seconds.
            </p>
            <Link to="/implementation"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all duration-200 group box-glow relative overflow-hidden">
              {/* Button shimmer */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
              />
              <span className="relative">Get Started</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 relative" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-border/8 relative">
        <div className="absolute inset-0 bg-gradient-to-t from-primary/[0.01] to-transparent pointer-events-none" />
        <div className="container flex items-center justify-between relative">
          <span className="text-xs font-heading font-medium text-muted-foreground/50">SAHORA</span>
          <div className="flex items-center gap-3">
            <motion.div className="w-1.5 h-1.5 rounded-full bg-primary/40"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }} />
            <p className="text-[9px] text-muted-foreground/30 font-mono tracking-wider">AI-Powered Mental Health Intelligence</p>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default Index;
