import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 获取当前用户名片
export const getBizcard = ajax().get('/superguide/bizcard')

// 	保存名片
export const setBizcard = ajax().post('/superguide/bizcard')

// 	更新名片
export const updateBizcard = ajax().patch('/superguide/bizcard')

// 	获取指定用户名片
export const getUserBizcard = ajax().get('/superguide/bizcard/{accountId}')

// 	关联案例/素材
export const addBizcardRelation = ajax().post('/superguide/bizcard/relation')

// 	取消关联案例/素材
export const removeBizcardRelation = ajax().delete('/superguide/bizcard/relation')

// 	排序案例/素材
export const sortBizcardRelation = ajax().post('/superguide/bizcard/sort')
