export const healthcareServices = [
  { id: "hms", name: "Hospital Management System (HMS)", text: "Connect outpatient care, admissions, pharmacy, diagnostics and billing across departments." },
  { id: "lis", name: "Laboratory Information System (LIS)", text: "Manage registration, billing, sample collection, result entry and reporting in one workflow." },
  { id: "middleware", name: "Laboratory Instrument Integration and Middleware", text: "Connect laboratory instruments to your LIS and automate result transfer with middleware." },
  { id: "pharmacy", name: "Pharmacy Management Software", text: "Manage billing, purchases, batch stock, expiry dates and returns." },
  { id: "clinic", name: "Clinic Management Software", text: "Coordinate appointments, consultations and daily clinic operations." },
  { id: "billing", name: "Healthcare Billing and Inventory Management", text: "Manage invoices, purchasing and stock across healthcare operations." },
  { id: "patient", name: "Patient Management Solutions", text: "Organize patient registration, records and visits." },
  { id: "whatsapp", name: "WhatsApp-Integrated Healthcare Applications", text: "Help healthcare providers communicate with patients through WhatsApp." },
  { id: "integration", name: "Customized Healthcare Software Solutions", text: "Build software and connect existing systems around your team's workflow." },
] as const;

export const services = [
  ...healthcareServices,
  { id: "web", name: "Websites & web applications", text: "Build business websites, customer portals and cloud-based tools around your operations." },
] as const;

export const statuses = { new: "New", in_progress: "In progress", closed: "Closed" } as const;
export type Status = keyof typeof statuses;
