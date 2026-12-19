"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

export function PillBar<T extends string>({ items, label, selected, onSelect, collapsible = false }: {
  items: readonly { id: T; title: ReactNode; controls?: string; disabled?: boolean }[];
  label: string;
  selected: T | null;
  onSelect: (id: T) => void;
  collapsible?: boolean;
}) {
  const group = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const target = useRef<HTMLButtonElement | null>(null);

  function move(button: HTMLButtonElement, mode: "pointer" | "direct" | "resize" = "direct") {
    const immediate = mode === "resize";
    const marker = pill.current;
    if (!marker || (!immediate && target.current === button)) return;
    marker.hidden = false;
    target.current = button;
    // Measure the live animation before cancelling so a reversal starts in place.
    const from = marker.getBoundingClientRect();
    const to = button.getBoundingClientRect();
    const dx = from.x + from.width / 2 - to.x - to.width / 2;
    const dy = from.y + from.height / 2 - to.y - to.height / 2;
    const distance = Math.hypot(dx, dy);
    const running = marker.getAnimations();
    running.forEach(animation => animation.cancel());
    Object.assign(marker.style, {
      left: button.offsetLeft + "px", top: button.offsetTop + "px",
      width: to.width + "px", height: to.height + "px",
    });
    if (immediate || !from.width || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timing = {
      duration: 320 + Math.min(180, distance * .32),
      delay: mode === "pointer" ? 0.25 : 0,
      fill: "backwards" as const,
    };
    // Keep travel continuous while the capsule stretches and settles independently.
    marker.animate([
      { translate: dx + "px " + dy + "px" },
      { translate: "0px 0px" },
    ], { ...timing, easing: "cubic-bezier(.32,0,.28,1)" });
    const frame = (offset: number, width: number, height: number) => ({
      offset, scale: width / to.width + " " + height / to.height,
      easing: "ease-in-out",
    });
    const squash = Math.min(distance * .02, Math.min(from.width, to.width) * .15);
    const interrupted = running.length > 0;
    marker.animate([
      frame(0, from.width, from.height),
      ...(interrupted ? [frame(.11, from.width - squash, to.height + squash * .22)] : []),
      frame(.64, (from.width + to.width) / 2 + Math.abs(dx) * .13,
        to.height + Math.min(2, Math.abs(dy) * .05)),
      frame(.83, to.width - squash, to.height + squash * .22),
      frame(.93, to.width + squash * .32, to.height - squash * .08),
      frame(1, to.width, to.height),
    ], timing);
  }

  function restore(mode: "pointer" | "direct") {
    const current = group.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"],button[aria-expanded="true"]');
    if (current) move(current, mode);
    else {
      target.current = null;
      if (pill.current) pill.current.hidden = true;
    }
  }

  useLayoutEffect(() => {
    if (selected === null && !group.current?.matches(":hover, :focus-within")) {
      target.current = null;
      if (pill.current) pill.current.hidden = true;
    } else if (selected !== null) {
      const current = group.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"],button[aria-expanded="true"]');
      if (current && target.current !== current) move(current, "resize");
    }
  }, [selected]);

  useLayoutEffect(() => {
    const root = group.current!;
    const resize = () => {
      const current = root.querySelector<HTMLButtonElement>('button[aria-pressed="true"],button[aria-expanded="true"]');
      if (current) move(current, "resize");
      else if (pill.current) { pill.current.hidden = true; target.current = null; }
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    root.querySelectorAll("button").forEach(button => observer.observe(button));
    return () => observer.disconnect();
  }, [items.length]);

  return <div ref={group} className="pill-bar" role="group" aria-label={label}
    onPointerMove={event => {
      if (event.pointerType === "mouse" && event.target === event.currentTarget) restore("pointer");
    }}
    onPointerLeave={event => { if (event.pointerType === "mouse") restore("pointer"); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) restore("direct"); }}>
    <span ref={pill} className="pill-marker" aria-hidden="true" />
    {items.map(({ id, title, controls, disabled }) => (
      <button key={id} disabled={disabled} type="button" aria-controls={controls}
        aria-expanded={collapsible ? selected === id : undefined}
        aria-pressed={collapsible ? undefined : selected === id}
        onPointerEnter={event => { if (!disabled && event.pointerType === "mouse") move(event.currentTarget, "pointer"); }}
        onFocus={event => { if (event.currentTarget.matches(":focus-visible")) move(event.currentTarget); }}
        onClick={event => { move(event.currentTarget); onSelect(id); }}>
        {title}
      </button>
    ))}
  </div>;
}
