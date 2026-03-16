import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { useMedicine } from "@/lib/medicine-context";
import { type TransferRecord, type MedicineRequest, popularMedicines } from "@/lib/seed-data";
import { generateTransferPDF } from "@/lib/pdf-export";
import { fadeUp, staggerContainer } from "@/lib/animations";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { FileDown, CheckCircle2, Truck, Clock, Plus, ClipboardList, Copy, X } from "lucide-react";



export default function RecipientDashboard() {
  const { orgName, orgId } = useAuth();
  const { requests: allRequests, addRequest, withdrawRequest, transfers: allTransfers, updateTransferStatus } = useMedicine();
  const requests = allRequests.filter((r) => r.orgId === orgId && (r.status === "pending" || r.status === "open"));
  const incomingTransfers = allTransfers.filter((t) => t.recipientOrg.id === orgId).slice(-3);
  const [showForm, setShowForm] = useState(false);
  const [showRecDropdown, setShowRecDropdown] = useState(false);
  const [form, setForm] = useState({ medicineName: "", quantity: "", urgency: "Critical", certificate: "" });

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const req: MedicineRequest = {
      id: `req-${Date.now()}`,
      orgId: orgId!,
      orgName: orgName!,
      medicineName: form.medicineName,
      quantityNeeded: parseInt(form.quantity),
      urgency: form.urgency as MedicineRequest["urgency"],
      status: "pending",
      createdAt: new Date().toISOString(),
      verifiedByDoctor: true,
      verificationCertificateUrl: form.certificate,
    };
    addRequest(req);
    // Keep form open for multiple entries
    setForm({ medicineName: "", quantity: "", urgency: "Critical", certificate: "" });
  };

  const handleConfirmReceipt = (id: string) => {
    updateTransferStatus(id, "Delivered");
  };

  const urgencyColors: Record<string, string> = {
    Critical: "badge-critical animate-pulse-critical",
    High: "badge-high",
    Medium: "badge-medium",
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="container py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Recipient Dashboard</h1>
          <p className="text-muted-foreground text-sm">{orgName}</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-1" /> Submit Request
        </Button>
      </div>

      {showForm && (
        <motion.form
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="glass-card rounded-xl p-6 space-y-4"
          onSubmit={handleSubmitRequest}
        >
          <h2 className="font-semibold">Request Medicine</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="relative">
              <Label>Medicine Name</Label>
              <Input 
                required 
                value={form.medicineName} 
                onChange={(e) => {
                  setForm({ ...form, medicineName: e.target.value });
                  setShowRecDropdown(true);
                }} 
                onFocus={() => setShowRecDropdown(true)}
                onBlur={() => setTimeout(() => setShowRecDropdown(false), 200)}
                placeholder="Amoxicillin 500mg" 
                className="mt-1" 
              />
              {showRecDropdown && form.medicineName && (
                <ul className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-md shadow-md max-h-40 overflow-auto">
                  {popularMedicines
                    .filter(med => med.toLowerCase().includes(form.medicineName.toLowerCase()))
                    .map(med => (
                      <li 
                        key={med} 
                        className="px-3 py-2 text-sm hover:bg-accent cursor-pointer"
                        onMouseDown={() => {
                          setForm({ ...form, medicineName: med });
                          setShowRecDropdown(false);
                        }}
                      >
                        {med}
                      </li>
                    ))}
                </ul>
              )}
            </div>
            <div><Label>Quantity Needed</Label><Input required type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="150" className="mt-1" /></div>
            <div>
              <Label>Urgency</Label>
              <Select value={form.urgency} onValueChange={(v) => setForm({ ...form, urgency: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Critical">🔴 Critical</SelectItem>
                  <SelectItem value="High">🟡 High</SelectItem>
                  <SelectItem value="Medium">🟢 Medium</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
             <div>
               <Label>Doctor Verification Certificate (Required)</Label>
               <Input 
                 required 
                 type="file" 
                 accept=".pdf,image/*" 
                 className="mt-1" 
                 onChange={(e) => {
                   const file = e.target.files?.[0];
                   if (file) {
                     setForm({ ...form, certificate: file.name });
                   }
                 }} 
               />
               <p className="text-xs text-muted-foreground mt-1">Please upload a valid prescription or verification letter.</p>
             </div>
          </div>
          <Button type="submit">Submit Request</Button>
        </motion.form>
      )}

      {/* Open Requests */}
      {requests.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" /> Your Requests
          </h2>
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid sm:grid-cols-2 gap-4">
            {requests.map((r, i) => (
              <motion.div key={r.id} variants={fadeUp} custom={i} className="glass-card rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold">{r.medicineName}</h3>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${urgencyColors[r.urgency]}`}>{r.urgency}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => withdrawRequest(r.id)}
                      title="Withdraw Request"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="mt-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${r.status === 'pending' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : r.status === 'fulfilled' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>
                    {r.status === 'pending' ? 'Pending Approval' : r.status === 'fulfilled' ? 'Fulfilled' : 'Open'}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">{r.quantityNeeded} units needed</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      )}

      {/* Incoming Transfers */}
      <div>
        <h2 className="font-display text-lg font-semibold mb-4">Incoming Transfers</h2>
        <div className="space-y-4">
          {incomingTransfers.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-5">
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
                  <p className="text-sm">{t.medicineName} from {t.donorOrg.name}</p>
                  <p className="text-xs text-muted-foreground">{t.quantity} units · Score: {t.matchScore}%</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    t.status === "Delivered" ? "badge-success" : t.status === "In Transit" ? "badge-high" : "bg-muted text-muted-foreground"
                  }`}>
                    {t.status === "Delivered" && <CheckCircle2 className="h-3 w-3 inline mr-1" />}
                    {t.status === "In Transit" && <Truck className="h-3 w-3 inline mr-1" />}
                    {t.status === "Matched" && <Clock className="h-3 w-3 inline mr-1" />}
                    {t.status}
                  </span>
                  {t.status !== "Delivered" && (
                    <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                      <Button size="sm" onClick={() => handleConfirmReceipt(t.id)}>
                        Confirm Receipt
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
    </motion.div>
  );
}
