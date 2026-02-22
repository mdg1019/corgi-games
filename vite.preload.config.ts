import { defineConfig } from "vite"
import { resolve } from "node:path"

export default defineConfig({
  build: {
    ssr: true,
    lib: {
      entry: resolve(__dirname, "electron/preload.cts"),
      formats: ["cjs"],
      fileName: () => "index.cjs",
    },
    outDir: resolve(__dirname, "dist/preload"),
    emptyOutDir: true,
    sourcemap: true,
    target: "node20",
    rollupOptions: {
      external: ["electron", /^node:/],
    },
  },
})
