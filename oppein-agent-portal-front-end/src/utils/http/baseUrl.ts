const CURRENT_ENV_PATH: {
  [x: string]: string | undefined
} = {
  apigateway: import.meta.env.VITE_API_GATEWAY,
  agentFront: import.meta.env.VITE_AGENT_FRONT,
  cdn: import.meta.env.VITE_APP_CDN,
  assp: import.meta.env.VITE_ASSP_URL,
  oppeinH5: 'https://h5.oppein.com',
}

export default CURRENT_ENV_PATH
