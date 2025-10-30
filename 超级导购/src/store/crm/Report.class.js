import { ShowInfo, Toast } from '@/utils/dialog'
import { request } from '@/services'
import { makePhoneCall } from '@/utils/uniapi'
import { USERINFO } from '@/utils/_var.js'
import Storage from '@/utils/storage.js'
// 初始化已存在与数据库的潜客客户
// 此文件用于处理 潜客高频的请求数据

/**
 * 默认参数
 */
const defaultParams = {
  reportId: '',
  telEncrypt: true
}

/**
 * 业务地图
 */
const businessMap = {
  reportInfo: 'getReportInfo' // 报备信息信息
}

// 需要同步加载的数据内容
const awaitBusiness = ['reportInfo']

// 客户类
class Report {
  /**
   * 构造函数
   * @param {Object} c 可传入参数与defaultParams一样
   */
  constructor(c) {
    this.params = Object.assign({}, defaultParams, c)
    this.reportInfo = null
  }

  /**
   * 初始化实例
   * @param {Array<string} list 传入businessMap任意想要的key列表
   * @param {boolean} isReload 强制重新加载
   * @returns 返回初始化完成的实例
   */
  async init(list = ['reportInfo'], isReload = false) {
    for (let i = 0; i < list.length; i++) {
      const fn = this[businessMap[list[i]]]
      // 防止多次重复加载。
      if ((isReload || !this[businessMap[list[i]] + 'Ready']) && typeof fn === 'function') {
        if (awaitBusiness.includes(list[i])) {
          await this[businessMap[list[i]]]()
        } else {
          this[businessMap[list[i]]]()
        }
        this[businessMap[list[i]] + 'Ready'] = true
      }
    }
    return this
  }

  // ----------- 获取信息 start -----------

  // 获取服务号详情
  async getReportInfo() {
    const { reportId, telEncrypt } = this.params
    if (!reportId) {
      return console.error('报备ID不存在')
    }
    const id = reportId
    const { status, data, message } = await request('customer/reportInfo', { id, telEncrypt })
    if (!status) {
      return Toast(message || '报备信息加载失败')
    }
    this.reportInfo = data
  }

  // ----------- 获取信息 end -----------

  // ----------- 操作 start -----------
  async makePhoneCall() {
    makePhoneCallInServiceNo(this.reportInfo)
  }
  // ----------- 操作 end -----------
}

export default Report

// ----------- 通用事件 start -----------

// 服务号拨打电话封装动作
export const makePhoneCallInServiceNo = async function (serviceNoInfo) {
  //  console.log('makePhoneCallInServiceNo')
  if (!serviceNoInfo) {
    return
  }
  const tel = serviceNoInfo.customerTel || serviceNoInfo.tel
  if (!tel) {
    return Toast('手机号码未填')
  }
  if (tel.includes('*')) {
    return Toast('当前号码已加密')
  }
  // if (!this.$u.test.mobile(tel)) {
  //   return Toast('当前号码格式不正确')
  // }
  makePhoneCall(tel)
  autoFollowup({ type: 'reportInfo', action: 'tel', businessId: serviceNoInfo.id })
  saveMtdsCustomerFollowUp(serviceNoInfo, '拨打电话')
  saveServiceActionLog(serviceNoInfo, '1')
}

// 自动跟进(前端埋点) tel：打电话;wx：发微信消息;sms：发短信
export const autoFollowup = async function ({ type, action, businessId }) {
  await request('customer/autoFollowup', {
    type,
    action,
    businessId
  })
}

// 检查是否超级裂变创建的服务号，如果是，则需要将跟进记录通知到他们。
export const saveMtdsCustomerFollowUp = async function (serviceNoInfo, type, note = '', attachments = '') {
  // 客户渠道登记记录校验是否存在
  const { status, data } = await request('customer/checkRecordIsExist', {
    crmServiceId: serviceNoInfo.serviceId,
    sourceChannel: '115311509' // 固定为超级裂变渠道
  })
  console.log('saveMtdsCustomerFollowUp-serviceNoInfo=====', serviceNoInfo, type, note, attachments)
  console.log('saveMtdsCustomerFollowUp-data====', data)
  const checkRecordIsExist = status && data
  if (checkRecordIsExist) {
    const params = {
      ucUserId: serviceNoInfo.userId,
      customerMobile: serviceNoInfo.customerTel || serviceNoInfo.tel,
      serviceNoId: serviceNoInfo.id,
      type, //  '拨打电话'
      note,
      attachments
    }
    // 消费者项目组-跟进记录表
    await request('customer/saveMtdsCustomerFollowUp', params)
    // 消费者项目组-跟进记录表-2 项目不同。
    await request('customer/saveMtdsCustomerFollowUp2', params)
  }
}

// 客户列表/详情-点击手机短信时新增员工操作记录 operation: 1=手机， 2=短信
export const saveServiceActionLog = async function (serviceNoInfo, operation) {
  const userInfo = Storage.getItem(USERINFO)
  await request('customer/saveServiceActionLog', {
    serviceId: serviceNoInfo.id,
    customerId: serviceNoInfo.mainCustomerId,
    operation: operation || '1',
    customerTel: serviceNoInfo.customerTel || serviceNoInfo.tel,
    employeeId: userInfo.id,
    employeeName: userInfo.name,
    sourceChannel: serviceNoInfo.sourceChannel,
    activityId: serviceNoInfo.activityId || '',
    serviceCreateDt: new Date().getTime()
  })
}
