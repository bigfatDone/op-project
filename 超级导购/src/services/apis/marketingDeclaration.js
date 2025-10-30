import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 报单分页查询
export const declarationList = ajax().get('/superguide/promotionMarket/page')

// 保存报单
export const saveDeclaration = ajax().post('/superguide/promotionMarket/save')

// 报单详情
export const declarationDetail = ajax().get('/superguide/promotionMarket/detailById')
