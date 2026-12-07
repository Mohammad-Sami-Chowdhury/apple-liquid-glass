# liquid-glass

An independent React liquid-glass component with a WebGL 2 refraction renderer and CSS fallback. Inspired by modern optical glass interfaces. **Not affiliated with, endorsed by, or an official Apple product.**

## Install
```bash
npm install liquid-glass
```
React 18 and 19 are peer dependencies. For Next.js App Router, import this component from a Client Component.

## Basic usage
```jsx
"use client";
import LiquidGlass from "liquid-glass";
import "liquid-glass/style.css";

export default function Example() {
  return <LiquidGlass cornerRadius={24} blurAmount={12}>
    <div style={{ padding: 24 }}><h2>Hello glass</h2><p>Any React children work here.</p></div>
  </LiquidGlass>;
}
```

## Enable WebGL refraction
Pass a loaded image, video, or canvas element as `source`. WebGL cannot sample arbitrary live DOM pixels.
```jsx
const image = new Image();
image.crossOrigin = "anonymous";
image.src = "/wallpaper.jpg";
// Wait for image.onload before rendering:
<LiquidGlass source={image} mode="webgl"><div>Glass content</div></LiquidGlass>
```
Cross-origin sources need permissive CORS headers. Without a source, CSS glass styling is used.

## Props
| Prop | Default | Purpose |
|---|---:|---|
| children | — | React children |
| source | undefined | Loaded HTMLImageElement, HTMLCanvasElement or HTMLVideoElement |
| mode | auto | auto, webgl, svg, css |
| displacementScale | 18 | Refraction strength |
| blurAmount | 12 | Backdrop blur in CSS pixels |
| saturation | 1.25 | Saturation multiplier |
| aberrationIntensity | 6 | RGB channel separation |
| elasticity | 0.15 | Reserved for future spring interaction |
| cornerRadius | 24 | Corner radius in pixels |
| lightIntensity | 1 | Highlight strength |
| pointerStrength | 0.7 | Pointer lens influence |
| opacity | 1 | WebGL source opacity |
| interactive | true | Enable pointer response |
| overLight | false | Light surface styling |
| fallback | css | Fallback preference |
| className, padding, style, onClick | — | Standard component customization |

## Current limitations
- WebGL refraction requires WebGL 2 and an explicit drawable texture source.
- Browsers do not permit arbitrary webpage DOM capture into WebGL; image/video CORS rules apply.
- `svg` currently selects the CSS-compatible fallback; full SVG displacement is planned.
- This is the initial 0.1.0 foundation and should be built and browser-tested before production use.

## Development
```bash
npm install
npm run build
```

## License
MIT.
