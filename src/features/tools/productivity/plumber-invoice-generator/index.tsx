"use client";

import { InvoiceGeneratorClient } from "@/components/tools/InvoiceGeneratorClient";

export default function PlumberInvoiceGeneratorModule() {
  return (
    <InvoiceGeneratorClient
      titleLabel="Plumbing Invoice"
      defaultBusinessName="Reliable Plumbing & Pipe Works"
      defaultNotes="Includes 90-day workmanship warranty on parts and labor."
      defaultItems={[
        { description: "Pipe Leak Diagnostics & Repair (Labor)", qty: 2, rate: 85 },
        { description: "Copper Valve & Fittings Replacement", qty: 1, rate: 65 },
        { description: "Emergency Call-Out Fee", qty: 1, rate: 45 },
      ]}
      filePrefix="plumber-invoice"
    />
  );
}
