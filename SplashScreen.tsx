import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import sahoraLogo from "@/assets/sahora-logo.png";

const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [phase, setPhase] = useState(0);
  const [exiting, setExiting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 600);
    const t2 = setTimeout(() => setPhase(2), 2000);
    const t3 = setTimeout(() => setPhase(3), 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  // Canvas particle background with advanced graphics
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const dpr = window.devicePixelRatio;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = "100%";
    canvas.style.height = "100%";

    const W = window.innerWidth, H = window.innerHeight;

    const particles: { x: number; y: number; vx: number; vy: number; size: number; phase: number; hue: number }[] = [];
    for (let i = 0; i < 180; i++) {
      particles.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6,
        size: 0.3 + Math.random() * 2, phase: Math.random() * Math.PI * 2,
        hue: 217 + Math.random() * 30 - 15,
      });
    }

    // Neural nodes for brain-like network
    const nodes: { x: number; y: number; baseX: number; baseY: number; r: number; phase: number }[] = [];
    for (let i = 0; i < 25; i++) {
      const angle = (i / 25) * Math.PI * 2;
      const radius = 140 + Math.random() * 100;
      const bx = W / 2 + Math.cos(angle) * radius;
      const by = H / 2 + Math.sin(angle) * radius;
      nodes.push({ x: bx, y: by, baseX: bx, baseY: by, r: 1.5 + Math.random() * 2, phase: Math.random() * Math.PI * 2 });
    }

    // Hexagon positions
    const hexagons: { cx: number; cy: number; r: number; phase: number }[] = [];
    const hexR = 50;
    const hexW = hexR * Math.sqrt(3);
    const hexH = hexR * 2;
    for (let row = -1; row < H / (hexH * 0.75) + 1; row++) {
      for (let col = -1; col < W / hexW + 1; col++) {
        hexagons.push({
          cx: col * hexW + (row % 2 ? hexW / 2 : 0),
          cy: row * hexH * 0.75,
          r: hexR, phase: Math.random() * Math.PI * 2,
        });
      }
    }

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

    let raf: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(dpr, dpr);
      const time = Date.now() * 0.001;
      const cx = W / 2, cy = H / 2;

      // ── Hexagonal grid (faint, pulsing from center)
      for (const hex of hexagons) {
        const dist = Math.sqrt((hex.cx - cx) ** 2 + (hex.cy - cy) ** 2);
        const wave = Math.sin(time * 0.4 - dist * 0.005 + hex.phase) * 0.5 + 0.5;
        const opacity = Math.max(0, 0.025 - dist * 0.00004) * wave;
        if (opacity > 0.001) {
          ctx.strokeStyle = `hsla(217, 80%, 55%, ${opacity})`;
          ctx.lineWidth = 0.4;
          drawHex(hex.cx, hex.cy, hex.r);
          ctx.stroke();
        }
      }

      // ── DNA double helix spirals
      for (let strand = 0; strand < 2; strand++) {
        ctx.beginPath();
        for (let t = 0; t < Math.PI * 6; t += 0.05) {
          const x = cx + Math.cos(t + time * 0.3 + strand * Math.PI) * (80 + t * 12);
          const y = cy - 200 + t * 70;
          if (y < 0 || y > H) continue;
          const opacity = 0.06 * (1 - Math.abs(y - cy) / (H * 0.5));
          ctx.strokeStyle = `hsla(${strand === 0 ? 217 : 199}, 80%, 55%, ${Math.max(0, opacity)})`;
          ctx.lineWidth = 0.8;
          t === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Cross-links
      for (let t = 0; t < Math.PI * 6; t += 0.5) {
        const x1 = cx + Math.cos(t + time * 0.3) * (80 + t * 12);
        const x2 = cx + Math.cos(t + time * 0.3 + Math.PI) * (80 + t * 12);
        const y = cy - 200 + t * 70;
        if (y < 0 || y > H) continue;
        ctx.strokeStyle = `hsla(210, 70%, 55%, 0.03)`;
        ctx.lineWidth = 0.3;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
      }

      // ── Rotating energy rings (enhanced)
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(time * (0.15 + i * 0.05) * (i % 2 === 0 ? 1 : -1) + i * 0.8);
        const ringOpacity = 0.04 + Math.sin(time * 0.7 + i * 1.2) * 0.02;
        ctx.strokeStyle = `hsla(${217 + i * 5}, 80%, 50%, ${ringOpacity})`;
        ctx.lineWidth = 0.6;
        ctx.setLineDash([2 + i, 6 + i * 2]);
        ctx.beginPath();
        ctx.ellipse(0, 0, 100 + i * 55, 65 + i * 40, i * 0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Orbital dots on each ring
        for (let d = 0; d < 3; d++) {
          const dotAngle = time * (0.3 + i * 0.1) + d * (Math.PI * 2 / 3);
          const dotX = Math.cos(dotAngle) * (100 + i * 55);
          const dotY = Math.sin(dotAngle) * (65 + i * 40);
          ctx.fillStyle = `hsla(199, 100%, 60%, ${0.3 + Math.sin(time * 2 + d) * 0.2})`;
          ctx.beginPath();
          ctx.arc(dotX, dotY, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // ── Neural network nodes & connections
      for (const node of nodes) {
        node.x = node.baseX + Math.sin(time * 0.5 + node.phase) * 15;
        node.y = node.baseY + Math.cos(time * 0.4 + node.phase) * 12;

        // Node glow
        const nodeGrad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, 8);
        nodeGrad.addColorStop(0, `hsla(199, 100%, 60%, 0.25)`);
        nodeGrad.addColorStop(1, `transparent`);
        ctx.fillStyle = nodeGrad;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `hsla(217, 80%, 60%, 0.5)`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Connect nearby nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 180) {
            const pulse = 0.5 + Math.sin(time * 2 + i + j) * 0.3;
            ctx.strokeStyle = `hsla(210, 80%, 55%, ${(1 - d / 180) * 0.12 * pulse})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();

            // Traveling data pulse along connection
            const travelPos = (time * 0.5 + i * 0.1) % 1;
            const px = nodes[i].x + (nodes[j].x - nodes[i].x) * travelPos;
            const py = nodes[i].y + (nodes[j].y - nodes[i].y) * travelPos;
            if (d < 120) {
              ctx.fillStyle = `hsla(199, 100%, 65%, ${0.4 * (1 - d / 120)})`;
              ctx.beginPath();
              ctx.arc(px, py, 1, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // ── Particles & connections
      for (const p of particles) {
        p.x += p.vx + Math.sin(time * 0.3 + p.phase) * 0.12;
        p.y += p.vy + Math.cos(time * 0.2 + p.phase) * 0.12;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

        const dist = Math.sqrt((p.x - cx) ** 2 + (p.y - cy) ** 2);
        const brightness = Math.max(0, 1 - dist / 500);
        const pulse = 0.7 + Math.sin(time * 2 + p.phase) * 0.3;

        ctx.fillStyle = `hsla(${p.hue}, 80%, 60%, ${(0.12 + brightness * 0.35) * pulse})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < Math.min(i + 6, particles.length); j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 80) {
            ctx.strokeStyle = `hsla(217, 80%, 55%, ${(1 - d / 80) * 0.06})`;
            ctx.lineWidth = 0.3;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // ── Central energy core (multi-layer)
      for (let layer = 0; layer < 3; layer++) {
        const r = 150 + layer * 60;
        const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        const hue = 217 + layer * 10;
        coreGrad.addColorStop(0, `hsla(${hue}, 80%, 50%, ${0.08 - layer * 0.02 + Math.sin(time + layer) * 0.02})`);
        coreGrad.addColorStop(0.5, `hsla(${hue}, 80%, 45%, ${0.02 + Math.sin(time * 1.5 + layer) * 0.01})`);
        coreGrad.addColorStop(1, "transparent");
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // ── Multiple scanning beams
      for (let b = 0; b < 3; b++) {
        const beamAngle = time * (0.6 + b * 0.2) + b * (Math.PI * 2 / 3);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(beamAngle);
        const beamGrad = ctx.createLinearGradient(0, 0, 350, 0);
        beamGrad.addColorStop(0, `hsla(${199 + b * 15}, 100%, 60%, 0.06)`);
        beamGrad.addColorStop(1, "transparent");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(350, -5);
        ctx.lineTo(350, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // ── DEEP NEURAL NETWORK LAYERS
      // Draw layered neural network spanning the screen
      const layers = [
        { x: W * 0.08, neurons: 6 },
        { x: W * 0.22, neurons: 10 },
        { x: W * 0.38, neurons: 14 },
        { x: W * 0.5, neurons: 16 },
        { x: W * 0.62, neurons: 14 },
        { x: W * 0.78, neurons: 10 },
        { x: W * 0.92, neurons: 6 },
      ];

      const getNeuronY = (layerIdx: number, neuronIdx: number, total: number) => {
        const spacing = Math.min(H * 0.7 / total, 45);
        const startY = cy - (total - 1) * spacing / 2;
        return startY + neuronIdx * spacing;
      };

      // Draw connections between layers (synapses)
      for (let l = 0; l < layers.length - 1; l++) {
        const layer = layers[l];
        const nextLayer = layers[l + 1];
        for (let i = 0; i < layer.neurons; i++) {
          const y1 = getNeuronY(l, i, layer.neurons);
          for (let j = 0; j < nextLayer.neurons; j++) {
            const y2 = getNeuronY(l + 1, j, nextLayer.neurons);
            // Signal pulse traveling along connection
            const signalPhase = (time * 0.8 + l * 0.3 + i * 0.17 + j * 0.13) % 1;
            const signalStrength = Math.sin(signalPhase * Math.PI) * 0.5;
            const baseOpacity = 0.015 + signalStrength * 0.04;
            
            ctx.strokeStyle = `hsla(210, 80%, 55%, ${baseOpacity})`;
            ctx.lineWidth = 0.3;
            ctx.beginPath();
            ctx.moveTo(layer.x, y1);
            // Slight curve
            const midX = (layer.x + nextLayer.x) / 2;
            const midY = (y1 + y2) / 2 + Math.sin(time + i + j) * 5;
            ctx.quadraticCurveTo(midX, midY, nextLayer.x, y2);
            ctx.stroke();

            // Traveling signal dot
            if (signalStrength > 0.2) {
              const t2 = signalPhase;
              const px = layer.x * (1 - t2) * (1 - t2) + 2 * midX * t2 * (1 - t2) + nextLayer.x * t2 * t2;
              const py = y1 * (1 - t2) * (1 - t2) + 2 * midY * t2 * (1 - t2) + y2 * t2 * t2;
              ctx.fillStyle = `hsla(199, 100%, 70%, ${signalStrength * 0.7})`;
              ctx.beginPath();
              ctx.arc(px, py, 1.2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Draw neurons (nodes) with activation glow
      for (let l = 0; l < layers.length; l++) {
        const layer = layers[l];
        for (let i = 0; i < layer.neurons; i++) {
          const ny = getNeuronY(l, i, layer.neurons);
          const activation = 0.5 + Math.sin(time * 1.5 + l * 0.7 + i * 0.9) * 0.5;
          
          // Outer glow
          const glowR = 12 + activation * 8;
          const nGrad = ctx.createRadialGradient(layer.x, ny, 0, layer.x, ny, glowR);
          nGrad.addColorStop(0, `hsla(199, 100%, 65%, ${0.15 * activation})`);
          nGrad.addColorStop(0.5, `hsla(217, 80%, 55%, ${0.05 * activation})`);
          nGrad.addColorStop(1, "transparent");
          ctx.fillStyle = nGrad;
          ctx.beginPath();
          ctx.arc(layer.x, ny, glowR, 0, Math.PI * 2);
          ctx.fill();

          // Core neuron
          ctx.fillStyle = `hsla(199, 100%, 65%, ${0.3 + activation * 0.5})`;
          ctx.beginPath();
          ctx.arc(layer.x, ny, 2 + activation * 1.5, 0, Math.PI * 2);
          ctx.fill();

          // Activation ring
          if (activation > 0.7) {
            ctx.strokeStyle = `hsla(199, 100%, 70%, ${(activation - 0.7) * 0.8})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.arc(layer.x, ny, 6 + Math.sin(time * 3 + i) * 2, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // ── Floating neural pathway traces (organic curves)
      for (let p = 0; p < 8; p++) {
        ctx.beginPath();
        const startAngle = (p / 8) * Math.PI * 2 + time * 0.05;
        const pathR = 100 + p * 35;
        for (let t2 = 0; t2 < Math.PI * 2; t2 += 0.03) {
          const wobble = Math.sin(t2 * 3 + time + p) * 15 + Math.sin(t2 * 7 + time * 1.3) * 5;
          const fx = cx + Math.cos(t2 + startAngle) * (pathR + wobble);
          const fy = cy + Math.sin(t2 + startAngle) * (pathR * 0.6 + wobble * 0.7);
          t2 === 0 ? ctx.moveTo(fx, fy) : ctx.lineTo(fx, fy);
        }
        ctx.closePath();
        ctx.strokeStyle = `hsla(217, 80%, 55%, ${0.02 + Math.sin(time * 0.5 + p) * 0.01})`;
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }

      // ── Synapse bursts — random firing events
      for (let burst = 0; burst < 6; burst++) {
        const firing = Math.sin(time * (1.8 + burst * 0.5) + burst * 11) > 0.88;
        if (!firing) continue;
        const bLayer = Math.floor((Math.sin(time * 3 + burst * 7) * 0.5 + 0.5) * layers.length);
        const layer = layers[bLayer % layers.length];
        const bNeuron = Math.floor((Math.cos(time * 4 + burst * 5) * 0.5 + 0.5) * layer.neurons);
        const by2 = getNeuronY(bLayer, bNeuron % layer.neurons, layer.neurons);

        // Burst ring expanding
        const burstAge = (time * 2 + burst) % 1;
        const burstR = burstAge * 35;
        ctx.strokeStyle = `hsla(199, 100%, 70%, ${0.4 * (1 - burstAge)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(layer.x, by2, burstR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // ── Data flow streams (vertical flowing particles)
      for (let stream = 0; stream < 15; stream++) {
        const sx2 = W * 0.05 + (stream / 15) * W * 0.9;
        const streamSpeed = 0.3 + stream * 0.05;
        for (let dot = 0; dot < 8; dot++) {
          const dotY = ((time * streamSpeed * 60 + dot * H / 8 + stream * 37) % H);
          const dotOpacity = 0.06 + Math.sin(time * 2 + dot + stream) * 0.03;
          ctx.fillStyle = `hsla(210, 80%, 60%, ${dotOpacity})`;
          ctx.beginPath();
          ctx.arc(sx2, dotY, 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleDismiss = useCallback(() => {
    if (exiting) return;
    setExiting(true);
    setPhase(4); // trigger exit phase
    setTimeout(onComplete, 1800); // longer for dramatic exit
  }, [exiting, onComplete]);

  useEffect(() => {
    const handleKey = () => handleDismiss();
    const handleClick = () => handleDismiss();
    window.addEventListener("keydown", handleKey);
    window.addEventListener("click", handleClick);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("click", handleClick);
    };
  }, [handleDismiss]);

  return (
    <AnimatePresence>
      {!exiting ? (
        <motion.div
          key="splash"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background overflow-hidden"
        >
          <canvas ref={canvasRef} className="absolute inset-0" />

          {/* Multiple pulse rings */}
          {[1, 2, 3, 4, 5, 6, 7, 8].map((ring) => (
            <motion.div
              key={ring}
              className="absolute rounded-full"
              style={{
                width: ring * 100,
                height: ring * 100,
                border: `1px solid hsla(${217 + ring * 3}, 80%, 50%, ${0.08 - ring * 0.008})`,
              }}
              animate={{ scale: [0.6, 1.4, 0.6], opacity: [0.2, 0, 0.2], rotate: [0, ring % 2 === 0 ? 30 : -30, 0] }}
              transition={{ duration: 5 + ring * 0.4, repeat: Infinity, delay: ring * 0.25, ease: "easeInOut" }}
            />
          ))}

          {/* Horizontal scanning lines */}
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={`scan${i}`}
              className="absolute left-0 right-0 h-px"
              style={{ background: `linear-gradient(90deg, transparent, hsla(${199 + i * 12}, 100%, 60%, 0.12), transparent)` }}
              animate={{ top: ["-5%", "105%"] }}
              transition={{ duration: 3.5 + i * 0.8, repeat: Infinity, ease: "linear", delay: i * 1.2 }}
            />
          ))}

          {/* Vertical scanning lines */}
          {[0, 1].map((i) => (
            <motion.div
              key={`vscan${i}`}
              className="absolute top-0 bottom-0 w-px"
              style={{ background: `linear-gradient(180deg, transparent, hsla(217, 80%, 60%, 0.08), transparent)` }}
              animate={{ left: ["-5%", "105%"] }}
              transition={{ duration: 5 + i * 2, repeat: Infinity, ease: "linear", delay: i * 3 }}
            />
          ))}

          {/* Glowing diamond shapes orbiting */}
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={`diamond${i}`}
              className="absolute w-3 h-3 rotate-45 pointer-events-none"
              style={{
                background: `hsla(${217 + i * 20}, 80%, 55%, 0.3)`,
                boxShadow: `0 0 15px hsla(${217 + i * 20}, 80%, 55%, 0.4)`,
              }}
              animate={{
                rotate: [45, 405],
                x: [Math.cos(i * Math.PI / 2) * 200, Math.cos(i * Math.PI / 2 + Math.PI) * 200],
                y: [Math.sin(i * Math.PI / 2) * 200, Math.sin(i * Math.PI / 2 + Math.PI) * 200],
              }}
              transition={{ duration: 8, repeat: Infinity, delay: i * 2, ease: "linear" }}
            />
          ))}

          {/* Logo */}
          <motion.div
            initial={{ scale: 0, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative mb-8 z-10"
          >
            {/* Rotating outer frame */}
            <motion.div
              className="absolute -inset-4 rounded-3xl border border-primary/10"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            />
            <motion.div
              className="absolute -inset-8 rounded-3xl border border-primary/5"
              animate={{ rotate: [360, 0] }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            />

            <motion.div
              animate={{
                boxShadow: [
                  "0 0 20px hsl(217 80% 46% / 0.1), 0 0 60px hsl(217 80% 46% / 0.05), 0 0 120px hsl(199 100% 52% / 0.03)",
                  "0 0 50px hsl(217 80% 46% / 0.5), 0 0 120px hsl(217 80% 46% / 0.2), 0 0 200px hsl(199 100% 52% / 0.1)",
                  "0 0 20px hsl(217 80% 46% / 0.1), 0 0 60px hsl(217 80% 46% / 0.05), 0 0 120px hsl(199 100% 52% / 0.03)",
                ],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-28 h-28 md:w-36 md:h-36 rounded-2xl overflow-hidden bg-background flex items-center justify-center border border-primary/15 relative"
            >
              <motion.img
                src={sahoraLogo}
                alt="Sahora"
                className="w-24 h-24 md:w-32 md:h-32 object-contain relative z-10"
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
              {/* Inner shimmer */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent"
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
              />
            </motion.div>
          </motion.div>

          {/* SAHORA text */}
          <div className="relative z-10 overflow-hidden">
            <motion.div className="flex items-center gap-1 md:gap-2">
              {"SAHORA".split("").map((letter, i) => (
                <motion.span
                  key={i}
                  initial={{ y: 80, opacity: 0, rotateX: -90 }}
                  animate={phase >= 1 ? { y: 0, opacity: 1, rotateX: 0 } : {}}
                  transition={{ duration: 0.7, delay: 0.08 * i, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-block text-5xl md:text-8xl lg:text-9xl font-heading font-bold text-primary text-glow"
                >
                  {letter}
                </motion.span>
              ))}
            </motion.div>
          </div>

          {/* Subtitle with typing effect feel */}
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={phase >= 2 ? { opacity: 1, width: "auto" } : {}}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative z-10 overflow-hidden mt-6"
          >
            <div className="flex items-center gap-3">
              <motion.div className="h-px w-16 bg-gradient-to-r from-transparent to-primary/40"
                animate={{ scaleX: [0, 1, 0.8, 1] }}
                transition={{ duration: 2, delay: 0.2, repeat: Infinity }} />
              <span className="text-xs md:text-sm font-mono text-primary/60 tracking-[0.5em] uppercase whitespace-nowrap">
                AI Mental Health Intelligence
              </span>
              <motion.div className="h-px w-16 bg-gradient-to-l from-transparent to-primary/40"
                animate={{ scaleX: [0, 1, 0.8, 1] }}
                transition={{ duration: 2, delay: 0.2, repeat: Infinity }} />
            </div>
          </motion.div>

          {/* Animated status indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={phase >= 2 ? { opacity: 1 } : {}}
            transition={{ duration: 1, delay: 0.5 }}
            className="relative z-10 mt-8 flex items-center gap-6"
          >
            {["Neural", "Cognitive", "Emotional"].map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: `hsla(${199 + i * 20}, 100%, 60%, 0.8)` }}
                  animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                />
                <span className="text-[9px] font-mono text-muted-foreground/30 tracking-wider uppercase">{label}</span>
              </div>
            ))}
          </motion.div>

          {/* Press any key */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={phase >= 3 ? { opacity: [0, 0.6, 0] } : {}}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-16 z-10 flex flex-col items-center gap-3"
          >
            <motion.div className="w-6 h-10 rounded-full border-2 border-primary/20 flex justify-center pt-2">
              <motion.div className="w-1.5 h-2.5 rounded-full bg-primary/50" animate={{ y: [0, 10, 0] }} transition={{ duration: 1.5, repeat: Infinity }} />
            </motion.div>
            <span className="text-[10px] font-mono text-muted-foreground/40 tracking-[0.3em] uppercase">
              Press any key to enter
            </span>
          </motion.div>

          {/* Corner frames with animated accents */}
          {[
            { pos: "top-6 left-6", border: "border-l-2 border-t-2", round: "rounded-tl-lg" },
            { pos: "top-6 right-6", border: "border-r-2 border-t-2", round: "rounded-tr-lg" },
            { pos: "bottom-6 left-6", border: "border-l-2 border-b-2", round: "rounded-bl-lg" },
            { pos: "bottom-6 right-6", border: "border-r-2 border-b-2", round: "rounded-br-lg" },
          ].map((corner, i) => (
            <motion.div
              key={i}
              className={`absolute ${corner.pos} w-20 h-20 ${corner.border} border-primary/10 ${corner.round}`}
              animate={{ borderColor: ["hsla(217,80%,46%,0.1)", "hsla(199,100%,52%,0.2)", "hsla(217,80%,46%,0.1)"] }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
            />
          ))}

          {/* Data labels */}
          {["NEURAL.SYNC", "EEG.ACTIVE", "fMRI.SCAN", "NLP.READY", "CBT.ENGAGED", "CORTEX.MAP", "SYNAPSE.LINK"].map((label, i) => (
            <motion.div
              key={label}
              className="absolute text-[8px] font-mono text-primary/15 tracking-widest"
              style={{
                top: `${10 + i * 12}%`,
                left: i % 2 === 0 ? "3%" : undefined,
                right: i % 2 === 1 ? "3%" : undefined,
              }}
              animate={{ opacity: [0, 0.35, 0], y: [0, -8, 0] }}
              transition={{ duration: 3 + i * 0.4, delay: i * 0.5, repeat: Infinity }}
            >
              {label}
            </motion.div>
          ))}

          {/* Floating particles (CSS) for extra depth */}
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={`fp${i}`}
              className="absolute w-px h-px rounded-full pointer-events-none"
              style={{
                left: `${10 + Math.random() * 80}%`,
                top: `${10 + Math.random() * 80}%`,
                background: `hsla(${217 + i * 5}, 80%, 60%, 0.6)`,
                boxShadow: `0 0 4px hsla(${217 + i * 5}, 80%, 60%, 0.4)`,
              }}
              animate={{
                y: [0, -30, 0],
                x: [0, (i % 2 === 0 ? 15 : -15), 0],
                opacity: [0, 0.8, 0],
                scale: [0, 2, 0],
              }}
              transition={{ duration: 3 + i * 0.3, repeat: Infinity, delay: i * 0.4 }}
            />
          ))}
        </motion.div>
      ) : (
        <motion.div
          key="exit"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
          style={{ background: "hsl(228 20% 4%)" }}
        >
          {/* Shockwave ring expanding outward */}
          <motion.div
            className="absolute rounded-full border-2 border-primary/60"
            initial={{ width: 0, height: 0, opacity: 1 }}
            animate={{ width: 3000, height: 3000, opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ boxShadow: "0 0 80px hsla(217, 80%, 46%, 0.5), inset 0 0 80px hsla(199, 100%, 52%, 0.3)" }}
          />
          {/* Second shockwave */}
          <motion.div
            className="absolute rounded-full border border-accent/40"
            initial={{ width: 0, height: 0, opacity: 0.8 }}
            animate={{ width: 2500, height: 2500, opacity: 0 }}
            transition={{ duration: 1.3, ease: "easeOut", delay: 0.15 }}
          />
          {/* Center flash */}
          <motion.div
            className="absolute rounded-full"
            initial={{ width: 20, height: 20, opacity: 1 }}
            animate={{ width: 4000, height: 4000, opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            style={{ background: "radial-gradient(circle, hsla(199, 100%, 80%, 0.4), hsla(217, 80%, 50%, 0.1), transparent 70%)" }}
          />
          {/* Logo shrinking away */}
          <motion.img
            src={sahoraLogo}
            alt=""
            className="w-20 h-20 object-contain absolute"
            initial={{ scale: 1, opacity: 1 }}
            animate={{ scale: 0, opacity: 0, rotate: 180 }}
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          />
          {/* Screen wipe with glow */}
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.3, 1] }}
            transition={{ duration: 1.5, times: [0, 0.3, 1], ease: "easeInOut" }}
            style={{ background: "hsl(228 20% 4%)" }}
          />
          {/* Lightning burst lines */}
          {Array.from({ length: 16 }).map((_, i) => {
            const angle = (i / 16) * Math.PI * 2;
            return (
              <motion.div
                key={`burst${i}`}
                className="absolute"
                style={{
                  width: 2,
                  height: 100,
                  background: `linear-gradient(180deg, hsla(199, 100%, 70%, 0.6), transparent)`,
                  transformOrigin: "center top",
                  rotate: `${(angle * 180) / Math.PI}deg`,
                }}
                initial={{ scaleY: 0, opacity: 1 }}
                animate={{ scaleY: [0, 3, 0], opacity: [1, 0.5, 0] }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.05 }}
              />
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
