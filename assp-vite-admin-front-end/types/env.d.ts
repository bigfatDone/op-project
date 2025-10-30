/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_UPDATE_TIME: string
  // 更多环境变量...
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface Window {
  opCollect: {
    setMtdsId: (event: string) => void
    init: (config: { appCode: string; subAppCode: string; eventType: string[] }) => void
    trackCustomerEvent: (event: { actionCode: string; trackId: string; [key: string]: any }) => void
  }
}
