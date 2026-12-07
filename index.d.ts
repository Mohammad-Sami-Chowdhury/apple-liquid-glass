import * as React from "react";

export type LiquidGlassMode = "auto" | "webgl" | "svg" | "css";
export type LiquidGlassSource = string | HTMLImageElement | HTMLCanvasElement | HTMLVideoElement;

export interface LiquidGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  /** Image URL or drawable image/canvas/video used as the optical scene texture. */
  source?: LiquidGlassSource;
  mode?: LiquidGlassMode;
  displacementScale?: number;
  blurAmount?: number;
  saturation?: number;
  aberrationIntensity?: number;
  elasticity?: number;
  cornerRadius?: number | string;
  lightIntensity?: number;
  pointerStrength?: number;
  edgeRefraction?: number;
  ior?: number;
  opacity?: number;
  interactive?: boolean;
  overLight?: boolean;
  fallback?: "css" | "svg";
  padding?: React.CSSProperties["padding"];
}

export declare function LiquidGlass(props: LiquidGlassProps): React.ReactElement;
declare const LiquidGlassDefault: typeof LiquidGlass;
export default LiquidGlassDefault;

export declare function createWebGLRenderer(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): {
  render(args: {
    width: number;
    height: number;
    pointer?: [number, number];
    props?: Record<string, number | boolean>;
  }): void;
  updateSource(source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement): void;
  dispose(): void;
};

export declare function useReducedMotion(): boolean;
