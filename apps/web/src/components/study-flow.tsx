"use client";

import { useEffect, useRef } from "react";

type Point = { x: number; y: number; time: number };

export function StudyFlow() {
  const trail = useRef<HTMLCanvasElement>(null);
  const wake = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ink = trail.current!.getContext("2d");
    const field = wake.current!.getContext("2d");
    if (!ink || !field) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let points: Point[] = [];
    // Draw ten units per CSS pixel so the tiny cylinders stay antialiased.
    const scale = 10;
    const diameter = 304;
    const center = diameter / 2;
    const reach = 138;
    let pointer: Point | undefined;
    let lastPaint = 0;
    // Cache the lit cylinders once instead of rebuilding each shape on every frame.
    const atlas = document.createElement("canvas");
    atlas.width = 40 * 30;
    atlas.height = 48;
    const sprite = atlas.getContext("2d");
    if (!sprite) return;
    const cap = new Path2D();
    cap.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2);
    const glass = sprite.createLinearGradient(-6, -4, 6, 4);
    glass.addColorStop(0, "#fff");
    glass.addColorStop(1, "#c3deff");
    const wall = sprite.createLinearGradient(-8, 0, 8, 0);
    wall.addColorStop(0, "#80a4d4");
    wall.addColorStop(.3, "#cbe4ff");
    wall.addColorStop(.75, "#8aadda");
    wall.addColorStop(1, "#607faa");
    for (let height = 0; height < 30; height++) {
      sprite.save();
      sprite.translate(height * 40 + 12, 34 - height);
      sprite.beginPath();
      sprite.moveTo(-8, 0);
      sprite.lineTo(8, 0);
      sprite.ellipse(0, height, 8, 4.5, 0, 0, Math.PI);
      sprite.closePath();
      sprite.fillStyle = wall;
      sprite.fill();
      sprite.fillStyle = glass;
      sprite.fill(cap);
      sprite.strokeStyle = "rgba(255,255,255,.85)";
      sprite.stroke(cap);
      sprite.restore();
    }
    let frame = 0;
    let dirty: [number, number, number, number] | undefined;

    const clear = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastPaint = 0;
      points = [];
      dirty = undefined;
      pointer = undefined;
      field.canvas.style.opacity = "0";
      ink.clearRect(0, 0, innerWidth, innerHeight);
      field.clearRect(0, 0, diameter, diameter);
    };
    const resize = () => {
      clear();
      const ratio = Math.min(devicePixelRatio, 2);
      for (const ctx of [ink, field]) {
        ctx.canvas.width = (ctx === field ? diameter : innerWidth) * ratio;
        ctx.canvas.height = (ctx === field ? diameter : innerHeight) * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
    };

    const draw = (now: number) => {
      frame = 0;
      if (!pointer || document.hidden || !motion.matches) return;
      if (!points.length && now - lastPaint < 40) {
        frame = requestAnimationFrame(draw);
        return;
      }
      lastPaint = now;
      if (dirty) {
        ink.clearRect(...dirty);
        dirty = undefined;
      }
      points = points.filter(p => now - p.time < 680);

      field.clearRect(0, 0, diameter, diameter);
      field.canvas.style.opacity = "1";
      {
        const settle = Math.exp(-Math.max(0, now - pointer.time) / 145);
        const px = pointer.x * scale, py = pointer.y * scale;
        const left = px - center, top = py - center;
        field.canvas.style.transform = "translate(" + left / scale + "px," + top / scale + "px)";
        const width = 19;
        const rowHeight = 15;
        for (let row = Math.floor(top / rowHeight); row * rowHeight < top + diameter; row++) {
          const offset = (row % 2) * width / 2;
          for (let col = Math.floor((left - offset) / width); col * width + offset < left + diameter; col++) {
            const dx = col * width + offset - px;
            const dy = row * rowHeight - py;
            const distance = Math.hypot(dx, dy);
            if (distance >= reach) continue;
            const power = 1 - distance / reach;
            const wave = Math.sin(dx * .037 + dy * .021 - now * .0013)
              + .5 * Math.sin(dy * .042 - dx * .015 - now * .00085);
            const shift = 1 + (10 + 3 * wave + 7 * settle) * power / Math.max(7, distance);
            const x = center + dx * shift, y = center + dy * shift;
            const height = power * (12 + 4 * wave + 4 * Math.sin(col * 13 + row * 5) + 6 * settle);
            field.globalAlpha = Math.min(1, power * 2) * (.84 + .1 * wave);
            const level = Math.round(height);
            field.drawImage(atlas, level * 40, 0, 36, 48, x - 12, y - 34, 36, 48);
          }
        }
      }
      if (!points.length) {
        frame = requestAnimationFrame(draw);
        return;
      }

      const xs = points.map(p => p.x), ys = points.map(p => p.y);
      const left = Math.floor(Math.min(...xs)) - 18;
      const top = Math.floor(Math.min(...ys)) - 18;
      dirty = [left, top, Math.ceil(Math.max(...xs)) - left + 18, Math.ceil(Math.max(...ys)) - top + 18];
      ink.lineCap = "round";
      // Stroke the soft edge once for the whole trail.
      ink.beginPath();
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        if (b.time - a.time > 80) continue;
        ink.moveTo(a.x, a.y);
        ink.lineTo(b.x, b.y);
      }
      ink.lineWidth = 4;
      ink.strokeStyle = "rgba(95,146,214," + .09 * Math.max(0, 1 - (now - pointer.time) / 680) + ")";
      ink.stroke();
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        const fade = Math.min(1, 1 - (now - b.time) / 680);
        if (fade <= 0 || b.time - a.time > 80) continue;
        ink.lineWidth = 3 * fade;
        ink.strokeStyle = "rgba(255,255,255," + fade * Math.sqrt(fade) + ")";
        ink.beginPath();
        ink.moveTo(a.x, a.y);
        ink.lineTo(b.x, b.y);
        ink.stroke();
      }
      frame = requestAnimationFrame(draw);
    };

    const protectedArea = ".study-frame, .motto h1 span, .quote-letter, nav, aside, dialog, button, a, input, textarea, select";
    const overContent = (event: PointerEvent) =>
      event.target instanceof Element && !!event.target.closest(protectedArea);
    const enter = (event: PointerEvent) => {
      if (pointer && overContent(event)) clear();
    };
    const follow = (event: PointerEvent) => {
      if (document.hidden || !motion.matches || event.pointerType !== "mouse") return;
      if (overContent(event) || document.querySelector("dialog[open]")) {
        if (pointer) clear();
        return;
      }
      const time = performance.now();
      if (frame && points.length && time - points[points.length - 1].time < 7) points.pop();
      pointer = { x: event.clientX, y: event.clientY, time };
      points.push(pointer);
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const shell = field.canvas.parentElement;
    const visibility = () => {
      clear();
      shell?.toggleAttribute("data-drawing-paused", document.hidden);
    };
    const dialogs = new MutationObserver(() => {
      if (pointer && document.querySelector("dialog[open]")) clear();
    });
    dialogs.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["open"] });
    resize();
    visibility();
    window.addEventListener("pointerover", enter, true);
    window.addEventListener("scroll", clear, true);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", clear);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", clear);
    motion.addEventListener("change", clear);
    return () => {
      clear();
      dialogs.disconnect();
      shell?.removeAttribute("data-drawing-paused");
      window.removeEventListener("pointerover", enter, true);
      window.removeEventListener("scroll", clear, true);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", follow);
      document.documentElement.removeEventListener("pointerleave", clear);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", clear);
      motion.removeEventListener("change", clear);
    };
  }, []);

  return (
    <>
      <svg className="study-flow" aria-hidden="true" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tide">
            <stop stopColor="#69a4ff" stopOpacity=".32" />
            <stop offset=".48" stopColor="#899bff" stopOpacity=".07" />
            <stop offset="1" stopColor="#509eff" stopOpacity=".4" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#tide)" strokeWidth=".9">
          {Array.from({ length: 28 }, (_, i) => (
            <path key={i} d={`M-200 ${465 + i*15} C290 ${970 - i*12} 550 ${510 + i*19} 920 ${710 + i*4} S1400 ${480 - i*17} 1660 440`} />
          ))}
        </g>
        <g fill="none" stroke="url(#tide)" opacity=".55">
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M-150 ${210 + i*12} Q180 ${-90 + i*21} 690 180 T1640 ${55 + i*18}`} />
          ))}
        </g>
      </svg>
      <canvas className="study-wake" ref={wake} aria-hidden="true" />
      <canvas className="study-trail" ref={trail} aria-hidden="true" />
    </>
  );
}
