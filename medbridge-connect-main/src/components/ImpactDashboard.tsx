import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Cell } from "recharts";
import { Leaf, Award, ArrowUpRight, ArrowLeft, Heart, Coins } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getImpactStats } from "@/lib/seed-data";
import { useMedicine } from "@/lib/medicine-context";
import { Button } from "./ui/button";
import AnimatedCounter from "./AnimatedCounter";

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
}

export default function ImpactDashboard() {
  const navigate = useNavigate();
  const stats = getImpactStats();
  const { transfers } = useMedicine();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Generate simulated historical CO2 and Savings data for the AreaChart
  const historicalData = [
    { month: "Sep", co2: 120, savings: 45000 },
    { month: "Oct", co2: 250, savings: 85000 },
    { month: "Nov", co2: 410, savings: 150000 },
    { month: "Dec", co2: 600, savings: 220000 },
    { month: "Jan", co2: 890, savings: 310000 },
    { month: "Feb", co2: 1250, savings: 480000 },
    { month: "Mar", co2: stats.co2Avoided, savings: stats.valueSaved }, // Use real current stat for end of chart
  ];

  // Build the organizational leaderboards from real local context data
  const donorMap: Record<string, { name: string; units: number }> = {};
  const recipientMap: Record<string, { name: string; units: number }> = {};
  
  transfers.forEach(t => {
    if (t.status === "Delivered") {
      const dId = t.donorOrg.id;
      if (!donorMap[dId]) donorMap[dId] = { name: t.donorOrg.name, units: 0 };
      donorMap[dId].units += t.quantity;

      const rId = t.recipientOrg.id;
      if (!recipientMap[rId]) recipientMap[rId] = { name: t.recipientOrg.name, units: 0 };
      recipientMap[rId].units += t.quantity;
    }
  });

  const topDonors = Object.values(donorMap).sort((a, b) => b.units - a.units).slice(0, 5);
  const topRecipients = Object.values(recipientMap).sort((a, b) => b.units - a.units).slice(0, 5);

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="container py-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <div className="text-center">
            <h1 className="font-display text-xl font-bold text-primary flex items-center justify-center gap-2">
              <Leaf className="h-5 w-5" /> Global Impact
            </h1>
          </div>
          <div className="w-20" /> {/* Spacer */}
        </div>
      </div>

      <div className="container py-10 space-y-12">
        {/* Top-Level Hero Stats */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-6 border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-transparent relative overflow-hidden">
            <Leaf className="absolute -right-4 -bottom-4 h-32 w-32 text-emerald-500/10" />
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <Leaf className="h-5 w-5" />
              <h2 className="font-semibold text-sm uppercase tracking-wider">CO₂ Emissions Avoided</h2>
            </div>
            <div className="text-4xl font-bold font-display flex items-baseline gap-1 relative z-10">
              {isLoaded && <AnimatedCounter end={stats.co2Avoided} duration={2} />}
              <span className="text-xl text-muted-foreground font-medium">kg</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2 relative z-10">By preventing medical waste incineration</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card rounded-2xl p-6 border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-transparent relative overflow-hidden">
            <Coins className="absolute -right-4 -bottom-4 h-32 w-32 text-blue-500/10" />
            <div className="flex items-center gap-2 text-blue-600 mb-2">
              <Coins className="h-5 w-5" />
              <h2 className="font-semibold text-sm uppercase tracking-wider">Economic Value Saved</h2>
            </div>
            <div className="text-4xl font-bold font-display flex items-baseline gap-1 relative z-10">
              <span className="text-xl">₹</span>
              {isLoaded && <AnimatedCounter end={stats.valueSaved} duration={2} />}
            </div>
            <p className="text-xs text-muted-foreground mt-2 relative z-10">In redistributed medicinal assets</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-2xl p-6 border-rose-500/20 bg-gradient-to-br from-rose-500/5 to-transparent relative overflow-hidden">
            <Heart className="absolute -right-4 -bottom-4 h-32 w-32 text-rose-500/10" />
            <div className="flex items-center gap-2 text-rose-500 mb-2">
              <Heart className="h-5 w-5" />
              <h2 className="font-semibold text-sm uppercase tracking-wider">Lives Touched</h2>
            </div>
            <div className="text-4xl font-bold font-display flex items-baseline gap-1 relative z-10">
              {isLoaded && <AnimatedCounter end={stats.medicinesRedistributed} duration={2} />}
              <span className="text-xl text-muted-foreground font-medium">units</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2 relative z-10">Total doses safely redistributed to patients</p>
          </motion.div>
        </section>

        {/* Growth Chart */}
        <motion.section initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className="glass-card rounded-2xl p-6 md:p-8">
          <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold">Cumulative Environmental Impact</h2>
              <p className="text-muted-foreground mt-1">Total CO₂ emissions prevented over time.</p>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-500 bg-emerald-500/10 px-3 py-1.5 rounded-full">
              <ArrowUpRight className="h-4 w-4" />
              +42% this month
            </div>
          </div>
          
          <div className="h-80 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historicalData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} dx={-10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ color: 'hsl(142, 71%, 45%)', fontWeight: 'bold' }}
                  formatter={(value: number) => [`${value} kg`, 'CO₂ Avoided']}
                />
                <Area 
                  type="monotone" 
                  dataKey="co2" 
                  stroke="hsl(142, 71%, 45%)" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorCo2)" 
                  activeDot={{ r: 6, fill: "hsl(142, 71%, 45%)", stroke: "hsl(var(--background))", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        {/* Hero Organizations */}
        <section>
          <div className="mb-6 text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl font-bold flex items-center justify-center gap-2">
              <Award className="h-8 w-8 text-yellow-500" /> Hero Organizations
            </h2>
            <p className="text-muted-foreground mt-2 text-lg">Recognizing the hospitals and clinics leading the charge against medical waste.</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 mt-8">
            {/* Top Donors */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="glass-card rounded-2xl p-6">
              <h3 className="font-semibold text-lg border-b pb-4 mb-4 flex items-center gap-2">
                🏆 Top Donors
              </h3>
              <div className="space-y-4">
                {topDonors.map((org, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${i === 0 ? 'bg-yellow-500/20 text-yellow-600' : i === 1 ? 'bg-slate-300/20 text-slate-500' : i === 2 ? 'bg-amber-600/20 text-amber-600' : 'bg-muted text-muted-foreground'}`}>
                        #{i + 1}
                      </div>
                      <p className="font-medium">{org.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">{org.units.toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Units Donated</p>
                    </div>
                  </div>
                ))}
                {topDonors.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No data available yet.</p>}
              </div>
            </motion.div>

            {/* Top Recipients */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }} className="glass-card rounded-2xl p-6">
              <h3 className="font-semibold text-lg border-b pb-4 mb-4 flex items-center gap-2">
                🌟 Top Recipients
              </h3>
              <div className="space-y-4">
                {topRecipients.map((org, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-sm">
                        #{i + 1}
                      </div>
                      <p className="font-medium">{org.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-blue-500">{org.units.toLocaleString()}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Units Received</p>
                    </div>
                  </div>
                ))}
                {topRecipients.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No data available yet.</p>}
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
}
