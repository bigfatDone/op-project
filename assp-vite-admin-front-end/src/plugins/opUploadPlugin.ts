import { OssUpload } from '@oppein-lib/op-upload'
import type { App } from 'vue'
import { getCookie } from '/@/utils/query'

interface UploadOptions {
  baseURL: string
  appCode: string
  subAppCode: string
  token: string
}

export default {
  install(app: App): void {
    const uploadOptions: UploadOptions = {
      baseURL: import.meta.env.VITE_APP_BASE_URL,
      appCode: 'ASSP',
      subAppCode: 'ASSPPC001',
      token: getCookie('Oauth2-AccessToken'),
    }

    const upload = new OssUpload(uploadOptions)
    app.config.globalProperties.$upload = upload
  },
}
