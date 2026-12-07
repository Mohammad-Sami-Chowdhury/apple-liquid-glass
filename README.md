# liquid-glass

An independent React optical-glass component with a WebGL2 refraction renderer and CSS/SVG fallback. Inspired by modern optical glass interfaces. Not affiliated with Apple.

## Install
```bash
npm install liquid-glass
```

## Quick start
```jsx
"use client";
import LiquidGlass from "liquid-glass";
import "liquid-glass/style.css";

export default function Example() {
  return (
    <LiquidGlass source="/wallpaper.jpg" mode="webgl"
      displacementScale={42} aberrationIntensity={12}
      edgeRefraction={1.4} blurAmount={14}>
      <div style={{ padding: 24 }}>Optical glass</div>
    </LiquidGlass>
  );
}
```

## Source texture is required for refraction
Pass an image URL, HTMLImageElement, HTMLCanvasElement, or HTMLVideoElement. The URL is loaded as an image. Cross-origin images must send permissive CORS headers. Without a source, the component intentionally renders CSS-only glass.

WebGL cannot directly sample arbitrary live DOM pixels. A supplied source is the scene texture; it is not an automatic screenshot of the page behind the component. For a live page backdrop, the application must provide a synchronized canvas/video capture or another explicit texture source.

## Props
| Prop | Default | Description |
|---|---:|---|
| source | undefined | URL, image, canvas, or video texture |
| mode | auto | auto, webgl, svg, css |
| displacementScale | 42 | Refraction displacement strength |
| aberrationIntensity | 12 | RGB channel separation |
| edgeRefraction | 1.4 | Edge/rim refraction contribution |
| ior | 1.33 | Index-of-refraction control (shader tuning parameter) |
| blurAmount | 14 | CSS backdrop blur |
| saturation | 1.25 | Color saturation |
| elasticity | 0.18 | Hover lift scale amount |
| cornerRadius | 28 | Corner radius |
| lightIntensity | 1.2 | Specular highlight strength |
| pointerStrength | 0.75 | Pointer-driven lens influence |
| opacity | 1 | Texture opacity |
| interactive | true | Pointer response |
| overLight | false | Light-surface styling |
| fallback | css | css or svg |

## Limitations
This is an independent approximation, not Apple's proprietary implementation or a pixel-identical reproduction. The WebGL renderer refracts the provided texture. It cannot capture arbitrary page DOM automatically, and cross-origin texture access follows browser CORS rules. SVG fallback uses a procedural displacement filter and is not physically equivalent to WebGL.

## Development
```bash
npm install
npm run build
npm run typecheck
```

## License
MIT.
