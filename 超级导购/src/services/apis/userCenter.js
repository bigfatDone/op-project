import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 生成二维码
export const qrCodeCreate = ajax().post('/appcenter/anonymous/wx/ma/qrCode/create')

// 查询报备分页
export const reportPage = ajax().get('/personalcenter/report/page')

// 查询分配人
export const reportAssignee = ajax().get('/personalcenter/report/assignee')

// 分配报备
export const reportReassign = ajax().post('/personalcenter/report/reassign')

// cms列表
export const cmsList = ajax().post('/cms/anonymous/cms/dynamic/search?api=common-list')

// 产品目录查询
export const smallSampleFromES = ajax().post('/bffmall/anonymous/public/commodity/queryCommodityByPageFromES')

// 根据材料工艺编码查询案例
export const getCaseByMaterialCraft = ajax().post('/superguide/case/v2/getCaseByMaterialCraft')

// 小样板获取相关图片集合
export const getSimplePictureByParams = ajax().post('/cms/anonymous/getSimplePictureByParams')
