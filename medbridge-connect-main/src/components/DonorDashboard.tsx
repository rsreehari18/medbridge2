import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { useMedicine } from "@/lib/medicine-context";
import { donorListings, recipientRequests, type MedicineListing, type TransferRecord, donors, recipients, popularMedicines } from "@/lib/seed-data";
import { findMatches, type MatchResult } from "@/lib/matching";
import { getExpiryRisks } from "@/lib/ai-predictions";
import { generateTransferPDF } from "@/lib/pdf-export";
import MatchCard from "./MatchCard";
import { fadeUp, staggerContainer } from "@/lib/animations";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Package, Plus, FileDown, CheckCircle2, Truck, Clock, Copy, X, AlertTriangle, Sparkles, Zap } from "lucide-react";

function getExpiryBadge(date: string) {
  const days = Math.ceil((new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days <= 7) return { label: "Critical", cls: "badge-critical animate-pulse-critical" };
  if (days <= 30) return { label: "Urgent", cls: "badge-high" };
  return { label: "Available", cls: "badge-medium" };
}

export default function DonorDashboard() {
  const { orgName, orgId } = useAuth();
  const { listings: allListings, addListing, withdrawListing, requests: allRequests, transfers: allTransfers, addTransfer, updateTransferStatus } = useMedicine();
  const listings = allListings.filter((l) => l.orgId === orgId && (l.status === "pending" || l.status === "available"));
  const requests = allRequests.filter((r) => r.orgId === orgId);
  const transfers = allTransfers.filter((t) => t.donorOrg.id === orgId);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [confirmedMatchIds, setConfirmedMatchIds] = useState<Set<string>>(new Set());
  const [showForm, setShowForm] = useState(false);
  const [showDonorDropdown, setShowDonorDropdown] = useState(false);
  const [form, setForm] = useState({ medicineName: "", batchNumber: "", quantity: "", expiryDate: "", storage: "Room Temperature" });

  const expiryRisks = useMemo(
    () => getExpiryRisks(allListings.filter((l) => l.orgId === orgId), allRequests),
    [allListings, allRequests, orgId]
  );


  const handleAddListing = (e: React.FormEvent) => {
    e.preventDefault();
    const newListing: MedicineListing = {
      id: `l-${Date.now()}`,
      orgId: orgId!,
      orgName: orgName!,
      medicineName: form.medicineName,
      batchNumber: form.batchNumber,
      quantity: parseInt(form.quantity),
      expiryDate: form.expiryDate,
      storageRequirement: form.storage as MedicineListing["storageRequirement"],
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    addListing(newListing);
    // Don't close the form immediately to allow multiple additions
    setForm({ medicineName: "", batchNumber: "", quantity: "", expiryDate: "", storage: "Room Temperature" });

    // Auto-run matching using live requests from context
    const found = findMatches(newListing, allRequests);
    setMatches(found);
  };

  const handleConfirmMatch = (match: MatchResult) => {
    setConfirmedMatchIds((prev) => new Set(prev).add(match.request.id));
    const donorOrg = donors.find((d) => d.id === orgId)!;
    const now = new Date();
    const delivery = new Date(now);
    delivery.setDate(delivery.getDate() + 2);

    const record: TransferRecord = {
      id: `t-${Date.now()}`,
      transferId: `MBR-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${String(transfers.length + 42).padStart(4, "0")}`,
      donorOrg,
      recipientOrg: match.recipientOrg,
      medicineName: match.listing.medicineName,
      batchNumber: match.listing.batchNumber,
      quantity: Math.min(match.listing.quantity, match.request.quantityNeeded),
      expiryDate: match.listing.expiryDate,
      storageRequirement: match.listing.storageRequirement,
      matchScore: match.score,
      matchedAt: now.toISOString(),
      expectedDelivery: delivery.toISOString().split("T")[0],
      status: "Matched",
      donorAcknowledged: true,
      donorAckTime: now.toISOString(),
      recipientAcknowledged: false,
    };
    addTransfer(record);
  };

  const handleDispatch = (id: string) => {
    updateTransferStatus(id, "In Transit");
  };

  return (
    <motion.div {...{ initial: { opacity: 0 }, animate: { opacity: 1 } }} className="container py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Donor Dashboard</h1>
          <p className="text-muted-foreground text-sm">{orgName}</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-1" /> Add Surplus
        </Button>
      </div>

      {/* Add Form */}
      {showForm && (
        <motion.form
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="glass-card rounded-xl p-6 space-y-4"
          onSubmit={handleAddListing}
        >
          <h2 className="font-semibold">Upload Surplus Inventory</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="relative">
              <Label>Medicine Name</Label>
              <Input 
                required 
                value={form.medicineName} 
                onChange={(e) => {
                  setForm({ ...form, medicineName: e.target.value });
                  setShowDonorDropdown(true);
                }} 
                onFocus={() => setShowDonorDropdown(true)}
                onBlur={() => setTimeout(() => setShowDonorDropdown(false), 200)}
                placeholder="Amoxicillin 500mg" 
                className="mt-1" 
              />
              {showDonorDropdown && form.medicineName && (
                <ul className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-md shadow-md max-h-40 overflow-auto">
                  {popularMedicines
                    .filter(med => med.toLowerCase().includes(form.medicineName.toLowerCase()))
                    .map(med => (
                      <li 
                        key={med} 
                        className="px-3 py-2 text-sm hover:bg-accent cursor-pointer"
                        onMouseDown={() => {
                          setForm({ ...form, medicineName: med });
                          setShowDonorDropdown(false);
                        }}
                      >
                        {med}
                      </li>
                    ))}
                </ul>
              )}
            </div>
            <div><Label>Batch Number</Label><Input required value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} placeholder="AMX-2024-0891" className="mt-1" /></div>
            <div><Label>Quantity (units)</Label><Input required type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="200" className="mt-1" /></div>
            <div><Label>Expiry Date</Label><Input required type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="mt-1" /></div>
            <div>
              <Label>Storage Requirement</Label>
              <Select value={form.storage} onValueChange={(v) => setForm({ ...form, storage: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Room Temperature">Room Temperature</SelectItem>
                  <SelectItem value="Refrigerated">Refrigerated ❄️</SelectItem>
                  <SelectItem value="Frozen">Frozen 🧊</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button type="submit">Upload & Find Matches</Button>
        </motion.form>
      )}

      {/* Current Listings */}
      <div>
        <h2 className="font-display text-lg font-semibold mb-4">Your Listings</h2>
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid sm:grid-cols-2 gap-4">
          {listings.map((l, i) => {
            const badge = getExpiryBadge(l.expiryDate);
            return (
              <motion.div key={l.id} variants={fadeUp} custom={i} className="glass-card rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">{l.medicineName}</h3>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.cls}`}>{badge.label}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => withdrawListing(l.id)}
                      title="Withdraw Listing"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${l.status === 'pending' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
                    {l.status === 'pending' ? 'Pending Approval' : 'Available'}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                  <span>Batch: {l.batchNumber}</span>
                  <span>Qty: {l.quantity}</span>
                  <span>Expiry: {l.expiryDate}</span>
                  <span>{l.storageRequirement}</span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* AI Expiry Risk Predictor */}
      {expiryRisks.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold">
              <Sparkles className="h-3 w-3" /> AI Risk Predictor
            </div>
            <h2 className="font-display text-lg font-semibold">Expiry Risk Alert</h2>
          </div>
          <div className="space-y-2">
            {expiryRisks.map((risk) => {
              const sevClass =
                risk.severity === "Critical" ? "border-red-500/40 bg-red-500/5" :
                risk.severity === "High" ? "border-orange-500/40 bg-orange-500/5" :
                "border-yellow-500/40 bg-yellow-500/5";
              const badgeClass =
                risk.severity === "Critical" ? "badge-critical animate-pulse-critical" :
                risk.severity === "High" ? "badge-high" : "badge-medium";
              return (
                <motion.div
                  key={risk.listing.id}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className={`glass-card rounded-xl p-4 border ${sevClass} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                >
                  <div className="flex items-center gap-3">
                    <AlertTriangle className={`h-5 w-5 flex-shrink-0 ${
                      risk.severity === "Critical" ? "text-red-400" :
                      risk.severity === "High" ? "text-orange-400" : "text-yellow-400"
                    }`} />
                    <div>
                      <p className="font-semibold text-sm">{risk.listing.medicineName}</p>
                      <p className="text-xs text-muted-foreground">Batch {risk.listing.batchNumber} · {risk.daysUntilExpiry} days until expiry</p>
                      {!risk.hasMatchingRequest && (
                        <p className="text-xs text-orange-400 mt-0.5">⚠ No open recipient request found</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${badgeClass}`}>{risk.severity}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-primary/30 text-primary hover:bg-primary/10 gap-1.5"
                      onClick={() => {
                        const found = findMatches(risk.listing, allRequests);
                        setMatches(found);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <Zap className="h-3 w-3" /> Find Match Now
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Matches */}
      {matches.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-semibold mb-4">🎯 Top Matches Found</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {matches.map((m, i) => (
              <MatchCard
                key={m.request.id}
                match={m}
                index={i}
                onConfirm={handleConfirmMatch}
                confirmed={confirmedMatchIds.has(m.request.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Transfer Records */}
      {transfers.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-semibold mb-4">Transfer Records</h2>
          <div className="space-y-4">
            {transfers.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-xl p-5"
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-sm font-semibold text-primary">{t.transferId}</p>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 text-muted-foreground hover:text-primary"
                        onClick={() => navigator.clipboard.writeText(t.transferId)}
                        title="Copy Track ID"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="text-sm">{t.medicineName} → {t.recipientOrg.name}</p>
                    <p className="text-xs text-muted-foreground">{t.quantity} units · Score: {t.matchScore}%</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      t.status === "Delivered" ? "badge-success" : t.status === "In Transit" ? "badge-high" : "bg-muted text-muted-foreground"
                    }`}>
                      {t.status === "In Transit" && <Truck className="h-3 w-3 inline mr-1" />}
                      {t.status === "Delivered" && <CheckCircle2 className="h-3 w-3 inline mr-1" />}
                      {t.status === "Matched" && <Clock className="h-3 w-3 inline mr-1" />}
                      {t.status}
                    </span>
                    {t.status === "Matched" && (
                      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                        <Button size="sm" variant="outline" onClick={() => handleDispatch(t.id)}>
                          Mark as Dispatched
                        </Button>
                      </motion.div>
                    )}
                    <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                      <Button size="sm" variant="ghost" onClick={() => generateTransferPDF(t)}>
                        <FileDown className="h-4 w-4" />
                      </Button>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
