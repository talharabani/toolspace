"use client";

import { InvoiceGeneratorClient } from "@/components/tools/InvoiceGeneratorClient";

export default function ElectricianInvoiceGeneratorModule() {
  return (
    <InvoiceGeneratorClient
      titleLabel="Electrical Invoice"
      defaultBusinessName="VoltSafe Electrical Services"
      defaultNotes="All wiring tested to local safety code."
      defaultItems={[
        { description: "Breaker Panel Inspection & Replacement", qty: 1, rate: 190 },
        { description: "GFCI Outlet Installation", qty: 3, rate: 55 },
      ]}
      filePrefix="electrician-invoice"
    />
  );
}
