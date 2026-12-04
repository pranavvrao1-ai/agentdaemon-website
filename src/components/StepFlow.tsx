"use client";

import { useId, useState } from "react";
import { fieldStore } from "@/components/field/fieldStore";

/**
 * A product's flow as a short numbered list. Choosing a step shows its one-line explanation and lights the part
 * of the 3D form it refers to. Arrow keys move between steps.
 */
export function StepFlow({ label, steps }: { label: string; steps: { title: string; text: string }[] }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const choose = (i: number) => {
    setActive(i);
    fieldStore.set({ step: i });
  };
  return (
    <div className="flow">
      <p className="mono flow__label" id={`${base}-label`}>{label}</p>
      <div className="flow__tabs" role="tablist" aria-labelledby={`${base}-label`}>
        {steps.map((s, i) => (
          <button
            key={s.title}
            type="button"
            role="tab"
            id={`${base}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${base}-panel`}
            tabIndex={active === i ? 0 : -1}
            className="flow__tab"
            onClick={() => choose(i)}
            onPointerEnter={() => fieldStore.set({ step: i })}
            onPointerLeave={() => fieldStore.set({ step: active })}
            onKeyDown={(e) => {
              const n = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!n) return;
              e.preventDefault();
              const next = (i + n + steps.length) % steps.length;
              choose(next);
              document.getElementById(`${base}-tab-${next}`)?.focus();
            }}
          >
            <span className="mono">0{i + 1}</span>
            {s.title}
          </button>
        ))}
      </div>
      <p className="flow__text" role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${active}`} aria-live="polite">
        {steps[active].text}
      </p>
    </div>
  );
}
