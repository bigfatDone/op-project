import Vue from 'vue'
import OpUI from '@oppein/oppein-component'
import '@oppein/oppein-component/dist/oppein-component.css'

let env = 'pro'
switch (process.env.VUE_APP_ENV) {
  case 'development':
    env = 'uat'
    break
  case 'sit':
    env = 'sit'
    break
  case 'uat':
    env = 'uat'
    break
  case 'ver':
    env = 'ver'
    break
  case 'production':
    env = 'pro'
    break
}
Vue.use(OpUI, {
  env,
  appCode: process.env.VUE_APP_APP_CODE,
  subAppCode: process.env.VUE_APP_SUB_APP_CODE,
})
