"use client";

import { IntakeForm } from "@/components/intake/intake-form";

export default function IntakePage() {
  return (
    <div className="flex flex-col items-center px-6 py-12">
      <h1 className="text-3xl font-bold text-warm-900 mb-2">Before we begin</h1>
      <p className="text-warm-600 mb-10">Let your coach know how you&apos;re doing today.</p>
      <IntakeForm />
    </div>
  );
}
