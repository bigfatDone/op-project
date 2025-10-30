import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

//   荣誉墙&分页列表
export const honorWallPage = ajax().post('/mcs/honorWall/selectPage')

// 荣誉墙&详情
export const honorWallSelectInfo = ajax().get('/mcs/honorWall/selectInfo')

// 查询荣誉墙的所属事业线列表
export const honorBelongClassify = ajax().get('/mcs/honorWall/belongMarketClassify')

// 商场查询
export const getMarketList = ajax().get('/ucenterapi/uc/internal/market/getMarketPageListByCon')

// 商场查询
export const getOrgPageListByConToPost = ajax().post('/ucenterapi/internal/org/getOrgPageListByConToPost')
