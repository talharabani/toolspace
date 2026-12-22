"use client";

import { InvoiceGeneratorClient } from "@/components/tools/InvoiceGeneratorClient";

export default function ContractorInvoiceGeneratorModule() {
  return (
    <InvoiceGeneratorClient
      titleLabel="Contractor Invoice"
      defaultBusinessName="Summit General Contracting"
      defaultNotes="Materials and labor itemized per approved work order."
      defaultItems={[
        { description: "Drywall Framing & Finishing (Labor)", qty: 16, rate: 65 },
        { description: "Lumber, Fasteners & Drywall Sheets", qty: 1, rate: 320 },
      ]}
      filePrefix="contractor-invoice"
    />
  );
}
