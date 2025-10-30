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
  potentialCustomerId: ''
}

/**
 * 业务地图
 */
const businessMap = {
  potentialInfo: 'getPotentialCustomerDetail', // 服务号信息
  identityDetail: 'getIdentityDetail',
  labelListWxcp: 'findLabelListWxcp' // 企微标签
}

// 需要同步加载的数据内容
const awaitBusiness = ['potentialInfo']

// 客户类
class PotentialCustomer {
  /**
   * 构造函数
   * @param {Object} c 可传入参数与defaultParams一样
   */
  constructor(c) {
    this.params = Object.assign({}, defaultParams, c)
    this.potentialInfo = null
    this.identityDetail = null
    this.labelListWxcp = []
  }

  /**
   * 初始化实例
   * @param {Array<string} list 传入businessMap任意想要的key列表
   * @param {boolean} isReload 强制重新加载
   * @returns 返回初始化完成的实例
   */
  async init(list = ['potentialInfo'], isReload = false) {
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
  async getPotentialCustomerDetail() {
    const { potentialCustomerId } = this.params
    if (!potentialCustomerId) {
      return console.error('潜客ID不存在')
    }
    const { status, data, message } = await request('customer/potentialCustomerDetail', { potentialCustomerId })
    if (!status) {
      return Toast(message || '潜客信息加载失败')
    }
    this.potentialInfo = data
  }
  async getIdentityDetail() {
    const { identityId } = this.potentialInfo || {}
    if (!identityId) {
      return console.error('身份ID不存在')
    }
    const { status, data, message } = await request('customer/identityDetail', { identityId })
    if (!status) {
      return Toast(message || '获取用户身份信息-附带用户主体信息加载失败')
    }
    console.log('getIdentityDetail', data)
    this.identityDetail = data
    return data
  }
  // 查询客户企业微信标签
  async findLabelListWxcp() {
    const potentialInfo = this.potentialInfo || null
    if (!potentialInfo || !potentialInfo.openid) {
      // 判断是否有潜客、潜客是否有关联微信
      return
    }
    // 查询该导购给该客户打的企微标签。
    const { status, data } = await request(
      'customer/findLabelListWxcp',
      {
        userId: potentialInfo.userId, // 导购用户ID
        openId: potentialInfo.openid // 客户微信openId
      },
      { hasToast: false }
    )
    const list = (status && data) || []
    this.labelListWxcp = list.map((x, i) => ({ name: x, htmlKey: 'labelList2-' + i }))
  }

  // ----------- 获取信息 end -----------

  // ----------- 操作 start -----------
  async makePhoneCall() {
    makePhoneCallInServiceNo(this.potentialInfo)
  }
  // ----------- 操作 end -----------
}

export default PotentialCustomer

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
  autoFollowup({ type: 'potentialCustomer', action: 'tel', businessId: serviceNoInfo.id })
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
