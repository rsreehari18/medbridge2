import { useEffect, useRef } from "react";
import { motion, useAnimationFrame } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/animations";
import AnimatedCounter from "./AnimatedCounter";
import { getImpactStats, completedTransfers } from "@/lib/seed-data";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import {
  Pill, IndianRupee, Building2, Leaf, ArrowRight,
  Brain, ShieldCheck, Clock, Truck, CheckCircle2, HeartPulse,
  UserCheck, Lock, Globe, Award,
} from "lucide-react";
import { Button } from "./ui/button";

const stats = getImpactStats();

const statCards = [
  { icon: Pill, label: "Medicines Redistributed", value: stats.medicinesRedistributed, suffix: " units", color: "text-primary" },
  { icon: IndianRupee, label: "Value Saved", value: stats.valueSaved, prefix: "₹", color: "text-primary" },
  { icon: Building2, label: "Organizations Active", value: stats.organizationsActive, color: "text-primary" },
  { icon: Leaf, label: "CO₂ Avoided", value: stats.co2Avoided, suffix: " kg", decimals: 2, color: "text-primary" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: UserCheck,
    title: "Register & Verify",
    desc: "Your organization submits credentials and a license certificate. Our coordinator reviews and verifies within 24 hours.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    step: "02",
    icon: Brain,
    title: "AI-Powered Matching",
    desc: "Our algorithm scores donor surplus against recipient requests by medicine type, quantity, expiry urgency, and proximity.",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    step: "03",
    icon: Truck,
    title: "Transfer & Track",
    desc: "Confirm the match, dispatch the medicines, and track the transfer end-to-end with a signed digital certificate.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
];

const FEATURES = [
  { icon: Brain, title: "AI Match Scoring", desc: "Every surplus listing is automatically matched to the highest-scoring recipient based on 6+ parameters." },
  { icon: Clock, title: "Expiry-First Priority", desc: "Medicines nearing expiry are surfaced first, ensuring nothing is wasted before it reaches those who need it." },
  { icon: ShieldCheck, title: "Verified Organizations", desc: "Every donor and recipient is manually verified by a coordinator before accessing the platform." },
  { icon: HeartPulse, title: "Real-Time Dashboard", desc: "Track the status of every transfer — from match confirmation to delivery — in real time." },
  { icon: Lock, title: "Secure & Compliant", desc: "All organization data and certificate uploads are handled with security and regulatory compliance in mind." },
  { icon: Globe, title: "National Network", desc: "Connect surplus from tier-1 city hospitals directly to rural clinics and NGOs across India." },
];

const TRUST_BADGES = [
  { icon: ShieldCheck, label: "Coordinator Verified" },
  { icon: Lock, label: "Secure Data Handling" },
  { icon: CheckCircle2, label: "License Validated" },
  { icon: Award, label: "NGO-Friendly" },
  { icon: Globe, label: "Pan-India Network" },
];

function getTopMedicines() {
  const map: Record<string, number> = {};
  completedTransfers.forEach((t) => {
    map[t.medicineName] = (map[t.medicineName] || 0) + t.quantity;
  });
  return Object.entries(map)
    .map(([name, units]) => ({ name: name.split(" ")[0], units }))
    .sort((a, b) => b.units - a.units)
    .slice(0, 5);
}

// Live ticker component
function LiveTicker() {
  const items = completedTransfers.map(
    (t) => `✅ ${t.donorOrg.name.split(" ")[0]} → ${t.recipientOrg.name.split(" ")[0]}: ${t.quantity} units of ${t.medicineName.split(" ")[0]}`
  );
  const doubled = [...items, ...items];
  const ref = useRef<HTMLDivElement>(null);
  const posRef = useRef(0);

  useAnimationFrame((_, delta) => {
    posRef.current -= delta * 0.04;
    if (ref.current) {
      const half = ref.current.scrollWidth / 2;
      if (Math.abs(posRef.current) >= half) posRef.current = 0;
      ref.current.style.transform = `translateX(${posRef.current}px)`;
    }
  });

  return (
    <div className="overflow-hidden border-y border-border py-3 bg-muted/20">
      <div className="flex gap-12 whitespace-nowrap" ref={ref}>
        {doubled.map((item, i) => (
          <span key={i} className="text-sm text-muted-foreground font-mono flex-shrink-0">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const recentTransfers = completedTransfers.slice(-5).reverse();
  const topMedicines = getTopMedicines();

  return (
    <div className="min-h-screen">

      {/* ── Hero ── */}
      <section className="hero-section relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        {/* Decorative blobs */}
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-48 h-48 rounded-full bg-violet-500/5 blur-3xl pointer-events-none" />
        <div className="container relative py-24 md:py-36">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold mb-6"
          >
            <HeartPulse className="h-3.5 w-3.5" /> India's first AI-powered medicine redistribution network
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-4xl md:text-6xl font-bold tracking-tight max-w-3xl"
          >
            Your surplus is someone's{" "}
            <span className="text-primary">lifeline.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-6 text-lg md:text-xl max-w-2xl opacity-80"
          >
            MedBridge connects surplus medicine donors to verified clinics and NGOs
            using AI-powered matching — before those medicines expire.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <Button
              size="lg"
              onClick={() => navigate("/login")}
              className="animate-cta-glow text-lg px-8 py-6"
            >
              Join the Network <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate("/browse")}
              className="text-lg px-8 py-6 border-foreground/30 text-foreground hover:bg-foreground/10"
            >
              Browse Surplus
            </Button>
          </motion.div>

          {/* Mini trust row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-10 flex flex-wrap gap-5"
          >
            {TRUST_BADGES.map((b) => (
              <div key={b.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <b.icon className="h-3.5 w-3.5 text-primary" />
                {b.label}
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Live Ticker ── */}
      <LiveTicker />

      {/* ── Impact Stats ── */}
      <section className="hero-section pb-20 pt-16">
        <div className="container">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {statCards.map((stat, i) => (
              <motion.div
                key={stat.label}
                variants={fadeUp}
                custom={i}
                className="stat-card rounded-xl p-6"
              >
                <stat.icon className={`h-8 w-8 ${stat.color} mb-3`} />
                <div className="text-3xl md:text-4xl font-bold text-hero-foreground">
                  <AnimatedCounter
                    end={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    decimals={stat.decimals}
                  />
                </div>
                <p className="mt-1 text-sm text-hero-foreground/60">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Mission / Problem Statement ── */}
      <section className="py-20 bg-background">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-border bg-gradient-to-br from-muted/60 via-background to-muted/30 p-10 md:p-14 flex flex-col md:flex-row gap-10 items-center"
          >
            <div className="flex-1">
              <span className="text-xs font-bold uppercase tracking-widest text-primary mb-3 block">The Problem</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 leading-tight">
                ₹3,000 Crore of medicine is wasted every{" "}
                <span className="text-primary">year in India.</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Urban hospitals routinely incinerate surplus inventory — while rural clinics just kilometres away face critical shortages of the exact same drugs. MedBridge exists to close this gap with technology.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  { value: "40%", label: "of medicines expire unused in urban hospitals" },
                  { value: "600M+", label: "Indians lack access to essential medicines" },
                  { value: "72hrs", label: "average time to match a surplus listing" },
                  { value: "0 cost", label: "to register as a donor or recipient" },
                ].map((s) => (
                  <div key={s.label} className="glass-card rounded-xl p-4">
                    <p className="text-2xl font-bold text-primary font-display">{s.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-shrink-0 flex flex-col gap-4 items-center">
              <div className="w-40 h-40 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                <HeartPulse className="h-20 w-20 text-primary opacity-60" />
              </div>
              <Button onClick={() => navigate("/login")} className="mt-2 animate-cta-glow">
                Be Part of the Solution →
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-20 hero-section">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-primary mb-2 block">Process</span>
            <h2 className="font-display text-3xl md:text-4xl font-bold">How MedBridge Works</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">Three simple steps from surplus to impact.</p>
          </motion.div>
          <div className="relative">
            {/* Connector line (desktop) */}
            <div className="hidden md:block absolute top-16 left-[16.66%] right-[16.66%] h-0.5 bg-gradient-to-r from-primary/30 via-violet-500/30 to-emerald-500/30" />
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid md:grid-cols-3 gap-8 relative z-10"
            >
              {HOW_IT_WORKS.map((step, i) => (
                <motion.div
                  key={step.step}
                  variants={fadeUp}
                  custom={i}
                  className="glass-card rounded-xl p-7 text-center flex flex-col items-center"
                >
                  <div className={`w-14 h-14 rounded-2xl ${step.bg} flex items-center justify-center mb-5`}>
                    <step.icon className={`h-7 w-7 ${step.color}`} />
                  </div>
                  <span className="text-4xl font-display font-bold text-border mb-2">{step.step}</span>
                  <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Feature Highlights ── */}
      <section className="py-20 bg-background">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-primary mb-2 block">Features</span>
            <h2 className="font-display text-3xl md:text-4xl font-bold">Built for Real-World Impact</h2>
          </motion.div>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                custom={i}
                className="glass-card rounded-xl p-6 flex gap-4 group hover:border-primary/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Recent Transfers + Chart ── */}
      <section className="py-20 hero-section">
        <div className="container grid md:grid-cols-2 gap-10">
          {/* Recent Transfers */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-display text-2xl font-bold mb-6">Recent Transfers</h2>
            <div className="space-y-3">
              {recentTransfers.map((t, i) => (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card rounded-lg p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-sm">{t.medicineName}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.donorOrg.name} → {t.recipientOrg.name}
                    </p>
                  </div>
                  <span className="badge-success text-xs font-medium px-2 py-1 rounded-full">
                    {t.quantity} units
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-display text-2xl font-bold mb-6">Top Medicines Redistributed</h2>
            <div className="glass-card rounded-xl p-6 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topMedicines} layout="vertical" margin={{ left: 10 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
                    formatter={(value: number) => [`${value} units`, "Redistributed"]}
                  />
                  <Bar dataKey="units" radius={[0, 6, 6, 0]} barSize={24}>
                    {topMedicines.map((_, index) => (
                      <Cell key={index} fill={`hsl(186, 96%, ${28 + index * 8}%)`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Trust Badges Strip ── */}
      <section className="py-10 bg-background border-y border-border">
        <div className="container">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-6 md:gap-12"
          >
            {TRUST_BADGES.map((b) => (
              <div
                key={b.label}
                className="flex flex-col items-center gap-2 text-muted-foreground group"
              >
                <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <b.icon className="h-6 w-6 text-primary" />
                </div>
                <span className="text-xs font-medium text-center">{b.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="hero-section py-24">
        <div className="container text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">
              Ready to save lives with your surplus?
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
              Join hundreds of hospitals, clinics, and NGOs already using MedBridge to redistribute life-saving medicines before they expire.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => navigate("/login")}
                className="animate-cta-glow text-lg px-10 py-6"
              >
                Join the Network <ArrowRight className="ml-2" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate("/browse")}
                className="text-lg px-10 py-6 border-foreground/30 text-foreground hover:bg-foreground/10"
              >
                View Surplus Board
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p className="font-display font-semibold text-foreground mb-1">MedBridge</p>
          <p>Team Sniggers — Sree Harikumar R · Sanjay R · Munis N S</p>
          <p className="mt-1">Healthcare / Social Impact Track</p>
        </div>
      </footer>

    </div>
  );
}
