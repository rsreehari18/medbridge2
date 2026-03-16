import type { MedicineListing, MedicineRequest, TransferRecord } from "./seed-data";

export interface DemandForecast {
  medicineName: string;
  requestCount: number;
  demandScore: number;
  predictedNextMonth: number;
  trend: "Rising" | "Stable" | "Falling";
  trendPct: number;
}

export interface ExpiryRisk {
  listing: MedicineListing;
  daysUntilExpiry: number;
  riskScore: number;
  severity: "Critical" | "High" | "Moderate";
  hasMatchingRequest: boolean;
}

// Deterministic seeded "noise" based on string to simulate ML variance
function seededVariance(seed: string, min: number, max: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const normalized = (Math.abs(hash) % 100) / 100;
  return min + normalized * (max - min);
}

export function getDemandForecast(
  requests: MedicineRequest[],
  transfers: TransferRecord[]
): DemandForecast[] {
  const counts: Record<string, { requests: number; critical: number; fulfilled: number }> = {};

  for (const req of requests) {
    const key = req.medicineName.toLowerCase();
    if (!counts[key]) counts[key] = { requests: 0, critical: 0, fulfilled: 0 };
    counts[key].requests += 1;
    if (req.urgency === "Critical") counts[key].critical += 1;
    if (req.status === "fulfilled" || req.status === "matched") counts[key].fulfilled += 1;
  }

  for (const t of transfers) {
    const key = t.medicineName.toLowerCase();
    if (!counts[key]) counts[key] = { requests: 0, critical: 0, fulfilled: 0 };
    counts[key].fulfilled += 1;
  }

  return Object.entries(counts)
    .map(([key, data]) => {
      const displayName =
        requests.find((r) => r.medicineName.toLowerCase() === key)?.medicineName ||
        transfers.find((t) => t.medicineName.toLowerCase() === key)?.medicineName ||
        key;

      const urgencyBoost = data.critical * 1.5;
      const demandScore = Math.min(100, Math.round(data.requests * 10 + urgencyBoost * 5));

      // Deterministic growth factor to simulate a seasonal ML prediction
      const growthFactor = seededVariance(key, -0.2, 0.45);
      const predictedNextMonth = Math.max(1, Math.round(data.requests * (1 + growthFactor)));
      const trendPct = Math.round(growthFactor * 100);

      const trend: DemandForecast["trend"] =
        trendPct > 8 ? "Rising" : trendPct < -5 ? "Falling" : "Stable";

      return {
        medicineName: displayName,
        requestCount: data.requests,
        demandScore,
        predictedNextMonth,
        trend,
        trendPct,
      };
    })
    .sort((a, b) => b.demandScore - a.demandScore)
    .slice(0, 8);
}

export function getExpiryRisks(
  listings: MedicineListing[],
  requests: MedicineRequest[]
): ExpiryRisk[] {
  const now = Date.now();
  const openRequestNames = new Set(
    requests.filter((r) => r.status === "open").map((r) => r.medicineName.toLowerCase())
  );

  return listings
    .filter((l) => l.status === "pending" || l.status === "available")
    .map((listing) => {
      const daysUntilExpiry = Math.ceil(
        (new Date(listing.expiryDate).getTime() - now) / (1000 * 60 * 60 * 24)
      );
      const hasMatchingRequest = openRequestNames.has(listing.medicineName.toLowerCase());

      // Risk score: higher when expiry is soon and no match exists
      let riskScore = 0;
      if (daysUntilExpiry <= 7) riskScore += 70;
      else if (daysUntilExpiry <= 14) riskScore += 50;
      else if (daysUntilExpiry <= 30) riskScore += 25;
      if (!hasMatchingRequest) riskScore += 30;

      const severity: ExpiryRisk["severity"] =
        riskScore >= 80
          ? "Critical"
          : riskScore >= 50
          ? "High"
          : "Moderate";

      return { listing, daysUntilExpiry, riskScore, severity, hasMatchingRequest };
    })
    .filter((r) => r.riskScore > 0)
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 6);
}
