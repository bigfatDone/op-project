import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

//  应用接入--查询
const GET_APP_ACCESS_LIST = ajax().post('/payment/config/client/pageFindByCriteria')
//  应用接入--修改
const EDIT_APP_ACCESS = ajax().put('/payment/config/client/modify')
//  应用接入--删除
const DELETE_APP_ACCESS = ajax().post('/payment/config/client/delete')
//  应用接入--新建
const ADD_APP_ACCESS = ajax().post('/payment/config/client/create')
//  支付渠道配置--修改
const MODIFY_PAY_CHANNEL = ajax().post('/payment/config/channel/modify')
//  支付渠道配置--创建
const ADD_PAY_CHANNEL = ajax().post('/payment/config/channel/create')
//  支付渠道配置--删除
const DELETE_PAY_CHANNEL = ajax().post('/payment/config/channel/delete')
//  支付渠道配置--查询
const GET_PAY_CHANNEL_LIST = ajax().post('/payment/config/channel/pageFindByCriteria')
//  支付渠道配置--绑定
const BIND_PAY_CHANNEL = ajax().post('/payment/config/channel/bind')

//  微信账单--查询商户号资金
const GET_WECHAT_ORDER_LIST = ajax().post('/payment/wx/download/getMerchantTransaction')
//  微信账单--查询微信交易账单记录
const GET_WECHAT_DEAL = ajax().post('/payment/wx/download/findWxTransactionBillingRecordList')
//  微信账单--查询微信资金账单记录
const GET_WECHAT_FUND = ajax().post('/payment/wx/download/findWxAccountBillingRecordList')
//  微信账单--微信交易账单导出
const EXPORT_WX_DEAL = ajax().setResponseType('blob').post('/payment/wx/download/exportWxTransactionBillingRecordList')
//  微信账单--微信资金账单导出
const EXPORT_WX_FUND = ajax().setResponseType('blob').post('/payment/wx/download/exportWxAccountBillingRecordList')

//  商户配置--修改
const EDIT_MERCHANT = ajax().post('/payment/config/merchant/modify')
//  商户配置--删除
const DELETE_MERCHANT = ajax().post('/payment/config/merchant/delete')
//  商户配置--新建
const ADD_MERCHANT = ajax().post('/payment/config/merchant/create')
//  商户配置--查询
const GET_MERCHANT_LIST = ajax().post('/payment/config/merchant/pageFindByCriteria')

//  企业红包查询
const GET_ENT_PAY_INFO = ajax().get('/payment/payapi/entPay/getByBussinessOrderNo')

//  支付订单查询
const GET_PAY_ORDER_INFO = ajax().get('/payment/payapi/payOrder/getByBussinessOrderNo')

//  退款订单查询
const GET_REFUND_ORDER_INFO = ajax().post('/payment/payapi/refundOrder/listRefundOrderQuery')

//  转账订单分页列表
const GET_TRANSFER_ORDER_LIST = ajax().post('/payment/transferOrder/page')

//  对账结果分页列表
const GET_RECONCILATION_PAGE_LIST = ajax().post('/payment/transferOrder/reconcilation/page')

//  UC 与K3库存组织、财务关系分页列表
const GET_UCK3OARELATION_PAGE_LIST = ajax().post('/finexchange/ucK3OaRelation/page')
const ADD_UCK3OARELATION = ajax().post('/finexchange/ucK3OaRelation/create')
const UPDATE_UCK3OARELATION = ajax().post('/finexchange/ucK3OaRelation/update')

//子商户分页列表
const GET_SPSUBMERCHANT_PAGE_LIST = ajax().post('/payment/spSubMerchant/page')
//新增子商户
const ADD_SUBMERCHANT = ajax().post('/payment/spSubMerchant/create')
const EDIT_SUBMERCHANT = ajax().post('/payment/spSubMerchant/update')

//银联订单列表
const GET_UNIONPAY_ORDER_PAGE_LIST = ajax().post('/payment/unionPay/trading/payOrder/searchPage')
//银联对账结果
const GET_UNIONPAY_RECONCILATION_PAGE_LIST = ajax().post('/payment/upReconcilation/result/page')
//银联签约列表
const GET_UNIONPAY_SIGNING_PAGE_LIST = ajax().post('/payment/unionPay/signing/page')
//银联签约信息详情
const GET_UNIONPAY_SIGNING_DETAIL = ajax().get('/payment/unionPay/:id/signing')

