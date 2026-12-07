"use client";

import Link from "next/link";
import { useState } from "react";
import { Building2, FlaskConical, Pill } from "lucide-react";

const previews = [
  { id: "lis", name: "Laboratory", Icon: FlaskConical, steps: ["Register a sample", "Record results", "Review and report"] },
  { id: "hms", name: "Hospital", Icon: Building2, steps: ["Register an admission", "Review charges", "Track ward supplies"] },
  { id: "pharmacy", name: "Pharmacy", Icon: Pill, steps: ["Open an order", "Post a sample bill", "Review stock"] },
];

export default function WorkflowPreview() {
  const [selected, setSelected] = useState(0);
  const preview = previews[selected];
  return (
    <div className="dashboard-stage">
      <section className="dashboard-preview" aria-label="Interactive workflow preview">
        <div className="preview-top"><preview.Icon size={21} /><strong>{preview.name} workflow</strong><small>Illustration</small></div>
        <div className="preview-body">
          <div className="preview-nav">
            {previews.map(({ name, Icon }, index) => (
              <button type="button" className="preview-switch" aria-label={name} aria-pressed={selected === index} onClick={() => setSelected(index)} key={name}><Icon size={18} /></button>
            ))}
          </div>
          <div>
            <ol>{preview.steps.map((step, index) => <li key={step}><span>0{index + 1}</span><strong>{step}</strong></li>)}</ol>
            <Link className="preview-link" href={`/live-demo/${preview.id}`}>Open {preview.name.toLowerCase()} demo</Link>
          </div>
        </div>
      </section>
    </div>
  );
}



