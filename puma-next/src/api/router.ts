import request from '/@/utils/request'
import {appCode} from "/@/config/app.config.ts";

export const getList = (params?: any) => {
  return request({
    url: '/router/getList',
    method: 'get',
    params,
  })
}

export const getAllMenu = () => {
  return request({
    url: '/assp-portal-eureka/sys/sysMenu/v1/getAllMenu?alias=front_menu',
    method: 'get',
  })
}

export const getUserMenuListByUserId = (userId: string) => {
  return request({
    url: `/ucenterapi/uc/internal/common/getUserMenuListByUserId?platformType=${appCode}&userId=${userId}`,
    method: 'get',
  })
}


export const getMenuListTree = (userId: string) => {
  return request({
    url: `/ucenterapi/uc/internal/menu/getMenuListTree`,
    method: 'post',
    data: {
      userId: userId,
      platformType: appCode
    }
  })
}
