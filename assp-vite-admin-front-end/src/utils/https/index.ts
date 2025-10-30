import { initServices, responseHandleNewsso } from '@oppein-component-plus/services'

initServices(import.meta.env.VITE_APP_ENV, 'ASSPPC001', {
  response: [...responseHandleNewsso],
})
