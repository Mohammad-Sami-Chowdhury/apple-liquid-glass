import * as React from "react";

export type LiquidGlassMode = "auto" | "webgl" | "svg" | "css";
export type LiquidGlassSource = HTMLImageElement | HTMLCanvasElement | HTMLVideoElement;

export interface LiquidGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  source?: LiquidGlassSource;
  mode?: LiquidGlassMode;
  displacementScale?: number;
  blurAmount?: number;
  saturation?: number;
  aberrationIntensity?: number;
  elasticity?: number;
  cornerRadius?: number;
  lightIntensity?: number;
  pointerStrength?: number;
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
  source: LiquidGlassSource
): {
  render(args: {
    width: number;
    height: number;
    pointer?: [number, number];
    props?: Record<string, number | boolean>;
  }): void;
  updateSource(source: LiquidGlassSource): void;
  dispose(): void;
};

export declare function useReducedMotion(): boolean;
