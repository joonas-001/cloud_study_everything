"use client";

import { useEffect, useRef } from "react";

type Point = { x: number; y: number; time: number; background: boolean };

export function StudyFlow() {
  const trail = useRef<HTMLCanvasElement>(null);
  const wake = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ink = trail.current!.getContext("2d");
    const field = wake.current!.getContext("2d");
    if (!ink || !field) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let points: Point[] = [];
    // Draw ten units per CSS pixel so the tiny prism faces stay antialiased.
    const scale = 10;
    const diameter = 304;
    const center = diameter / 2;
    const reach = 138;
    let pointer: Point | undefined;
    let lastPaint = 0;
    // Cache the lit faces once instead of rebuilding each prism on every frame.
    const atlas = document.createElement("canvas");
    atlas.width = 40 * 30;
    atlas.height = 48;
    const sprite = atlas.getContext("2d");
    if (!sprite) return;
    const tile = new Path2D();
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      tile.lineTo(8.7 * Math.sin(angle), 8.7 * Math.cos(angle));
    }
    tile.closePath();
    const glass = sprite.createLinearGradient(-6, -8, 6, 8);
    glass.addColorStop(0, "rgba(255,255,255,.98)");
    glass.addColorStop(1, "rgba(195,222,255,.78)");
    const facets = ["#607faa", "#8aadda", "#bddaff"];
    const corners = [0, 1, 2, 3].map(i => ({
      x: 8.7 * Math.cos((i * 60 - 30) * Math.PI / 180),
      y: 8.7 * Math.sin((i * 60 - 30) * Math.PI / 180),
    }));
    for (let height = 0; height < 30; height++) {
      sprite.save();
      sprite.translate(height * 40 + 12, 34);
      sprite.translate(0, -height);
      for (let i = 0; i < facets.length; i++) {
        const a = corners[i], b = corners[i + 1];
        sprite.beginPath();
        sprite.moveTo(a.x, a.y);
        sprite.lineTo(b.x, b.y);
        sprite.lineTo(b.x + height * .3, b.y + height);
        sprite.lineTo(a.x + height * .3, a.y + height);
        sprite.closePath();
        sprite.fillStyle = facets[i];
        sprite.fill();
      }
      sprite.fillStyle = glass;
      sprite.fill(tile);
      sprite.strokeStyle = "rgba(255,255,255,.85)";
      sprite.stroke(tile);
      sprite.restore();
    }
    let frame = 0;
    let dirty: [number, number, number, number] | undefined;

    const clear = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      points = [];
      dirty = undefined;
      pointer = undefined;
      field.canvas.style.opacity = "0";
      for (const ctx of [ink, field]) ctx.clearRect(0, 0, innerWidth, innerHeight);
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
      if (!pointer) return;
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
      field.canvas.style.opacity = pointer.background ? "1" : "0";
      if (pointer.background) {
        const settle = Math.exp(-Math.max(0, now - pointer.time) / 145);
        const px = pointer.x * scale, py = pointer.y * scale;
        const left = px - center, top = py - center;
        field.canvas.style.transform = "translate(" + left / scale + "px," + top / scale + "px)";
        const radius = 9;
        const width = Math.sqrt(3) * radius;
        const rowHeight = radius * 1.5;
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
        if (pointer.background) frame = requestAnimationFrame(draw);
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

    const follow = (event: PointerEvent) => {
      if (!motion.matches || event.pointerType !== "mouse") return;
      const time = performance.now();
      const background = event.target instanceof Element &&
        !event.target.closest(".study-frame, .study-shortcuts, .mobile-home-actions, nav, aside, dialog");
      if (frame && points.length && time - points[points.length - 1].time < 7) points.pop();
      pointer = { x: event.clientX, y: event.clientY, time, background };
      points.push(pointer);
      if (!frame) frame = requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", clear);
    document.addEventListener("visibilitychange", clear);
    window.addEventListener("blur", clear);
    motion.addEventListener("change", clear);
    return () => {
      clear();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", follow);
      document.documentElement.removeEventListener("pointerleave", clear);
      document.removeEventListener("visibilitychange", clear);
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
