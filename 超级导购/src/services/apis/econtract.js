/*
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-09-18 15:06:31
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-10-10 18:59:50
 * @FilePath: \sale-tool-frontend\src\services\apis\econtract.js
 */
import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 查询服务号下服务单列表
export const mtdsSelectOrderList = ajax().get('/crmecontract/econtract/selectOrderList')

// 保存客户电子合同
export const mtdsSaveEContract = ajax().post('/crmecontract/econtract/saveEcontract')

// 删除草稿
export const mtdsDeleteCustomerEcontract = ajax().post('/crmecontract/econtract/deleteCustomerEcontract')

// 查询电子合同签约记录列表
export const mtdsSelectEContractList = ajax().get('/crmecontract/econtract/selectEcontractList')

// 查询客户电子合同-草稿状态
export const mtdsSelectTempEContract = ajax().get('/crmecontract/econtract/selectTempEcontract')

// 查询客户电子合同-发起电子签约
export const mtdsStartEContractFlow = ajax().post('/crmecontract/econtract/startEcontractFlow')

// 获取私有文件临时访问链接
export const getPrivateSignedUrl = ajax().get('/crm/attachment/getPrivateSignedUrl')

// 查询客户电子合同-取消电子合同
export const mtdsCancelEContract = ajax().post('/crmecontract/econtract/cancelEcontract')

// 查询客户电子合同-发起作废协议签约
export const mtdsStartEContractInvalidFlow = ajax().post('/crmecontract/econtract/startEcontractInvalidFlow')

// 预览作废协议
export const mtdsPreviewEcontractInvalid = ajax().post('/crmecontract/econtract/previewEcontractInvalid')

// 查询客户电子合同-发起补充协议签约
export const mtdsStartEContractSupplementFlow = ajax().post('/crmecontract/econtract/startEcontractSupplementFlow')

// 企业信息-查询分页
export const selectOrganizePage = ajax().get('/crmecontract/organize/page')
