export interface Organization {
  id: string;
  name: string;
  type: "donor" | "recipient";
  licenseNumber: string;
  registrationNumber?: string;
  location: string;
  lat: number;
  lng: number;
  verified: boolean;
  hasColdStorage?: boolean;
}

export interface MedicineListing {
  id: string;
  orgId: string;
  orgName: string;
  medicineName: string;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
  storageRequirement: "Room Temperature" | "Refrigerated" | "Frozen";
  status: "pending" | "available" | "matched" | "dispatched" | "delivered";
  createdAt: string;
}

export interface MedicineRequest {
  id: string;
  orgId: string;
  orgName: string;
  medicineName: string;
  quantityNeeded: number;
  urgency: "Critical" | "High" | "Medium";
  status: "pending" | "open" | "matched" | "fulfilled";
  createdAt: string;
  verifiedByDoctor?: boolean;
  verificationCertificateUrl?: string;
}

export interface TransferRecord {
  id: string;
  transferId: string;
  donorOrg: Organization;
  recipientOrg: Organization;
  medicineName: string;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
  storageRequirement: string;
  matchScore: number;
  matchedAt: string;
  expectedDelivery: string;
  status: "Matched" | "In Transit" | "Delivered";
  donorAcknowledged: boolean;
  donorAckTime?: string;
  recipientAcknowledged: boolean;
  recipientAckTime?: string;
}

export const popularMedicines = [
  "Amoxicillin 500mg",
  "Paracetamol 500mg",
  "Ibuprofen 400mg",
  "Azithromycin 250mg",
  "Metformin 850mg",
  "Cetirizine 10mg",
  "Omeprazole 20mg",
  "Ciprofloxacin 500mg",
  "Doxycycline 100mg",
  "Atorvastatin 20mg",
  "Amlodipine 5mg",
  "Losartan 50mg",
  "Levothyroxine 50mcg",
  "Albuterol Inhaler",
  "Gabapentin 300mg",
  "Pantoprazole 40mg",
  "Sertraline 50mg",
  "Fluoxetine 20mg",
  "Insulin Glargine",
  "Metoprolol 25mg"
];

export const donors: Organization[] = [
  {
    id: "d1",
    name: "Fortis Hospital Chennai",
    type: "donor",
    licenseNumber: "TN-PH-2019-4821",
    location: "Chennai, Tamil Nadu",
    lat: 13.0604,
    lng: 80.2496,
    verified: true,
    hasColdStorage: true,
  },
  {
    id: "d2",
    name: "Apollo Pharmacy Tambaram",
    type: "donor",
    licenseNumber: "TN-PH-2020-7193",
    location: "Tambaram, Chennai",
    lat: 12.9249,
    lng: 80.1000,
    verified: true,
    hasColdStorage: true,
  },
];

export const recipients: Organization[] = [
  {
    id: "r1",
    name: "Jeevan Rural Clinic",
    type: "recipient",
    licenseNumber: "TN-RC-2021-1102",
    registrationNumber: "NGO-TN-8823",
    location: "Kattankulathur, Chennai",
    lat: 12.8200,
    lng: 80.2100,
    verified: true,
    hasColdStorage: false,
  },
  {
    id: "r2",
    name: "Asha NGO Kanchipuram",
    type: "recipient",
    licenseNumber: "TN-RC-2020-5567",
    registrationNumber: "NGO-TN-4419",
    location: "Kanchipuram, Tamil Nadu",
    lat: 12.8342,
    lng: 79.7036,
    verified: true,
    hasColdStorage: false,
  },
];

const daysFromNow = (d: number) => {
  const date = new Date();
  date.setDate(date.getDate() + d);
  return date.toISOString().split("T")[0];
};

export const donorListings: MedicineListing[] = [
  {
    id: "l1",
    orgId: "d1",
    orgName: "Fortis Hospital Chennai",
    medicineName: "Amoxicillin 500mg",
    batchNumber: "AMX-2024-0891",
    quantity: 200,
    expiryDate: daysFromNow(18),
    storageRequirement: "Room Temperature",
    status: "available",
    createdAt: new Date().toISOString(),
  },
  {
    id: "l2",
    orgId: "d2",
    orgName: "Apollo Pharmacy Tambaram",
    medicineName: "Insulin Vials (10ml)",
    batchNumber: "INS-2024-0344",
    quantity: 50,
    expiryDate: daysFromNow(12),
    storageRequirement: "Refrigerated",
    status: "available",
    createdAt: new Date().toISOString(),
  },
];

export const recipientRequests: MedicineRequest[] = [
  {
    id: "req1",
    orgId: "r1",
    orgName: "Jeevan Rural Clinic",
    medicineName: "Amoxicillin 500mg",
    quantityNeeded: 150,
    urgency: "Critical",
    status: "open",
    createdAt: new Date().toISOString(),
    verifiedByDoctor: true,
    verificationCertificateUrl: "mock_certificate_dr_smith.pdf",
  },
  {
    id: "req2",
    orgId: "r2",
    orgName: "Asha NGO Kanchipuram",
    medicineName: "Amoxicillin 500mg",
    quantityNeeded: 80,
    urgency: "High",
    status: "open",
    createdAt: new Date().toISOString(),
    verifiedByDoctor: true,
    verificationCertificateUrl: "mock_certificate_dr_jones.pdf",
  },
];

