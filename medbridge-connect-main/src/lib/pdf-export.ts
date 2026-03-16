import jsPDF from "jspdf";
import type { TransferRecord } from "./seed-data";

export function generateTransferPDF(record: TransferRecord) {
  const doc = new jsPDF();
  const w = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(2, 128, 144);
  doc.rect(0, 0, w, 35, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("MedBridge", 15, 18);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Medicine Redistribution Transfer Certificate", 15, 27);
  doc.text(`Transfer ID: ${record.transferId}`, w - 15, 18, { align: "right" });
  doc.text(`Status: ${record.status}`, w - 15, 27, { align: "right" });

  doc.setTextColor(30, 30, 30);
  let y = 50;

  const addSection = (title: string) => {
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(2, 128, 144);
    doc.text(title, 15, y);
    y += 2;
    doc.setDrawColor(2, 128, 144);
    doc.line(15, y, w - 15, y);
    y += 8;
    doc.setTextColor(30, 30, 30);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
  };

  const addRow = (label: string, value: string) => {
    doc.setFont("helvetica", "bold");
    doc.text(label, 20, y);
    doc.setFont("helvetica", "normal");
    doc.text(value, 80, y);
    y += 7;
  };

  addSection("Donor Organization");
  addRow("Name:", record.donorOrg.name);
  addRow("License No:", record.donorOrg.licenseNumber);
  addRow("Location:", record.donorOrg.location);
  y += 5;

  addSection("Recipient Organization");
  addRow("Name:", record.recipientOrg.name);
  addRow("License No:", record.recipientOrg.licenseNumber);
  addRow("Registration:", record.recipientOrg.registrationNumber || "N/A");
  addRow("Location:", record.recipientOrg.location);
  y += 5;

  addSection("Medicine Details");
  addRow("Medicine:", record.medicineName);
  addRow("Batch Number:", record.batchNumber);
  addRow("Quantity:", `${record.quantity} units`);
  addRow("Expiry Date:", record.expiryDate);
  addRow("Storage:", record.storageRequirement);
  y += 5;

  addSection("Transfer Details");
  addRow("Match Score:", `${record.matchScore}%`);
  addRow("Matched At:", new Date(record.matchedAt).toLocaleString());
  addRow("Expected Delivery:", record.expectedDelivery);
  addRow("Delivery Status:", record.status);
  addRow("Donor Acknowledged:", record.donorAcknowledged ? `Yes (${new Date(record.donorAckTime!).toLocaleString()})` : "Pending");
  addRow("Recipient Acknowledged:", record.recipientAcknowledged ? `Yes (${new Date(record.recipientAckTime!).toLocaleString()})` : "Pending");

  // Footer
  y = doc.internal.pageSize.getHeight() - 25;
  doc.setDrawColor(200, 200, 200);
  doc.line(15, y, w - 15, y);
  y += 8;
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text("Chain of Custody — This document certifies the transfer of medicines via MedBridge platform.", 15, y);
  doc.text(`Generated on ${new Date().toLocaleString()} | ${record.transferId}`, 15, y + 5);

  doc.save(`${record.transferId}.pdf`);
}
