"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createWebGLRenderer } from "../core/webgl.js";
import { useReducedMotion } from "../hooks/useReducedMotion.js";
import "../styles.css";

function isDrawableSource(value) {
  if (typeof HTMLImageElement !== "undefined" && value instanceof HTMLImageElement) return true;
  if (typeof HTMLCanvasElement !== "undefined" && value instanceof HTMLCanvasElement) return true;
  if (typeof HTMLVideoElement !== "undefined" && value instanceof HTMLVideoElement) return true;
  return false;
}

export function LiquidGlass({
  children, source, mode = "auto", displacementScale = 42, blurAmount = 14,
  saturation = 1.25, aberrationIntensity = 12, elasticity = 0.18,
  cornerRadius = 28, lightIntensity = 1.2, pointerStrength = 0.75,
  edgeRefraction = 1.4, ior = 1.33, opacity = 1, interactive = true,
  overLight = false, className = "", padding, style, onClick,
  fallback = "css", ...rest
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const scheduleRef = useRef(null);
  const pointerRef = useRef([0.5, 0.5]);
  const [resolvedSource, setResolvedSource] = useState(null);
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [pressed, setPressed] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!source) { setResolvedSource(null); return; }
    if (typeof source === "string") {
      let cancelled = false;
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => { if (!cancelled) setResolvedSource(image); };
      image.onerror = () => { if (!cancelled) setWebglFailed(true); };
      image.src = source;
      return () => { cancelled = true; image.onload = null; image.onerror = null; };
    }
    if (isDrawableSource(source)) setResolvedSource(source);
    else {
      console.warn("[liquid-glass] source must be an image URL, HTMLImageElement, HTMLCanvasElement or HTMLVideoElement.");
      setWebglFailed(true);
    }
  }, [source]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || !resolvedSource || mode === "css") return;
    let renderer;
    let frame = 0;
    let observer;
    let disposed = false;

    const draw = () => {
      if (!renderer || disposed) return;
      if (typeof HTMLVideoElement !== "undefined" && resolvedSource instanceof HTMLVideoElement &&
          !resolvedSource.paused && resolvedSource.readyState >= 2) {
        try { renderer.updateSource(resolvedSource); } catch (error) {
          console.warn("[liquid-glass] Video texture update failed.", error);
        }
      }
      const rect = root.getBoundingClientRect();
      renderer.render({
        width: rect.width, height: rect.height,
        pointer: pointerRef.current,
        props: { displacementScale, aberrationIntensity, saturation, lightIntensity,
          pointerStrength, opacity, interactive, edgeRefraction, ior, blurAmount }
      });
      if (typeof HTMLVideoElement !== "undefined" && resolvedSource instanceof HTMLVideoElement &&
          !resolvedSource.paused) frame = requestAnimationFrame(draw);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    scheduleRef.current = schedule;

    try {
      renderer = createWebGLRenderer(canvas, resolvedSource);
      rendererRef.current = renderer;
      setWebglReady(true);
      setWebglFailed(false);
      schedule();
    } catch (error) {
      console.warn("[liquid-glass] WebGL renderer failed.", error);
      setWebglFailed(true);
      setWebglReady(false);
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
      scheduleRef.current = null;
      setWebglReady(false);
    };
  }, [resolvedSource, mode, displacementScale, aberrationIntensity, saturation,
      lightIntensity, pointerStrength, opacity, interactive, edgeRefraction, ior, blurAmount]);

  const onPointerMove = event => {
    if (!interactive || reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = [
      Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height))
    ];
    scheduleRef.current?.();
  };
  const onPointerEnter = () => setPressed(true);
  const onPointerLeave = () => setPressed(false);

  const useWebGL = mode === "webgl" || mode === "auto";
  const canvasVisible = Boolean(resolvedSource) && useWebGL && webglReady && !webglFailed;
  const useSvgFallback = !canvasVisible && fallback === "svg" && Boolean(resolvedSource) && mode !== "css";
  const rootStyle = {
    position: "relative", display: "inline-block", isolation: "isolate",
    overflow: "hidden", borderRadius: cornerRadius, padding,
    background: overLight ? "rgba(255,255,255,.24)" : "rgba(255,255,255,.085)",
    border: "1px solid rgba(255,255,255,.28)",
    boxShadow: "0 10px 36px rgba(0,0,0,.16), inset 0 1px 0 rgba(255,255,255,.38), inset 0 -1px 0 rgba(255,255,255,.12)",
    backdropFilter: `blur(${blurAmount}px) saturate(${Math.round(saturation * 100)}%)`,
    WebkitBackdropFilter: `blur(${blurAmount}px) saturate(${Math.round(saturation * 100)}%)`,
    transform: pressed && interactive && !reducedMotion ? `scale(${1 + Math.min(0.035, elasticity * 0.08)})` : "scale(1)",
    transition: reducedMotion ? "none" : "transform 220ms cubic-bezier(.2,.8,.2,1)",
    ...style
  };

  return React.createElement("div", {
    ...rest, ref: rootRef, className: `lg-liquid-glass ${className}`.trim(),
    style: rootStyle, onPointerMove, onPointerEnter, onPointerLeave, onClick,
    "data-renderer": canvasVisible ? "webgl" : useSvgFallback ? "svg-filter" : "css-fallback",
    "data-webgl-failed": webglFailed ? "true" : "false"
  },
  resolvedSource && mode !== "css" && React.createElement("canvas", {
    ref: canvasRef, className: "lg-liquid-glass__canvas", "aria-hidden": "true",
    style: { opacity: canvasVisible ? opacity : 0 }
  }),
  useSvgFallback && React.createElement(React.Fragment, null,
    React.createElement("svg", { className: "lg-liquid-glass__filters", "aria-hidden": "true" },
      React.createElement("filter", { id: "lg-liquid-glass-displacement" },
        React.createElement("feTurbulence", { type: "fractalNoise", baseFrequency: "0.012 0.018", numOctaves: "2", seed: "8", result: "noise" }),
        React.createElement("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: String(displacementScale * 0.7), xChannelSelector: "R", yChannelSelector: "G" })
      )
    ),
    React.createElement("img", { src: typeof source === "string" ? source : undefined, alt: "", className: "lg-liquid-glass__svg-source", style: { filter: "url(#lg-liquid-glass-displacement)", opacity } })
  ),
  React.createElement("div", { className: "lg-liquid-glass__content" }, children),
  React.createElement("span", { className: "lg-liquid-glass__shine", "aria-hidden": "true", style: { opacity: 0.35 + Math.min(0.45, lightIntensity * 0.15) } })
  );
}
export default LiquidGlass;
