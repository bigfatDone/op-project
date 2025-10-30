export interface wxBaseConfig {
  corpId?: string
  agentId?: string
  subAppCode?: string
}

export interface wxConfig extends wxBaseConfig {
  tpPlatform?: string
  appCode: string
  redirectURI: string
  state?: string
}
