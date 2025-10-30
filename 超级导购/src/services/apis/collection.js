/*
 * @Description:
 * @Author: 邹应洋
 * @Email: zouyingyang@qq.com
 * @Date: 2022-09-28 10:39:51
 * @LastEditTime: 2022-09-28 10:40:44
 * @LastEditors: 邹应洋
 */

import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 获取收藏分类
export const getCollectCategory = ajax().get('/superguide/behavior/getCollectCategory')

// 行为分页查询 收藏列表
export const getBehaviorPage = ajax().post('/superguide/behavior/page')

// 	收藏置顶 取消置顶
export const topping = ajax().post('/superguide/behavior/topping')

// 反馈意见提交
export const feedback = ajax().post('/superguide/feedback/create')
