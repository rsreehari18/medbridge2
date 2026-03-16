import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getImpactStats } from "@/lib/seed-data";
import { useOrgs } from "@/lib/org-context";
import { useMedicine } from "@/lib/medicine-context";
import { getDemandForecast } from "@/lib/ai-predictions";
import type { DemandForecast } from "@/lib/ai-predictions";
import AnimatedCounter from "./AnimatedCounter";
import { fadeUp, staggerContainer } from "@/lib/animations";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Users, CheckCircle2, AlertTriangle, Pill, Check, X, Package, ClipboardList, Sparkles, Copy, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";

const stats = getImpactStats();

export default function CoordinatorDashboard() {
  const navigate = useNavigate();
  const { organizations, approveOrganization, rejectOrganization } = useOrgs();
  const { listings, requests, approveListing, rejectListing, approveRequest, rejectRequest, transfers, lastAutoMatch } = useMedicine();
  const [autoMatchBanner, setAutoMatchBanner] = useState<string | null>(null);

  const demandForecasts = useMemo(
    () => getDemandForecast(requests, transfers),
    [requests, transfers]
  );
  // Show banner whenever a new auto-match transfer is created
  useEffect(() => {
    if (lastAutoMatch) {
      setAutoMatchBanner(lastAutoMatch.transferId);
      const t = setTimeout(() => setAutoMatchBanner(null), 8000);
      return () => clearTimeout(t);
    }
  }, [lastAutoMatch]);
  
  const pendingVerification = organizations.filter((o) => !o.verified);
  const verifiedOrgs = organizations.filter((o) => o.verified);
  const pendingListings = listings.filter((l) => l.status === "pending");
  const pendingRequests = requests.filter((r) => r.status === "pending");

  const topMeds: Record<string, number> = {};
  transfers.forEach((t) => {
    if (t.status === "Delivered") {
      topMeds[t.medicineName] = (topMeds[t.medicineName] || 0) + t.quantity;
    }
  });
  const chartData = Object.entries(topMeds)
    .map(([name, units]) => ({ name: name.split(" ")[0], units }))
    .sort((a, b) => b.units - a.units)
    .slice(0, 5);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="container py-8 space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">Coordinator Dashboard</h1>
        <p className="text-muted-foreground text-sm">Platform Administration</p>
      </div>

      {/* Auto-match success banner */}
      <AnimatePresence>
        {autoMatchBanner && (
          <motion.div
            key="banner"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center justify-between gap-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-4"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-emerald-400 flex-shrink-0" />
              <div>
                <p className="font-semibold text-emerald-300 text-sm">✅ Auto-Match Successful!</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Transfer created: <span className="font-mono text-foreground">{autoMatchBanner}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 flex-shrink-0"
                onClick={() => {
                  navigator.clipboard.writeText(autoMatchBanner);
                }}
              >
                <Copy className="h-3 w-3 mr-1" /> Copy
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 flex-shrink-0"
                onClick={() => navigate(`/track?id=${autoMatchBanner}`)}
              >
                Track →
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats */}
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Pill, label: "Units Redistributed", value: stats.medicinesRedistributed },
          { icon: Users, label: "Active Orgs", value: verifiedOrgs.length }, // Only count verified
          { icon: CheckCircle2, label: "Completed Transfers", value: transfers.filter(t => t.status === "Delivered").length },
          { icon: AlertTriangle, label: "Pending Approvals", value: pendingVerification.length + pendingListings.length + pendingRequests.length },
        ].map((s, i) => (
          <motion.div key={s.label} variants={fadeUp} custom={i} className="glass-card rounded-xl p-5">
            <s.icon className="h-6 w-6 text-primary mb-2" />
            <div className="text-2xl font-bold">
              <AnimatedCounter end={s.value} />
            </div>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* AI Demand Forecast */}
      {demandForecasts.length > 0 && (
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold">
              <Sparkles className="h-3 w-3" /> AI Prediction
            </div>
            <h2 className="font-display text-lg font-semibold">Medicine Demand Forecast</h2>
            <span className="text-xs text-muted-foreground ml-1">Predicted demand for next month</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {demandForecasts.map((f) => {
              const trendIcon =
                f.trend === "Rising" ? <TrendingUp className="h-4 w-4 text-rose-400" /> :
                f.trend === "Falling" ? <TrendingDown className="h-4 w-4 text-emerald-400" /> :
                <Minus className="h-4 w-4 text-yellow-400" />;
              const trendClass =
                f.trend === "Rising" ? "text-rose-400 bg-rose-500/10" :
                f.trend === "Falling" ? "text-emerald-400 bg-emerald-500/10" :
                "text-yellow-400 bg-yellow-500/10";
              return (
                <motion.div
                  key={f.medicineName}
                  variants={fadeUp}
                  className="glass-card rounded-xl p-4 space-y-2"
                >
                  <p className="text-xs font-semibold truncate" title={f.medicineName}>{f.medicineName}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold font-display text-primary">{f.predictedNextMonth}</span>
                    <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${trendClass}`}>
                      {trendIcon} {f.trendPct > 0 ? "+" : ""}{f.trendPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.min(100, f.demandScore)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground">{f.requestCount} historical request{f.requestCount !== 1 ? 's' : ''}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Pending Verifications Section */}
      {pendingVerification.length > 0 && (
        <div className="mb-8">
          <h2 className="font-display text-lg font-semibold mb-4 text-orange-400 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Action Required: Pending Registrations
          </h2>
          <div className="space-y-3">
            {pendingVerification.map((org) => (
              <motion.div
                key={org.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card border-orange-500/30 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{org.name}</p>
                    <span className="badge-warning text-[10px] font-bold px-2 py-0.5 rounded-full capitalize">
                      {org.type} Request
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    License: <span className="font-mono text-foreground">{org.licenseNumber}</span> · Rel: {org.location}
                  </p>
                  <p className="text-xs text-blue-400 mt-1 underline cursor-pointer">
                    View Uploaded Certificate.pdf
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-500/50 hover:bg-red-500/10 text-red-500"
                    onClick={() => rejectOrganization(org.id)}
                  >
                    <X className="h-4 w-4 mr-1" /> Reject
                  </Button>
                  <Button
                    size="sm"
                    className="bg-emerald-500 hover:bg-emerald-600 text-white"
                    onClick={() => approveOrganization(org.id)}
                  >
                    <Check className="h-4 w-4 mr-1" /> Approve
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Listings Section */}
      {pendingListings.length > 0 && (
        <div className="mb-8">
          <h2 className="font-display text-lg font-semibold mb-4 text-orange-400 flex items-center gap-2">
            <Package className="h-5 w-5" />
            Action Required: Pending Medicine Donations
          </h2>
          <div className="space-y-3">
            {pendingListings.map((listing) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card border-orange-500/30 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{listing.medicineName}</p>
                    <span className="badge-warning text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {listing.quantity} units
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Donor: <span className="font-mono text-foreground">{listing.orgName}</span> · Batch: {listing.batchNumber}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" className="border-red-500/50 hover:bg-red-500/10 text-red-500" onClick={() => rejectListing(listing.id)}>
                    <X className="h-4 w-4 mr-1" /> Reject
                  </Button>
                  <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => approveListing(listing.id)}>
                    <Check className="h-4 w-4 mr-1" /> Approve
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Requests Section */}
      {pendingRequests.length > 0 && (
        <div className="mb-8">
          <h2 className="font-display text-lg font-semibold mb-4 text-orange-400 flex items-center gap-2">
            <ClipboardList className="h-5 w-5" />
            Action Required: Pending Medicine Requests
          </h2>
          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card border-orange-500/30 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{req.medicineName}</p>
                    <span className="badge-warning text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {req.quantityNeeded} units
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Recipient: <span className="font-mono text-foreground">{req.orgName}</span> · Urgency: {req.urgency}
                  </p>
                  {req.verificationCertificateUrl && (
                    <p 
                      className="text-xs text-blue-400 mt-1 underline cursor-pointer hover:text-blue-300"
                      onClick={() => alert(`Opening certificate: ${req.verificationCertificateUrl}`)}
                    >
                      View Certificate: {req.verificationCertificateUrl}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" className="border-red-500/50 hover:bg-red-500/10 text-red-500" onClick={() => rejectRequest(req.id)}>
                    <X className="h-4 w-4 mr-1" /> Reject
                  </Button>
                  <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => approveRequest(req.id)}>
                    <Check className="h-4 w-4 mr-1" /> Approve
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Verified Organizations */}
        <div>
          <h2 className="font-display text-lg font-semibold mb-4">Verified Organizations</h2>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {verifiedOrgs.length === 0 && (
              <p className="text-sm text-muted-foreground">No verified organizations yet.</p>
            )}
            {verifiedOrgs.map((org) => (
              <div key={org.id} className="glass-card rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{org.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{org.type} · {org.location}</p>
                </div>
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="badge-success text-[10px] font-bold px-2 py-0.5 rounded-full"
                >
                  Verified ✓
                </motion.span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart */}
        <div>
          <h2 className="font-display text-lg font-semibold mb-4">Top Medicines</h2>
          <div className="glass-card rounded-xl p-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}
                  formatter={(v: number) => [`${v} units`, "Moved"]} 
                />
                <Bar dataKey="units" radius={[0, 6, 6, 0]} barSize={24}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={`hsl(186, 96%, ${28 + i * 8}%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Transfers */}
      <div>
        <h2 className="font-display text-lg font-semibold mb-4">All Transfers</h2>
        <div className="space-y-3">
          {transfers.slice().reverse().map((t) => (
            <div key={t.id} className="glass-card rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-xs text-primary">{t.transferId}</p>
                <p className="text-sm font-medium">{t.medicineName}</p>
                <p className="text-xs text-muted-foreground">{t.donorOrg.name} → {t.recipientOrg.name}</p>
              </div>
              <div className="text-right">
                <span className="badge-success text-xs px-2 py-0.5 rounded-full">{t.status}</span>
                <p className="text-xs text-muted-foreground mt-1">{t.quantity} units</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
