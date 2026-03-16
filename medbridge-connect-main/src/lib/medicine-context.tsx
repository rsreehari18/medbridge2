import React, { createContext, useContext, useState, useRef, useEffect, type ReactNode } from "react";
import {
  type MedicineListing,
  type MedicineRequest,
  type TransferRecord,
  donorListings as initialListings,
  recipientRequests as initialRequests,
  completedTransfers as initialTransfers,
  donors,
  recipients,
} from "./seed-data";
import { findMatches } from "./matching";

// ── Track ID generator ──
function generateTrackId(count: number): string {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `MBR-${date}-${String(count).padStart(4, "0")}`;
}

function buildTransfer(
  listing: MedicineListing,
  request: MedicineRequest,
  score: number,
  trackId: string
): TransferRecord {
  const donorOrg = donors.find((d) => d.id === listing.orgId)!;
  const recipientOrg = recipients.find((r) => r.id === request.orgId)!;
  const now = new Date();
  const delivery = new Date(now);
  delivery.setDate(delivery.getDate() + 2);

  return {
    id: `t-${Date.now()}`,
    transferId: trackId,
    donorOrg,
    recipientOrg,
    medicineName: listing.medicineName,
    batchNumber: listing.batchNumber,
    quantity: Math.min(listing.quantity, request.quantityNeeded),
    expiryDate: listing.expiryDate,
    storageRequirement: listing.storageRequirement,
    matchScore: score,
    matchedAt: now.toISOString(),
    expectedDelivery: delivery.toISOString().split("T")[0],
    status: "Matched",
    donorAcknowledged: false,
    recipientAcknowledged: false,
  };
}

interface MedicineState {
  listings: MedicineListing[];
  requests: MedicineRequest[];
  transfers: TransferRecord[];
  lastAutoMatch: TransferRecord | null;

  addListing: (listing: MedicineListing) => void;
  approveListing: (id: string) => void;
  rejectListing: (id: string) => void;
  withdrawListing: (id: string) => void;

  addRequest: (request: MedicineRequest) => void;
  approveRequest: (id: string) => void;
  rejectRequest: (id: string) => void;
  withdrawRequest: (id: string) => void;

  addTransfer: (transfer: TransferRecord) => void;
  updateTransferStatus: (id: string, status: TransferRecord["status"]) => void;
}

const MedicineContext = createContext<MedicineState | undefined>(undefined);

export function MedicineProvider({ children }: { children: ReactNode }) {
  // Persistence Loading
  const load = <T,>(key: string, fallback: T): T => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  };

  const [listings, setListings] = useState<MedicineListing[]>(() => load("mb_listings", initialListings));
  const [requests, setRequests] = useState<MedicineRequest[]>(() => load("mb_requests", initialRequests));
  const [transfers, setTransfers] = useState<TransferRecord[]>(() => load("mb_transfers", initialTransfers));
  const [lastAutoMatch, setLastAutoMatch] = useState<TransferRecord | null>(null);
  const transferCountRef = useRef(transfers.length + 1);

  // Persistence Saving
  useEffect(() => localStorage.setItem("mb_listings", JSON.stringify(listings)), [listings]);
  useEffect(() => localStorage.setItem("mb_requests", JSON.stringify(requests)), [requests]);
  useEffect(() => localStorage.setItem("mb_transfers", JSON.stringify(transfers)), [transfers]);

  const addListing = (listing: MedicineListing) => setListings((prev) => [listing, ...prev]);
  const addRequest = (request: MedicineRequest) => setRequests((prev) => [request, ...prev]);
  const addTransfer = (transfer: TransferRecord) => setTransfers((prev) => [transfer, ...prev]);

  const approveListing = (id: string) => {
    const listing = listings.find((l) => l.id === id);
    if (!listing) return;

    const openRequests = requests.filter((r) => r.status === "open");
    const matches = findMatches({ ...listing, status: "available" }, openRequests);

    if (matches.length > 0) {
      const best = matches[0];
      const trackId = generateTrackId(transferCountRef.current++);
      const transfer = buildTransfer(listing, best.request, best.score, trackId);

      setTransfers((prev) => [transfer, ...prev]);
      setLastAutoMatch(transfer);
      setRequests((prev) => prev.map((r) => (r.id === best.request.id ? { ...r, status: "matched" } : r)));
      setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: "matched" } : l)));
    } else {
      setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: "available" } : l)));
    }
  };

  const approveRequest = (id: string) => {
    const request = requests.find((r) => r.id === id);
    if (!request) return;

    const availableListings = listings.filter((l) => l.status === "available");
    const candidateListings = availableListings.filter(
      (l) => l.medicineName.toLowerCase() === request.medicineName.toLowerCase()
    );

    if (candidateListings.length > 0) {
      const openReq = { ...request, status: "open" as const };
      const scored = candidateListings.map((l) => {
        const results = findMatches(l, [openReq]);
        return results.length > 0 ? { listing: l, score: results[0].score } : null;
      }).filter(Boolean) as { listing: MedicineListing; score: number }[];

      scored.sort((a, b) => b.score - a.score);

      if (scored.length > 0) {
        const best = scored[0];
        const trackId = generateTrackId(transferCountRef.current++);
        const transfer = buildTransfer(best.listing, request, best.score, trackId);

        setTransfers((prev) => [transfer, ...prev]);
        setLastAutoMatch(transfer);
        setListings((prev) => prev.map((l) => (l.id === best.listing.id ? { ...l, status: "matched" } : l)));
        setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: "matched" } : r)));
        return;
      }
    }
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: "open" } : r)));
  };

  const rejectListing = (id: string) => setListings((prev) => prev.filter((l) => l.id !== id));
  const withdrawListing = (id: string) => setListings((prev) => prev.filter((l) => l.id !== id));
  const rejectRequest = (id: string) => setRequests((prev) => prev.filter((r) => r.id !== id));
  const withdrawRequest = (id: string) => setRequests((prev) => prev.filter((r) => r.id !== id));
  const updateTransferStatus = (id: string, status: TransferRecord["status"]) => {
    setTransfers((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  return (
    <MedicineContext.Provider
      value={{
        listings,
        requests,
        transfers,
        lastAutoMatch,
        addListing,
        approveListing,
        rejectListing,
        withdrawListing,
        addRequest,
        approveRequest,
        rejectRequest,
        withdrawRequest,
        addTransfer,
        updateTransferStatus,
      }}
    >
      {children}
    </MedicineContext.Provider>
  );
}

export const useMedicine = () => {
  const context = useContext(MedicineContext);
  if (!context) throw new Error("useMedicine must be used within a MedicineProvider");
  return context;
};
