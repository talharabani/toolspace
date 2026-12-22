"use client";

import { InvoiceGeneratorClient } from "@/components/tools/InvoiceGeneratorClient";

export default function FreelanceInvoiceGeneratorModule() {
  return (
    <InvoiceGeneratorClient
      titleLabel="Freelance Invoice"
      defaultBusinessName="Independent Freelancer"
      defaultNotes="Payable via bank transfer or PayPal within 14 days."
      defaultItems={[
        { description: "UI/UX Design & Prototyping (Hours)", qty: 12, rate: 60 },
        { description: "Frontend Development Milestone", qty: 1, rate: 400 },
      ]}
      filePrefix="freelance-invoice"
    />
  );
}
