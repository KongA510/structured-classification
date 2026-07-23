/** Vite 客户端类型声明 */

/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

interface ImportMetaEnv {
  readonly VITE_USE_MOCK: string
  readonly VITE_ARAS_SERVER_URL: string
  readonly VITE_ARAS_DATABASE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
