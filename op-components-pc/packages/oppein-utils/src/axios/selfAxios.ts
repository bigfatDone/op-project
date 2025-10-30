import axios from 'axios'

/**
 * oppein-utils内部接口发起的请求对象
 * 虽然axios是基于 webApi 的，但是应该可以从外部改变 Adapter 来实现对所有系统的兼容
 */
export const selfAxios = axios.create()