export default {
  getAppAccessList(params) {
    return new Promise((resolve, reject) => {
      request(GET_APP_ACCESS_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addAppAccess(params) {
    return new Promise((resolve, reject) => {
      request(ADD_APP_ACCESS, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  editAppAccess(params) {
    return new Promise((resolve, reject) => {
      request(EDIT_APP_ACCESS, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deleteAppAccess(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_APP_ACCESS, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getPayChannelList(params) {
    return new Promise((resolve, reject) => {
      request(GET_PAY_CHANNEL_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addPayChannel(params) {
    return new Promise((resolve, reject) => {
      request(ADD_PAY_CHANNEL, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyPayChannel(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_PAY_CHANNEL, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deletePayChannel(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_PAY_CHANNEL, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  bindPayChannel(params) {
    return new Promise((resolve, reject) => {
      request(BIND_PAY_CHANNEL, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getMerchantList(params) {
    return new Promise((resolve, reject) => {
      request(GET_MERCHANT_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getWechatOrderList(params) {
    return new Promise((resolve, reject) => {
      request(GET_WECHAT_ORDER_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getWechatDeal(params) {
    return new Promise((resolve, reject) => {
      request(GET_WECHAT_DEAL, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getWechatFund(params) {
    return new Promise((resolve, reject) => {
      request(GET_WECHAT_FUND, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  exportWxDeal(params) {
    return new Promise((resolve, reject) => {
      request(EXPORT_WX_DEAL, params).then((res) => {
        resolve(res)
      })
    })
  },
  exportWxFund(params) {
    return new Promise((resolve, reject) => {
      request(EXPORT_WX_FUND, params).then((res) => {
        resolve(res)
      })
    })
  },
  addMerchant(params) {
    return new Promise((resolve, reject) => {
      request(ADD_MERCHANT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  editMerchant(params) {
    return new Promise((resolve, reject) => {
      request(EDIT_MERCHANT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deleteMerchant(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_MERCHANT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getPayOrderInfo(params) {
    return new Promise((resolve, reject) => {
      request(GET_PAY_ORDER_INFO, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getEntPayInfo(params) {
    return new Promise((resolve, reject) => {
      request(GET_ENT_PAY_INFO, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getRefundOrderInfo(params) {
    return new Promise((resolve, reject) => {
      request(GET_REFUND_ORDER_INFO, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getTransferOrderList(params) {
    return new Promise((resolve, reject) => {
      request(GET_TRANSFER_ORDER_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getReconcilationListList(params) {
    return new Promise((resolve, reject) => {
      request(GET_RECONCILATION_PAGE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getUcK3OaRelationList(params) {
    return new Promise((resolve, reject) => {
      request(GET_UCK3OARELATION_PAGE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addUcK3OaRelation(params) {
    return new Promise((resolve, reject) => {
      request(ADD_UCK3OARELATION, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateUcK3OaRelation(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_UCK3OARELATION, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getSpSubMerchantList(params) {
    return new Promise((resolve, reject) => {
      request(GET_SPSUBMERCHANT_PAGE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addSubMerchant(params) {
    return new Promise((resolve, reject) => {
      request(ADD_SUBMERCHANT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  editSubMerchant(params) {
    return new Promise((resolve, reject) => {
      request(EDIT_SUBMERCHANT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getUnionPayOrderList(params) {
    return new Promise((resolve, reject) => {
      request(GET_UNIONPAY_ORDER_PAGE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getUnionPayReconcilationList(params) {
    return new Promise((resolve, reject) => {
      request(GET_UNIONPAY_RECONCILATION_PAGE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getUnionPaySigningList(params) {
    return new Promise((resolve, reject) => {
      request(GET_UNIONPAY_SIGNING_PAGE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getUnionPaySigningDetail(id) {
    return new Promise((resolve, reject) => {
      request(GET_UNIONPAY_SIGNING_DETAIL, {
        id: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
