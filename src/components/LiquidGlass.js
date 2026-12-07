"use client";
import React, { useEffect, useRef, useState } from "react";
import { createWebGLRenderer } from "../core/webgl.js";
import { useReducedMotion } from "../hooks/useReducedMotion.js";
import "../styles.css";

export function LiquidGlass({
  children, source, mode = "auto", displacementScale = 18, blurAmount = 12,
  saturation = 1.25, aberrationIntensity = 6, elasticity = 0.15,
  cornerRadius = 24, lightIntensity = 1, pointerStrength = 0.7,
  opacity = 1, interactive = true, overLight = false, className = "",
  padding, style, onClick, fallback = "css", ...rest
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const scheduleRenderRef = useRef(null);
  const pointerRef = useRef([0.5, 0.5]);
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current, canvas = canvasRef.current;
    if (!root || !canvas || !source || mode === "css" || mode === "svg") return;
    let renderer, frame = 0, observer, disposed = false;

    const draw = () => {
      if (!rendererRef.current || disposed) return;
      if (typeof HTMLVideoElement !== "undefined" && source instanceof HTMLVideoElement && !source.paused && source.readyState >= 2) {
        try { renderer.updateSource(source); } catch (error) {
          console.warn("[liquid-glass] Video texture update failed.", error);
        }
      }
      const rect = root.getBoundingClientRect();
      renderer.render({
        width: rect.width,
        height: rect.height,
        pointer: pointerRef.current,
        props: { displacementScale, aberrationIntensity, saturation, lightIntensity, pointerStrength, opacity, interactive }
      });
      if (typeof HTMLVideoElement !== "undefined" && source instanceof HTMLVideoElement && !source.paused) {
        frame = requestAnimationFrame(draw);
      }
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    scheduleRenderRef.current = schedule;

    const start = () => {
      try {
        renderer = createWebGLRenderer(canvas, source);
        rendererRef.current = renderer;
        setWebglReady(true);
        setWebglFailed(false);
        schedule();
      } catch (error) {
        console.warn("[liquid-glass] WebGL failed; CSS fallback is active.", error);
        setWebglFailed(true);
      }
    };

    if (typeof HTMLImageElement !== "undefined" && source instanceof HTMLImageElement && !source.complete) {
      source.addEventListener("load", start, { once: true });
      source.addEventListener("error", () => setWebglFailed(true), { once: true });
    } else {
      start();
    }

    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(schedule);
      observer.observe(root);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      renderer?.dispose();
      rendererRef.current = null;
      scheduleRenderRef.current = null;
      setWebglReady(false);
    };
  }, [source, mode, displacementScale, aberrationIntensity, saturation, lightIntensity, pointerStrength, opacity, interactive]);

  const handlePointerMove = event => {
    if (!interactive || reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = [
      Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height))
    ];
    scheduleRenderRef.current?.();
  };

  const canvasVisible = Boolean(source) && mode !== "css" && mode !== "svg" && webglReady && !webglFailed;
  const rootStyle = {
    position: "relative", display: "inline-block", isolation: "isolate", overflow: "hidden",
    borderRadius: cornerRadius, padding,
    background: overLight ? "rgba(255,255,255,.18)" : "rgba(255,255,255,.075)",
    border: "1px solid rgba(255,255,255,.2)",
    boxShadow: "0 8px 32px rgba(0,0,0,.12), inset 0 1px 0 rgba(255,255,255,.24)",
    backdropFilter: `blur(${blurAmount}px) saturate(${Math.round(saturation * 100)}%)`,
    WebkitBackdropFilter: `blur(${blurAmount}px) saturate(${Math.round(saturation * 100)}%)`,
    ...style
  };

  return React.createElement("div", {
    ...rest, ref: rootRef, className: `lg-liquid-glass ${className}`.trim(),
    style: rootStyle, onPointerMove: handlePointerMove, onClick,
    "data-renderer": canvasVisible ? "webgl" : "css-fallback",
    "data-webgl-failed": webglFailed ? "true" : "false"
  },
  source && mode !== "css" && mode !== "svg" && React.createElement("canvas", {
    ref: canvasRef, className: "lg-liquid-glass__canvas", "aria-hidden": "true",
    style: { opacity: canvasVisible ? opacity : 0 }
  }),
  React.createElement("div", { className: "lg-liquid-glass__content" }, children),
  React.createElement("span", { className: "lg-liquid-glass__shine", "aria-hidden": "true" })
  );
}
export default LiquidGlass;