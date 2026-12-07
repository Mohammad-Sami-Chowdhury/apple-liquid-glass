"use client";
import React, { useEffect, useRef, useState } from "react";
import { createWebGLRenderer } from "../core/webgl.js";
import { useReducedMotion } from "../hooks/useReducedMotion.js";
import "../styles.css";

function isDrawableSource(value) {
  return (typeof HTMLImageElement !== "undefined" && value instanceof HTMLImageElement) ||
    (typeof HTMLCanvasElement !== "undefined" && value instanceof HTMLCanvasElement) ||
    (typeof HTMLVideoElement !== "undefined" && value instanceof HTMLVideoElement);
}

export function LiquidGlass({
  children, source, mode = "auto", displacementScale = 42, blurAmount = 14,
  saturation = 1.25, aberrationIntensity = 12, elasticity = 0.18,
  cornerRadius = 28, lightIntensity = 1.2, pointerStrength = 0.75,
  edgeRefraction = 1.4, ior = 1.33, opacity = 1, interactive = true,
  overLight = false, className = "", padding, style, onClick,
  backdropCaptureInterval = 250, captureScale = 1, ...rest
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const scheduleRef = useRef(null);
  const pointerRef = useRef([0.5, 0.5]);
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [pressed, setPressed] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || mode === "css") return;
    let renderer, disposed = false, frame = 0, timer, resizeObserver, mutationObserver;
    let capturing = false, captureModule;
    const draw = () => {
      if (disposed || !renderer) return;
      const rect = root.getBoundingClientRect();
      renderer.render({ width: rect.width, height: rect.height, pointer: pointerRef.current,
        props: { displacementScale, aberrationIntensity, saturation, lightIntensity,
          pointerStrength, opacity, interactive, edgeRefraction, ior, blurAmount } });
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    scheduleRef.current = schedule;

    const start = async () => {
      try {
        let textureSource = source;
        if (typeof textureSource === "string") {
          const image = new Image();
          image.crossOrigin = "anonymous";
          image.src = textureSource;
          await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = () => reject(new Error("Source image failed to load; verify URL and CORS."));
          });
          textureSource = image;
        }
        if (textureSource && !isDrawableSource(textureSource)) {
          throw new Error("source must be an image URL, image, canvas or video element.");
        }
        if (!textureSource) {
          textureSource = document.createElement("canvas");
          textureSource.width = textureSource.height = 2;
          const ctx = textureSource.getContext("2d");
          ctx.fillStyle = "#808080";
          ctx.fillRect(0, 0, 2, 2);
        }
        renderer = createWebGLRenderer(canvas, textureSource);
        setWebglReady(true);
        setWebglFailed(false);
        schedule();

        if (!source) {
          const mod = await import("html2canvas");
          captureModule = mod.default || mod;
          const capture = async () => {
            if (disposed || capturing || document.visibilityState === "hidden") return;
            const rect = root.getBoundingClientRect();
            if (rect.width < 1 || rect.height < 1) return;
            capturing = true;
            try {
              const snapshot = await captureModule(document.documentElement, {
                backgroundColor: null,
                scale: Math.max(0.5, Math.min(Number(captureScale) || 1, window.devicePixelRatio || 1, 1.5)),
                useCORS: true, allowTaint: false, logging: false,
                x: rect.left, y: rect.top, width: rect.width, height: rect.height,
                windowWidth: document.documentElement.clientWidth,
                windowHeight: document.documentElement.clientHeight,
                scrollX: window.scrollX, scrollY: window.scrollY,
                ignoreElements: element => element === root || Boolean(element.closest?.(".lg-liquid-glass"))
              });
              if (!disposed && renderer) {
                renderer.updateSource(snapshot);
                schedule();
              }
            } catch (error) {
              console.warn("[liquid-glass] DOM backdrop capture failed. Cross-origin or unsupported content may be excluded.", error);
            } finally { capturing = false; }
          };
          await capture();
          timer = window.setInterval(capture, Math.max(150, Number(backdropCaptureInterval) || 250));
          window.addEventListener("scroll", capture, { passive: true, capture: true });
          window.addEventListener("resize", capture, { passive: true });
          root.__lgCaptureCleanup = () => {
            window.removeEventListener("scroll", capture, true);
            window.removeEventListener("resize", capture);
          };
          if (typeof MutationObserver !== "undefined") {
            mutationObserver = new MutationObserver(capture);
            mutationObserver.observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true });
          }
        } else if (typeof HTMLVideoElement !== "undefined" && textureSource instanceof HTMLVideoElement) {
          const updateVideo = () => {
            if (disposed) return;
            if (!textureSource.paused && textureSource.readyState >= 2) {
              try { renderer.updateSource(textureSource); schedule(); } catch {}
            }
            frame = requestAnimationFrame(updateVideo);
          };
          frame = requestAnimationFrame(updateVideo);
        }
      } catch (error) {
        console.warn("[liquid-glass] Renderer initialization failed.", error);
        setWebglFailed(true);
        setWebglReady(false);
      }
    };

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(schedule);
      resizeObserver.observe(root);
    }
    start();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      if (timer) clearInterval(timer);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      root.__lgCaptureCleanup?.();
      delete root.__lgCaptureCleanup;
      renderer?.dispose();
      scheduleRef.current = null;
      setWebglReady(false);
    };
  }, [source, mode, displacementScale, aberrationIntensity, saturation, lightIntensity,
    pointerStrength, opacity, interactive, edgeRefraction, ior, blurAmount, backdropCaptureInterval, captureScale]);

  const onPointerMove = event => {
    if (!interactive || reducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = [
      Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height))
    ];
    scheduleRef.current?.();
  };
  const canvasVisible = (mode === "webgl" || mode === "auto") && webglReady && !webglFailed;
  const rootStyle = {
    position: "relative", display: "inline-block", isolation: "isolate",
    overflow: "hidden", borderRadius: cornerRadius, padding,
    background: overLight ? "rgba(255,255,255,.24)" : "rgba(255,255,255,.085)",
    border: "1px solid rgba(255,255,255,.28)",
    boxShadow: "0 10px 36px rgba(0,0,0,.16), inset 0 1px 0 rgba(255,255,255,.38), inset 0 -1px 0 rgba(255,255,255,.12)",
    backdropFilter: "blur(" + blurAmount + "px) saturate(" + Math.round(saturation * 100) + "%)",
    WebkitBackdropFilter: "blur(" + blurAmount + "px) saturate(" + Math.round(saturation * 100) + "%)",
    transform: pressed && interactive && !reducedMotion ? "scale(" + (1 + Math.min(0.035, elasticity * 0.08)) + ")" : "scale(1)",
    transition: reducedMotion ? "none" : "transform 220ms cubic-bezier(.2,.8,.2,1)",
    ...style
  };
  return React.createElement("div", {
    ...rest, ref: rootRef, className: ("lg-liquid-glass " + className).trim(),
    style: rootStyle, onPointerMove,
    onPointerEnter: () => setPressed(true), onPointerLeave: () => setPressed(false),
    onClick, "data-renderer": canvasVisible ? "webgl-live-backdrop" : "css-fallback",
    "data-webgl-failed": webglFailed ? "true" : "false"
  },
  mode !== "css" && React.createElement("canvas", {
    ref: canvasRef, className: "lg-liquid-glass__canvas", "aria-hidden": "true",
    style: { opacity: canvasVisible ? opacity : 0 }
  }),
  React.createElement("div", { className: "lg-liquid-glass__content" }, children),
  React.createElement("span", { className: "lg-liquid-glass__shine", "aria-hidden": "true",
    style: { opacity: 0.35 + Math.min(0.45, lightIntensity * 0.15) } })
  );
}
export default LiquidGlass;
