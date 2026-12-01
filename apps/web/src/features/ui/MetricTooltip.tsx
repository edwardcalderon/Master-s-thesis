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
  const focusedRef = useRef(false);
  const hoveredRef = useRef(false);
  const pinnedRef = useRef(false);
  const dismissedRef = useRef(false);
  const [portalHost, setPortalHost] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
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
        cancelClose();
        focusedRef.current = false;
        hoveredRef.current = false;
        pinnedRef.current = false;
        dismissedRef.current = true;
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        cancelClose();
        focusedRef.current = false;
        hoveredRef.current = false;
        pinnedRef.current = false;
        dismissedRef.current = true;
        setOpen(false);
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
      if (!focusedRef.current && !hoveredRef.current && !pinnedRef.current) {
        setOpen(false);
        dismissedRef.current = false;
      }
      closeTimerRef.current = null;
    }, 140);
  };
  const show = () => {
    cancelClose();
    if (!dismissedRef.current) setOpen(true);
  };

  return <>
    <span
      className="metric-tooltip"
      ref={rootRef}
      onPointerEnter={() => { hoveredRef.current = true; show(); }}
      onPointerLeave={() => { hoveredRef.current = false; scheduleClose(); }}
    >
      <button
        className="metric-tooltip-trigger"
        type="button"
        aria-label={buttonLabel}
        aria-expanded={open}
        aria-controls={id}
        aria-describedby={id}
        ref={triggerRef}
        onFocus={() => {
          focusedRef.current = true;
          dismissedRef.current = false;
          setOpen(true);
        }}
        onBlur={() => { focusedRef.current = false; scheduleClose(); }}
        onClick={() => {
          cancelClose();
          const next = !pinnedRef.current;
          pinnedRef.current = next;
          dismissedRef.current = !next;
          setOpen(next || focusedRef.current || hoveredRef.current);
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
        onPointerEnter={() => { hoveredRef.current = true; cancelClose(); if (!dismissedRef.current) setOpen(true); }}
        onPointerLeave={() => { hoveredRef.current = false; scheduleClose(); }}
      >
        <strong>{label}</strong>
        <span>{explanation}</span>
      </div>,
      portalHost,
    )}
  </>;
}
