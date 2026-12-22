"use client";

import { InvoiceGeneratorClient } from "@/components/tools/InvoiceGeneratorClient";

export default function InvoiceGeneratorModule() {
  return (
    <InvoiceGeneratorClient
      titleLabel="Invoice"
      defaultBusinessName="Acme Studio LLC"
      defaultNotes="Payment due within 14 days. Thank you for your business."
      defaultItems={[
        { description: "Web Design & Setup", qty: 1, rate: 450 },
        { description: "Monthly Hosting & Support", qty: 1, rate: 50 },
      ]}
      filePrefix="invoice"
    />
  );
}
