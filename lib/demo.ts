export const demoProducts = {
  hms: { record: "Admission", example: "General ward", inventory: "Ward kits", process: "Review admissions, charges and ward supplies." },
  lis: { record: "Sample", example: "Routine panel", inventory: "Sample tubes", process: "Register a sample, review billing and track consumables." },
  pharmacy: { record: "Prescription", example: "Counter order", inventory: "Demo packs", process: "Register orders, review bills and track dispensary stock." },
  clinic: { record: "Visit", example: "Consultation", inventory: "Consultation kits", process: "Register visits and review activity and billing." },
  middleware: { record: "Instrument job", example: "Analyzer queue", inventory: "Control kits", process: "Review a simulated instrument queue and processing activity." },
  integration: { record: "Work order", example: "System integration", inventory: "Demo units", process: "Review how a configurable workflow tracks work and resources." },
} as const;

export function isDemoProduct(id: string): id is keyof typeof demoProducts {
  return Object.hasOwn(demoProducts, id);
}
