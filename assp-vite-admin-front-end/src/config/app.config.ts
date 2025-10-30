export const appConfig: { [key: string]: string | number | boolean | Array<string> } = {
  appCode: import.meta.env.VITE_APP_APP_CODE,
  subAppCode: import.meta.env.VITE_APP_SUB_APP_CODE,
  asspFrontUrl: import.meta.env.VITE_ASSP_FRONT_URL,
}

export const { appCode, subAppCode, asspFrontUrl } = appConfig
