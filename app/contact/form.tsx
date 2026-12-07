"use client";

import { startTransition, useActionState } from "react";
import { ArrowUpRight } from "lucide-react";
import { submitInquiry } from "../actions";
import { services } from "../../lib/services";

export default function InquiryForm({ submissionId, selected, kind, source }: { submissionId: string; selected?: string; kind: "demo" | "quotation" | "enquiry"; source?: string }) {
  const demo = kind === "demo";
  const heading = demo ? "Request a demo" : kind === "quotation" ? "Request a free quotation" : "Send an enquiry";
  const [state, action, pending] = useActionState(submitInquiry, { message: "" });
  if (state.success) return <div className="form-card success" role="status"><h2>Thank you</h2><p>{state.message}</p></div>;

  return <form className="form-card" action={action} onSubmit={(event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }}>
    <h2>{heading}</h2>
    <input type="hidden" name="kind" value={kind}/>
    <input type="hidden" name="source" value={source ?? "contact"}/>
    <input type="hidden" name="submissionId" value={submissionId}/>
    <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <div className="field-grid">
      <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={100}/></label>
      <label>Work email<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    </div>
    <label>Organisation<input name="organization" autoComplete="organization" required maxLength={150}/></label>
    <label>Solution<select name="service" defaultValue={services.some(({ id }) => id === selected) ? selected : ""} required>
      <option value="" disabled>Select a solution</option>
      {services.map(({id, name}) => <option value={id} key={id}>{name}</option>)}
    </select></label>
    {demo && <div className="field-grid">
      <label>Phone<input name="phone" type="tel" autoComplete="tel" required maxLength={30} /></label>
      <label>Preferred date<input name="preferredDate" type="date" required /></label>
    </div>}
    <label>{demo ? "Anything else? (optional)" : "What do you need?"}<textarea name="message" rows={5} minLength={demo ? undefined : 10} maxLength={2000} required={!demo} aria-describedby="message-help"/></label>
    <p className="help" id="message-help">Please leave patient names and medical information out of your enquiry.</p>
    {state.message && <p className="error" role="alert">{state.message}</p>}
    <button type="submit" className="button primary" disabled={pending}>{pending ? "Sending…" : heading} <ArrowUpRight size={18}/></button>
  </form>;
}



