import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.js"],
  format: ["esm", "cjs"],
  dts: false,
  sourcemap: true,
  clean: true,
  splitting: false,
  external: ["react", "react-dom"],
  loader: { ".css": "copy" },
  outExtension({ format }) {
    return { js: format === "cjs" ? ".cjs" : ".js" };
  }
});