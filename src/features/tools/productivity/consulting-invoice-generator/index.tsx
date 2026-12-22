"use client";

import { InvoiceGeneratorClient } from "@/components/tools/InvoiceGeneratorClient";

export default function ConsultingInvoiceGeneratorModule() {
  return (
    <InvoiceGeneratorClient
      titleLabel="Consulting Invoice"
      defaultBusinessName="Northstar Advisory Group"
      defaultNotes="Monthly advisory retainer — Net 15."
      defaultItems={[
        { description: "Strategy & Technical Advisory (Hours)", qty: 8, rate: 150 },
        { description: "Executive Architecture Audit Report", qty: 1, rate: 500 },
      ]}
      filePrefix="consulting-invoice"
    />
  );
}
