/// <reference types="vite/client" />

declare global {
  interface Window {
    api?: {
      hello: () => string
      quit: () => Promise<void>
    }
  }
}
