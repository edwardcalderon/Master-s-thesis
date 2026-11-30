import { useEffect, useId, useRef, useState } from "react";

type MetricTooltipProps = {
  label: string;
  explanation: string;
  buttonLabel: string;
};

export default function MetricTooltip({ label, explanation, buttonLabel }: MetricTooltipProps) {
  const id = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (open && event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setOpen(false);
        setDismissed(true);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && (open || rootRef.current?.contains(document.activeElement))) {
        setOpen(false);
        setDismissed(true);
      }
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return <span className="metric-tooltip" data-open={open ? "true" : undefined} data-dismissed={dismissed ? "true" : undefined} ref={rootRef} onPointerEnter={() => setDismissed(false)}>
    <button className="metric-tooltip-trigger" type="button" aria-label={buttonLabel} aria-expanded={open} aria-controls={id} aria-describedby={id} onFocus={() => setDismissed(false)} onClick={() => { const next = !open; setDismissed(!next); setOpen(next); }}>
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.4" /><path d="M10 9v4M10 6.5h.01" /></svg>
    </button>
    <span className="metric-tooltip-popover" id={id} role="tooltip"><strong>{label}</strong>{explanation}</span>
  </span>;
}
