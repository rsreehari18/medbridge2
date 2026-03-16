import type { MedicineListing, MedicineRequest, Organization } from "./seed-data";
import { donors, recipients } from "./seed-data";

function getExpiryUrgencyScore(expiryDate: string): number {
  const days = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days <= 7) return 100;
  if (days <= 30) return 60;
  return 20;
}

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getProximityScore(donorOrg: Organization, recipientOrg: Organization): { score: number; distance: number } {
  const distance = Math.round(haversineDistance(donorOrg.lat, donorOrg.lng, recipientOrg.lat, recipientOrg.lng));
  let score = 10;
  if (distance <= 20) score = 100;
  else if (distance <= 50) score = 70;
  else if (distance <= 100) score = 40;
  return { score, distance };
}

function getRequestUrgencyScore(urgency: string): number {
  if (urgency === "Critical") return 100;
  if (urgency === "High") return 60;
  return 20;
}

function getQuantityFitScore(donated: number, requested: number): number {
  const ratio = donated / requested;
  if (ratio >= 1) return 100;
  if (ratio >= 0.5) return 60;
  return 20;
}

export interface MatchResult {
  request: MedicineRequest;
  recipientOrg: Organization;
  donorOrg: Organization;
  listing: MedicineListing;
  score: number;
  distance: number;
  breakdown: {
    expiry: number;
    proximity: number;
    urgency: number;
    quantityFit: number;
  };
}

export function findMatches(listing: MedicineListing, requests: MedicineRequest[]): MatchResult[] {
  const donorOrg = donors.find((d) => d.id === listing.orgId)!;
  const matches: MatchResult[] = [];

  for (const req of requests) {
    if (req.status !== "open") continue;
    if (req.medicineName.toLowerCase() !== listing.medicineName.toLowerCase()) continue;

    const recipientOrg = recipients.find((r) => r.id === req.orgId)!;
    if (!recipientOrg) continue;

    const expiry = getExpiryUrgencyScore(listing.expiryDate);
    const { score: proximity, distance } = getProximityScore(donorOrg, recipientOrg);
    const urgency = getRequestUrgencyScore(req.urgency);
    const quantityFit = getQuantityFitScore(listing.quantity, req.quantityNeeded);

    const totalScore = Math.round(expiry * 0.4 + proximity * 0.3 + urgency * 0.2 + quantityFit * 0.1);

    matches.push({
      request: req,
      recipientOrg,
      donorOrg,
      listing,
      score: totalScore,
      distance,
      breakdown: { expiry, proximity, urgency, quantityFit },
    });
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, 3);
}
