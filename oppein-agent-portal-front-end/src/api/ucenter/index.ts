import { post } from '@/utils/http'

// wfms字典
export const getWfmsDicByTypeKeys = (data: []) =>
  post('/assp-portal-eureka/sys/dataDict/v1/getByTypeKeys', data)
