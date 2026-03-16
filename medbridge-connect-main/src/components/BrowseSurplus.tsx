import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/animations";
import { useMedicine } from "@/lib/medicine-context";
import { donors, recipients } from "@/lib/seed-data";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, CartesianGrid, Legend,
} from "recharts";
import {
  Trophy, Medal, Package, ArrowLeft, Building2, Pill,
} from "lucide-react";
import { Button } from "./ui/button";

// --- Data helpers ---

// Build organization leaderboard by counting how many transfers each org has participated in
function buildLeaderboard(transfers: ReturnType<typeof useMedicine>["transfers"]) {
  const donorMap: Record<string, { name: string; type: "donor" | "recipient"; units: number; transfers: number }> = {};

  transfers.forEach((t) => {
    const did = t.donorOrg.id;
    const rid = t.recipientOrg.id;
    if (!donorMap[did]) donorMap[did] = { name: t.donorOrg.name, type: "donor", units: 0, transfers: 0 };
    donorMap[did].units += t.quantity;
    donorMap[did].transfers++;

    if (!donorMap[rid]) donorMap[rid] = { name: t.recipientOrg.name, type: "recipient", units: 0, transfers: 0 };
    donorMap[rid].units += t.quantity;
    donorMap[rid].transfers++;
  });

  return Object.entries(donorMap)
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => b.units - a.units);
}

// Simulate monthly demand data for top medicines (mock: based on completed transfer quantities spread across months)
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MEDICINE_COLORS = [
  "hsl(186,96%,35%)", "hsl(210,85%,55%)", "hsl(45,95%,55%)", "hsl(140,60%,50%)", "hsl(300,60%,55%)"
];

function buildMonthlyDemand(transfers: ReturnType<typeof useMedicine>["transfers"]) {
  // Collect top 4 medicines from transfers
  const medMap: Record<string, number> = {};
  transfers.forEach((t) => {
    medMap[t.medicineName] = (medMap[t.medicineName] || 0) + t.quantity;
  });
  const topMeds = Object.entries(medMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name]) => name.split(" ")[0]); // shortened name

  // Generate plausible seasonal demand curves per medicine
  const seeds: Record<string, number[]> = {
    [topMeds[0]]: [80, 95, 110, 140, 130, 120, 100, 90, 115, 130, 145, 160],
    [topMeds[1]]: [60, 70, 65, 55, 50, 45, 40, 55, 70, 80, 75, 65],
    [topMeds[2]]: [30, 40, 60, 75, 90, 100, 90, 80, 70, 55, 40, 30],
    [topMeds[3]]: [50, 55, 45, 60, 75, 80, 85, 90, 80, 65, 55, 50],
  };

  return MONTHS.map((month, i) => {
    const row: Record<string, string | number> = { month };
    topMeds.forEach((med) => {
      row[med] = seeds[med]?.[i] ?? 50;
    });
    return row;
  });
}

// Badge for rank
function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-400" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-slate-300" />;
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
  return <span className="text-muted-foreground font-mono text-sm w-5 text-center">#{rank}</span>;
}

export default function BrowseSurplus() {
  const navigate = useNavigate();
  const { listings, transfers } = useMedicine();

  const allOrgs = [...donors, ...recipients];
  const availableListings = listings.filter((l) => l.status === "available");
  const leaderboard = buildLeaderboard(transfers);

  // Merge seed orgs that may not be in the leaderboard yet (0 transfers)
  const leaderboardIds = new Set(leaderboard.map((o) => o.id));
  allOrgs.forEach((o) => {
    if (!leaderboardIds.has(o.id)) {
      leaderboard.push({ id: o.id, name: o.name, type: o.type, units: 0, transfers: 0 });
    }
  });

  const topMedNames = (() => {
    const medMap: Record<string, number> = {};
    transfers.forEach((t) => { medMap[t.medicineName] = (medMap[t.medicineName] || 0) + t.quantity; });
    return Object.entries(medMap).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([name]) => name.split(" ")[0]);
  })();

  const monthlyDemand = buildMonthlyDemand(transfers);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="container py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <div>
            <h1 className="font-display text-xl font-bold">Browse Surplus</h1>
            <p className="text-xs text-muted-foreground">Public Medicine Exchange Board</p>
          </div>
          <div className="ml-auto flex gap-3">
            <Button size="sm" onClick={() => navigate("/login")}>Join Network</Button>
          </div>
        </div>
      </div>

      <div className="container py-10 space-y-14">

        {/* ── Section 1: Organization Leaderboard ── */}
        <section>
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              Participating Organizations
            </h2>
            <p className="text-muted-foreground text-sm mt-1">Ranked by medicine units contributed or received through MedBridge.</p>
          </div>
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid md:grid-cols-2 gap-4">
            {leaderboard.map((org, i) => (
              <motion.div
                key={org.id}
                variants={fadeUp}
                custom={i}
                className={`glass-card rounded-xl p-5 flex items-center gap-4 ${i < 3 ? "border border-primary/30" : ""}`}
              >
                <div className="flex-shrink-0 w-8 flex items-center justify-center">
                  <RankBadge rank={i + 1} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{org.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{org.type} · {org.transfers} transfers</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-primary text-lg">{org.units.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">units</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                  org.type === "donor"
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                    : "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                }`}>
                  {org.type === "donor" ? "Donor" : "Recipient"}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ── Section 2: Available Medicines ── */}
        <section>
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Pill className="h-6 w-6 text-primary" />
              Available Medicine Stock
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              {availableListings.length} listing{availableListings.length !== 1 ? "s" : ""} currently available for redistribution.
            </p>
          </div>

          {availableListings.length === 0 ? (
            <div className="glass-card rounded-xl p-10 text-center text-muted-foreground">
              <Package className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="font-semibold">No medicines listed yet.</p>
              <p className="text-sm mt-1">Donor organizations can add surplus through their dashboard.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-muted-foreground text-left">
                    <th className="px-4 py-3 font-semibold">Medicine</th>
                    <th className="px-4 py-3 font-semibold">Donor</th>
                    <th className="px-4 py-3 font-semibold">Qty (units)</th>
                    <th className="px-4 py-3 font-semibold">Expiry</th>
                    <th className="px-4 py-3 font-semibold">Storage</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {availableListings.map((l, i) => (
                    <motion.tr
                      key={l.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium">{l.medicineName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{l.orgName}</td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-primary">{l.quantity.toLocaleString()}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{l.expiryDate}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{l.storageRequirement}</td>
                      <td className="px-4 py-3">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          Available
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ── Section 3: Monthly Demand Graph ── */}
        <section>
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold">Medicine Demand Trends</h2>
            <p className="text-muted-foreground text-sm mt-1">Estimated monthly demand for top medicines across the network (units needed).</p>
          </div>
          <div className="glass-card rounded-xl p-6">
            <ResponsiveContainer width="100%" height={340}>
              <LineChart data={monthlyDemand} margin={{ left: 0, right: 20, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--background))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: 12,
                  }}
                  formatter={(v: number, name: string) => [`${v} units`, name]}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                {topMedNames.map((med, i) => (
                  <Line
                    key={med}
                    type="monotone"
                    dataKey={med}
                    stroke={MEDICINE_COLORS[i % MEDICINE_COLORS.length]}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="text-center pb-6">
          <p className="text-muted-foreground mb-4">Want to donate surplus medicine or request stock for your clinic?</p>
          <Button size="lg" onClick={() => navigate("/login")} className="animate-cta-glow px-10 py-6 text-lg">
            Join the Network →
          </Button>
        </section>

      </div>
    </motion.div>
  );
}
