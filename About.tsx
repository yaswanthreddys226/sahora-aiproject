import { motion } from "framer-motion";
import { Brain, Github, Linkedin, Mail } from "lucide-react";
import sahoraLogo from "@/assets/sahora-logo.png";

const About = () => {
  return (
    <main className="min-h-screen pt-24 pb-16 neural-grid">
      <div className="container max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-20"
        >
          <span className="text-xs font-mono text-primary/60 tracking-[0.4em] uppercase block mb-4">
            Who We Are
          </span>
          <h1 className="text-4xl md:text-6xl font-heading font-bold mb-6">
            About <span className="text-primary text-glow">Sahora</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
            We're building the future of mental health care through artificial intelligence —
            making it accessible, intelligent, and deeply personal.
          </p>
        </motion.div>

        {/* Mission */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl p-10 mb-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-60 h-60 bg-primary/5 rounded-full blur-[80px] pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-6">
              <img src={sahoraLogo} alt="" className="w-8 h-8 object-contain" />
              <h2 className="text-2xl font-heading font-bold text-foreground">Our Mission</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed text-lg mb-4">
              Mental health affects everyone. Sahora AI bridges the gap between self-awareness and 
              professional care using cutting-edge neural analysis.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Our platform identifies patterns in your emotional data, provides real-time insights, 
              and connects you with resources — all with military-grade encryption protecting every thought you share.
            </p>
          </div>
        </motion.div>

        {/* Team */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {[
            { name: "Yaswanth Reddy", role: "Co-Founder" },
            { name: "Udbhav", role: "Co-Founder" },
          ].map((member, i) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="glass-card rounded-xl p-8 hover:border-primary/25 transition-all duration-300 flex flex-col items-center text-center"
            >
              <div className="w-28 h-28 rounded-full bg-secondary/50 border border-border/30 mb-5 overflow-hidden flex items-center justify-center">
                <span className="text-3xl font-heading font-bold text-muted-foreground/40">
                  {member.name.charAt(0)}
                </span>
              </div>
              <h3 className="text-xl font-heading font-semibold text-foreground mb-1">{member.name}</h3>
              <p className="text-sm text-primary font-mono">{member.role}</p>
            </motion.div>
          ))}
        </div>

        {/* Contact */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl p-10 text-center"
        >
          <h2 className="text-2xl font-heading font-bold text-foreground mb-4">Get In Touch</h2>
          <p className="text-muted-foreground mb-6">Collaborate with us on the future of mental health.</p>
          <div className="flex justify-center gap-3">
            {[Mail, Github, Linkedin].map((Icon, i) => (
              <button
                key={i}
                className="w-11 h-11 rounded-lg border border-border/30 bg-secondary/30 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/30 transition-all duration-300"
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </main>
  );
};

export default About;
