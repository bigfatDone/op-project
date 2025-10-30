export const appConfig: { [key: string]: string | number | boolean | Array<string> } = {
  appCode: import.meta.env.VITE_APP_APP_CODE,
  subAppCode: import.meta.env.VITE_APP_SUB_APP_CODE,
  usAppType: import.meta.env.VITE_APP_UC_APPTYPE,
  debug: import.meta.env.VITE_DEBUG,
  subAppPumaUrl: import.meta.env.VITE_APP_SUB_APP_PUMA,
}

export const {
  appCode,
  subAppCode, usAppType,
  debug,
  subAppPumaUrl,
} = appConfig;
