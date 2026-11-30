import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type MetricTooltipProps = {
  label: string;
  explanation: string;
  buttonLabel: string;
};

type TooltipPosition = { left: number; top: number; placement: "above" | "below" };

export default function MetricTooltip({ label, explanation, buttonLabel }: MetricTooltipProps) {
  const id = `metric-tooltip-${useId().replace(/:/g, "")}`;
  const rootRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [portalHost, setPortalHost] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [position, setPosition] = useState<TooltipPosition>({ left: -10000, top: -10000, placement: "below" });

  useEffect(() => {
    setPortalHost(document.querySelector<HTMLElement>(".site-shell") ?? document.body);
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (!open || !portalHost) return;
    const trigger = triggerRef.current;
    const popover = popoverRef.current;
    if (!trigger || !popover) return;

    const updatePosition = () => {
      const anchor = trigger.getBoundingClientRect();
      const box = popover.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.innerHeight;
      const margin = 12;
      const gap = 10;
      const roomBelow = viewportHeight - anchor.bottom - gap;
      const roomAbove = anchor.top - gap;
      const placement = box.height <= roomBelow || roomBelow >= roomAbove ? "below" : "above";
      const left = Math.min(
        Math.max(anchor.left + anchor.width / 2 - box.width / 2, margin),
        Math.max(margin, viewportWidth - box.width - margin),
      );
      const top = placement === "below"
        ? Math.min(anchor.bottom + gap, viewportHeight - box.height - margin)
        : Math.max(margin, anchor.top - box.height - gap);
      setPosition({ left: Math.round(left), top: Math.round(top), placement });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updatePosition);
    observer?.observe(trigger);
    observer?.observe(popover);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      observer?.disconnect();
    };
  }, [open, portalHost, label, explanation]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && !rootRef.current?.contains(target) && !popoverRef.current?.contains(target)) {
        setOpen(false);
        setPinned(false);
        setDismissed(true);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setPinned(false);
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

  const cancelClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      if (!focused && !pinned) setOpen(false);
      setDismissed(false);
    }, 140);
  };
  const show = () => {
    cancelClose();
    if (!dismissed) setOpen(true);
  };

  return <>
    <span
      className="metric-tooltip"
      ref={rootRef}
      onPointerEnter={show}
      onPointerLeave={scheduleClose}
    >
      <button
        className="metric-tooltip-trigger"
        type="button"
        aria-label={buttonLabel}
        aria-expanded={open}
        aria-controls={id}
        aria-describedby={id}
        ref={triggerRef}
        onFocus={() => { setFocused(true); setDismissed(false); setOpen(true); }}
        onBlur={() => { setFocused(false); scheduleClose(); }}
        onClick={() => {
          cancelClose();
          const next = !open;
          setPinned(next);
          setDismissed(!next);
          setOpen(next);
        }}
      >
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.4" /><path d="M10 9v4M10 6.5h.01" /></svg>
      </button>
    </span>
    {portalHost && createPortal(
      <div
        className="metric-tooltip-popover"
        id={id}
        role="tooltip"
        aria-hidden={!open}
        data-open={open ? "true" : undefined}
        data-placement={position.placement}
        ref={popoverRef}
        style={{ left: position.left, top: position.top }}
        onPointerEnter={() => { cancelClose(); if (!dismissed) setOpen(true); }}
        onPointerLeave={scheduleClose}
      >
        <strong>{label}</strong>
        <span>{explanation}</span>
      </div>,
      portalHost,
    )}
  </>;
}