export const completedTransfers: TransferRecord[] = [
  {
    id: "t1", transferId: "MBR-20260210-0001",
    donorOrg: donors[0], recipientOrg: recipients[0],
    medicineName: "Paracetamol 500mg", batchNumber: "PCM-2025-1122",
    quantity: 500, expiryDate: "2026-04-15", storageRequirement: "Room Temperature",
    matchScore: 91, matchedAt: "2026-02-10T10:30:00Z", expectedDelivery: "2026-02-12",
    status: "Delivered", donorAcknowledged: true, donorAckTime: "2026-02-10T11:00:00Z",
    recipientAcknowledged: true, recipientAckTime: "2026-02-12T14:00:00Z",
  },
  {
    id: "t2", transferId: "MBR-20260215-0002",
    donorOrg: donors[1], recipientOrg: recipients[1],
    medicineName: "Metformin 850mg", batchNumber: "MET-2025-0887",
    quantity: 300, expiryDate: "2026-05-20", storageRequirement: "Room Temperature",
    matchScore: 78, matchedAt: "2026-02-15T09:15:00Z", expectedDelivery: "2026-02-17",
    status: "Delivered", donorAcknowledged: true, donorAckTime: "2026-02-15T10:00:00Z",
    recipientAcknowledged: true, recipientAckTime: "2026-02-17T16:30:00Z",
  },
  {
    id: "t3", transferId: "MBR-20260220-0003",
    donorOrg: donors[0], recipientOrg: recipients[1],
    medicineName: "Azithromycin 250mg", batchNumber: "AZI-2025-0451",
    quantity: 120, expiryDate: "2026-03-28", storageRequirement: "Room Temperature",
    matchScore: 85, matchedAt: "2026-02-20T14:00:00Z", expectedDelivery: "2026-02-22",
    status: "Delivered", donorAcknowledged: true, donorAckTime: "2026-02-20T15:00:00Z",
    recipientAcknowledged: true, recipientAckTime: "2026-02-22T11:00:00Z",
  },
  {
    id: "t4", transferId: "MBR-20260225-0004",
    donorOrg: donors[1], recipientOrg: recipients[0],
    medicineName: "Cetirizine 10mg", batchNumber: "CET-2025-0993",
    quantity: 1000, expiryDate: "2026-06-10", storageRequirement: "Room Temperature",
    matchScore: 72, matchedAt: "2026-02-25T08:45:00Z", expectedDelivery: "2026-02-27",
    status: "Delivered", donorAcknowledged: true, donorAckTime: "2026-02-25T09:30:00Z",
    recipientAcknowledged: true, recipientAckTime: "2026-02-27T13:00:00Z",
  },
  {
    id: "t5", transferId: "MBR-20260301-0005",
    donorOrg: donors[0], recipientOrg: recipients[0],
    medicineName: "Omeprazole 20mg", batchNumber: "OMP-2025-0662",
    quantity: 250, expiryDate: "2026-04-30", storageRequirement: "Room Temperature",
    matchScore: 88, matchedAt: "2026-03-01T11:00:00Z", expectedDelivery: "2026-03-03",
    status: "Delivered", donorAcknowledged: true, donorAckTime: "2026-03-01T12:00:00Z",
    recipientAcknowledged: true, recipientAckTime: "2026-03-03T15:00:00Z",
  },
  {
    id: "t6", transferId: "MBR-20260305-0006",
    donorOrg: donors[1], recipientOrg: recipients[1],
    medicineName: "Ibuprofen 400mg", batchNumber: "IBU-2025-1334",
    quantity: 400, expiryDate: "2026-07-15", storageRequirement: "Room Temperature",
    matchScore: 67, matchedAt: "2026-03-05T16:00:00Z", expectedDelivery: "2026-03-07",
    status: "Delivered", donorAcknowledged: true, donorAckTime: "2026-03-05T17:00:00Z",
    recipientAcknowledged: true, recipientAckTime: "2026-03-07T10:00:00Z",
  },
  {
    id: "t7", transferId: "MBR-20260308-0007",
    donorOrg: donors[0], recipientOrg: recipients[1],
    medicineName: "Amoxicillin 500mg", batchNumber: "AMX-2025-0773",
    quantity: 180, expiryDate: "2026-04-05", storageRequirement: "Room Temperature",
    matchScore: 92, matchedAt: "2026-03-08T09:30:00Z", expectedDelivery: "2026-03-10",
    status: "Delivered", donorAcknowledged: true, donorAckTime: "2026-03-08T10:00:00Z",
    recipientAcknowledged: true, recipientAckTime: "2026-03-10T14:30:00Z",
  },
  {
    id: "t8", transferId: "MBR-20260312-0008",
    donorOrg: donors[1], recipientOrg: recipients[0],
    medicineName: "Ciprofloxacin 500mg", batchNumber: "CIP-2025-0291",
    quantity: 150, expiryDate: "2026-05-01", storageRequirement: "Room Temperature",
    matchScore: 81, matchedAt: "2026-03-12T13:00:00Z", expectedDelivery: "2026-03-14",
    status: "Delivered", donorAcknowledged: true, donorAckTime: "2026-03-12T14:00:00Z",
    recipientAcknowledged: true, recipientAckTime: "2026-03-14T12:00:00Z",
  },
];

// Computed impact stats
export function getImpactStats() {
  const totalUnits = completedTransfers.reduce((sum, t) => sum + t.quantity, 0);
  return {
    medicinesRedistributed: totalUnits,
    valueSaved: totalUnits * 15,
    organizationsActive: donors.length + recipients.length,
    co2Avoided: Math.round(totalUnits * 0.01 * 2.5 * 100) / 100,
  };
}
