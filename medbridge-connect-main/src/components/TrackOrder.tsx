import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMedicine } from "@/lib/medicine-context";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Search, ArrowLeft, Building2, Package, MapPin, CheckCircle2,
  Truck, Clock, ArrowRight, AlertCircle, Hash, Copy,
} from "lucide-react";

const STATUS_STEPS = ["Matched", "In Transit", "Delivered"] as const;

function StatusTimeline({ status }: { status: string }) {
  const current = STATUS_STEPS.indexOf(status as (typeof STATUS_STEPS)[number]);
  return (
    <div className="flex items-center gap-0 w-full">
      {STATUS_STEPS.map((step, i) => {
        const done = i <= current;
        const active = i === current;
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.15 }}
                className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-colors ${
                  done
                    ? active
                      ? "border-primary bg-primary/20 text-primary"
                      : "border-emerald-500 bg-emerald-500/20 text-emerald-400"
                    : "border-border bg-muted text-muted-foreground"
                }`}
              >
                {step === "Matched" && <Hash className="h-4 w-4" />}
                {step === "In Transit" && <Truck className="h-4 w-4" />}
                {step === "Delivered" && <CheckCircle2 className="h-4 w-4" />}
              </motion.div>
              <span className={`text-[10px] font-semibold whitespace-nowrap ${done ? "text-foreground" : "text-muted-foreground"}`}>
                {step}
              </span>
            </div>
            {i < STATUS_STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 mb-5 transition-colors ${i < current ? "bg-emerald-500/50" : "bg-border"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function TrackOrder() {
  const navigate = useNavigate();
  const { transfers } = useMedicine();
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);
  const [result, setResult] = useState<(typeof transfers)[0] | null>(null);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim().toUpperCase();
    const found = transfers.find((t) => t.transferId.toUpperCase() === trimmed) ?? null;
    setResult(found);
    setSearched(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="container py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <div>
            <h1 className="font-display text-xl font-bold">Track Transfer</h1>
            <p className="text-xs text-muted-foreground">Enter a MedBridge Transfer ID to view full details</p>
          </div>
        </div>
      </div>

      <div className="container max-w-2xl py-14 space-y-8">

        {/* Search Box */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Search className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold">Transfer Lookup</h2>
              <p className="text-xs text-muted-foreground">Format: MBR-YYYYMMDD-XXXX</p>
            </div>
          </div>
          <form onSubmit={handleTrack} className="mt-5 flex gap-3">
            <Input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSearched(false); }}
              placeholder="e.g. MBR-20260316-0009"
              className="font-mono text-sm flex-1"
              autoFocus
            />
            <Button type="submit" disabled={!query.trim()}>
              Track <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </form>
        </motion.div>

        {/* Result */}
        <AnimatePresence mode="wait">
          {searched && !result && (
            <motion.div
              key="not-found"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="glass-card rounded-2xl p-8 text-center"
            >
              <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="font-semibold">No transfer found</p>
              <p className="text-sm text-muted-foreground mt-1">
                Double-check the Track ID. IDs are case-insensitive (e.g., <span className="font-mono">MBR-20260316-0001</span>).
              </p>
            </motion.div>
          )}

          {searched && result && (
            <motion.div
              key="found"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-5"
            >
              {/* Track ID + Status */}
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
                  <div className="flex items-end gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground font-semibold uppercase tracking-widest">Transfer ID</p>
                      <p className="font-mono text-2xl font-bold text-primary mt-0.5">{result.transferId}</p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="mb-1 text-muted-foreground hover:text-primary"
                      onClick={() => navigator.clipboard.writeText(result.transferId)}
                      title="Copy Track ID"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    result.status === "Delivered"
                      ? "badge-success"
                      : result.status === "In Transit"
                      ? "bg-orange-500/20 text-orange-400 border border-orange-500/30"
                      : "bg-primary/20 text-primary border border-primary/30"
                  }`}>
                    {result.status === "In Transit" && <Truck className="h-3 w-3 inline mr-1" />}
                    {result.status === "Delivered" && <CheckCircle2 className="h-3 w-3 inline mr-1" />}
                    {result.status === "Matched" && <Clock className="h-3 w-3 inline mr-1" />}
                    {result.status}
                  </span>
                </div>
                <StatusTimeline status={result.status} />
              </div>

              {/* Medicine Details */}
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Medicine Details</h3>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-muted/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-0.5">Medicine</p>
                    <p className="font-semibold">{result.medicineName}</p>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-0.5">Quantity</p>
                    <p className="font-semibold">{result.quantity} units</p>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-0.5">Batch No.</p>
                    <p className="font-mono">{result.batchNumber}</p>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-0.5">Expiry</p>
                    <p className="font-mono">{result.expiryDate}</p>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-0.5">Storage</p>
                    <p>{result.storageRequirement}</p>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-0.5">AI Match Score</p>
                    <p className="font-bold text-primary">{result.matchScore}%</p>
                  </div>
                </div>
              </div>

              {/* Transfer Route */}
              <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Building2 className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Transfer Route</h3>
                </div>
                <div className="flex flex-col md:flex-row gap-4 items-center">
                  {/* Donor */}
                  <div className="flex-1 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-2">📦 Donor</p>
                    <p className="font-semibold">{result.donorOrg.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" /> {result.donorOrg.location}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                      License: {result.donorOrg.licenseNumber}
                    </p>
                  </div>

                  {/* Arrow */}
                  <div className="flex flex-col items-center gap-1 text-muted-foreground">
                    <ArrowRight className="h-6 w-6 md:rotate-0 rotate-90" />
                    <p className="text-[10px] font-mono text-center">ETA {result.expectedDelivery}</p>
                  </div>

                  {/* Recipient */}
                  <div className="flex-1 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-2">🏥 Recipient</p>
                    <p className="font-semibold">{result.recipientOrg.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" /> {result.recipientOrg.location}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                      License: {result.recipientOrg.licenseNumber}
                    </p>
                  </div>
                </div>
              </div>

              {/* Timestamps */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="font-semibold mb-3 text-sm">Timeline</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Matched At</span>
                    <span className="font-mono text-xs">{new Date(result.matchedAt).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Expected Delivery</span>
                    <span className="font-mono text-xs">{result.expectedDelivery}</span>
                  </div>
                  {result.donorAcknowledged && result.donorAckTime && (
                    <div className="flex justify-between text-muted-foreground">
                      <span>Donor Acknowledged</span>
                      <span className="font-mono text-xs">{new Date(result.donorAckTime).toLocaleString()}</span>
                    </div>
                  )}
                  {result.recipientAcknowledged && result.recipientAckTime && (
                    <div className="flex justify-between text-muted-foreground">
                      <span>Delivered & Confirmed</span>
                      <span className="font-mono text-xs">{new Date(result.recipientAckTime).toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </motion.div>
  );
}
