import Vue from 'vue'
const OpUI = require('@oppein/oppein-component').default;
import '@oppein/oppein-component/dist/oppein-component.css'
import {$env} from "@/helper";
let env = 'pro'
switch ($env.envType) {
  case 'development':
    env = 'uat'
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
  appCode: $env.AppCode,
  subAppCode: $env.SubAppCode,
})
