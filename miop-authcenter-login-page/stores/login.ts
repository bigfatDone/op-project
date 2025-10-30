import { acceptHMRUpdate, defineStore } from 'pinia'
import type { LocationQuery } from 'vue-router'
import type { PersistStrategy } from 'pinia-plugin-persist'
import { fullPathByOSS } from '#imports'
import {NitroFetchOptions} from "nitropack";

export type LoginMode = 'account' | 'sms' | 'mobile' | 'qrcode'
type themeConfig = {
  particles?: string
  style?: string
  loginMode?: LoginMode[]
  miniProgram?: {
    appid: string
    envVersion: string
    path: string
    type: 'urlLink' | 'urlScheme'
  }
  floatList?: FloatItem[]
  version?: string
  errorCode?: {
    [code: string]: string
  }
}

type FloatItemPosition = {
  width: string
  height: string
  right: number
  top: number
}
interface FloatItem {
  img: string
  position: FloatItemPosition
}
interface Login {
  formMode: LoginMode
  qrcodeMode: boolean
  loginForms: [AccountForm, MobileForm, SmsForm]
  isRemember: boolean
  loginQuery: loginQuery | null
  clientConfig: themeConfig
}
interface AccountForm {
  type: 'account'
  account: string
  organization: string
}
interface SmsForm {
  type: 'sms'
  identifier: string
}
interface MobileForm {
  type: 'mobile'
  identifier: string
}
export interface CurrentLoginForm {
  account: string
  organization: string
  identifier: string
  credential: string
}
export type LoginForm = AccountForm | SmsForm | MobileForm
export interface loginQuery extends LocationQuery {
  AppCode: string
  SubAppCode: string
  response_type: string
  scope: string
  redirect_url: string
  client_redirect_uri: string
  client_id: string
  theme: string | null
  err_code: string | null
  identity_type: LoginMode | null
  state: string | null
}

export const useLoginStore = defineStore({
  id: 'login',
  state: (): Login => ({
    formMode: 'account',
    qrcodeMode: false,
    loginForms: [
      {
        type: 'account',
        account: '',
        organization: '',
      },
      {
        type: 'mobile',
        identifier: '',
      },
      {
        type: 'sms',
        identifier: '',
      },
    ],
    isRemember: false,
    loginQuery: null,
    clientConfig: {},
  }),
  getters: {
    cacheForm: (state) => state.loginForms.find((x) => x.type === state.formMode),
  },
  actions: {
    setMode(key: LoginMode) {
      this.formMode = key
    },
    changeQrcodeMode(val?: boolean) {
      this.qrcodeMode = val === undefined ? !this.qrcodeMode : val
    },
    cacheLoginForm(form: CurrentLoginForm) {
      if (this.formMode === 'account') {
        this.loginForms[0].account = form.account
        this.loginForms[0].organization = form.organization
      } else if (this.formMode === 'sms') {
        this.loginForms[2].identifier = form.identifier
      } else if (this.formMode === 'mobile') {
        this.loginForms[1].identifier = form.identifier
      }
    },
    setIsRemember(status: boolean) {
      this.isRemember = status
    },
    setLoginQuery(query: loginQuery) {
      // FIXME: 这里有个bug，由于授权网关会固定设置一个state=123456，如果业务系统链接里面也有state参数的话，这里的query会组成一个数组，导致后续的逻辑出错
      if (query.state && Array.isArray(query.state)) {
        query.state = query.state[0]
      }
      this.loginQuery = query
    },
    setSubAppCode(appCode: string, subAppCode: string) {
      if(!appCode || !subAppCode) {
        return
      }
      if(this.loginQuery) {
        this.loginQuery.AppCode = appCode
        this.loginQuery.SubAppCode = subAppCode
      } else {
        this.loginQuery = {
          AppCode: appCode,
          SubAppCode: subAppCode,
        } as loginQuery
      }
    },
    async getClientConfig() {
      if (this.loginQuery && this.loginQuery.theme) {
        const configRes = await $fetch<themeConfig>(fullPathByOSS(`theme/${this.loginQuery.theme}/config.json`), {
          method: 'get',
          cache: 'no-cache',
          headers: {
            Accept: 'application/json',
          },
        } as NitroFetchOptions<any>)
        if (configRes?.particles) {
          configRes.particles = fullPathByOSS(`theme/${this.loginQuery.theme}/${configRes.particles}`)
        }
        if (configRes?.style) {
          configRes.style = fullPathByOSS(`theme/${this.loginQuery.theme}/${configRes.style}`)
        }
        this.clientConfig = configRes
        return configRes
      }
    },
  },
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'loginType',
        // 此处 如果 在nuxt3中直接使用 localStorage 或 sessionStorage 会报一个错
        storage: process.client ? localStorage : null,
        paths: ['loginForms', 'isRemember', 'formMode', 'qrcodeMode'],
      },
      {
        key: 'loginQuery',
        // 此处 如果 在nuxt3中直接使用 localStorage 或 sessionStorage 会报一个错
        storage: process.client ? sessionStorage : null,
        paths: ['loginQuery', 'clientConfig'],
      },
    ] as PersistStrategy[],
  },
})

if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useLoginStore, import.meta.hot))
