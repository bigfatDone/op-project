
import Vue from 'vue'
import EventTracking from "./init"
import env from '@/utils/env';
import { getSystemInfoSync } from '@/utils/uniapi';

const systemInfo = getSystemInfoSync()
Vue.use(EventTracking, {
  EventTrackingConfig: {
    appid: env.appid,
    appCode: env.appCode,
    subAppCode: env.subAppCode,
    platform: systemInfo?.uniPlatform || ''
  },
  baseUrl: env.gateway
})
