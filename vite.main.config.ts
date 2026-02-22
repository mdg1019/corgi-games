import { defineConfig } from "vite"
import { resolve } from "node:path"

export default defineConfig({
  build: {
    ssr: true,
    lib: {
      entry: resolve(__dirname, "electron/main.ts"),
      formats: ["cjs"],
      fileName: () => "index.cjs",
    },
    outDir: resolve(__dirname, "dist/main"),
    emptyOutDir: true,
    sourcemap: true,
    target: "node20",
    rollupOptions: {
      external: ["electron", /^node:/],
    },
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
})
