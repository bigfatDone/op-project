import { EnvMode } from '@src/types/envMode'
import { BaseURL } from './baseUrl'
import { selfAxios } from './selfAxios'
import { AxiosRequestConfig, AxiosDefaults, AxiosResponse } from 'axios'
import { innerIsRetry, useInterceptor } from 'axios-interceptor'
import { merge } from 'lodash-es'
import { Ref, ref } from 'vue-demi'
import { currentEnvMode } from '@src/utils/currentEnvMode'
import { DeepPartial } from '@src/types/utils'
/**
 * 初始化请求发起对象selfAxios
 * 1. 根据环境设置baseURL
 * 3. 设置post\patch\put的请求头'Content-Type': 'application/json'
 * 4. 使用以下拦截器
 * - get请求添加时间戳
 * - 默认请求去重，注意像获取雪花算法id的接口要在selfAxios发起的请求中传入_noDebounce:true来禁止去重
 * - 请求缓存，在selfAxios发起的请求中加入_cache:true参数来时接口响应数据得以缓存，用于在一个运行周期中不会变更的数据
 *    - 可以在请求中传入 _delCache?: (cacheMap: CacheMap) => void 用以在某个请求响应后删除缓存中的指定数据
 * @param arg
 */
export function initSelfAxios(arg: {
  envMode: EnvMode
  axiosDefaults?: DeepPartial<AxiosDefaults>
  isRetry?: (response: AxiosResponse<unknown, any>) => boolean
}) {
  const { envMode, axiosDefaults, isRetry } = arg
  currentEnvMode.value = envMode
  const baseURL = BaseURL[envMode]
  selfAxios.defaults.baseURL = baseURL
  // 使用拦截器
  const requestList: Ref<AxiosRequestConfig[]> = ref([])
  const { doRetry } = useInterceptor({
    axios: selfAxios,
    useCache: {
      isSuccess(v) {
        return v.status >= 200 && v.status < 300 && v.data.code === '100000'
      }
    },
    useDebounce: true,
    useTimestamp: true,
    useRetry: {
      isRetry
    },
    useChange: {
      requestListChange(configs) {
        requestList.value = configs
      }
    }
  })
  merge(selfAxios.defaults, axiosDefaults)
  return {
    requestList,
    doRetry
  }
}
