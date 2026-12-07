# liquid-glass

Independent React optical-glass component with WebGL2 refraction and automatic DOM backdrop snapshots. Not affiliated with Apple.

## Automatic backdrop (no source required)

~~~jsx
"use client";
import LiquidGlass from "liquid-glass";
import "liquid-glass/style.css";

export default function Example() {
  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(135deg,#172a46,#a34d72)", padding: 80 }}>
      <LiquidGlass mode="webgl" displacementScale={52} ior={1.45}
        edgeRefraction={1.8} aberrationIntensity={18} blurAmount={12}>
        <div style={{ padding: 28 }}>Automatic backdrop refraction</div>
      </LiquidGlass>
    </main>
  );
}
~~~

Omit source to enable automatic DOM backdrop capture. The component periodically snapshots the page behind it and ignores LiquidGlass elements to avoid recursive capture. Supply source only when intentionally refracting a specific image, canvas, or video.

## Capture limitations

Automatic mode uses html2canvas to rasterize the DOM behind the component. This is a best-effort DOM snapshot, not a browser-native compositor API. Complex filters, some CSS effects, cross-origin images, video, canvas, third-party iframes, and rapidly animated content may not be captured exactly. Frequent captures can be CPU/GPU intensive; increase backdropCaptureInterval or reduce captureScale on mobile. WebGL2 is required for optical refraction. This is an independent approximation, not Apple's proprietary implementation or a pixel-identical reproduction.

## License

MIT.
