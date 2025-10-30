import { ShowInfo, Toast } from '@/utils/dialog'
import { request } from '@/services'
import { makePhoneCall } from '@/utils/uniapi'
import { USERINFO } from '@/utils/_var.js'
import Storage from '@/utils/storage.js'
// 初始化已存在与数据库的客户
// 此文件用于处理 服务号高频的请求数据

/**
 * 默认参数
 */
const defaultParams = {
  customerId: '',
  serviceId: '',
  telEncrypt: true
}

/**
 * 业务地图
 */
const businessMap = {
  serviceNoInfo: 'getServiceNoInfo', // 服务号信息
  serviceOrderList: 'getServiceOrderList', // 服务号的服务单列表
  labelList: 'findLabelList', // 服务号的crm标签
  labelListWxcp: 'findLabelListWxcp', // 服务号的关联的潜客第一个的企微标签
  applyList: 'findApplyListForServiceId', // 服务号的申请列表
  houseInfo: 'selectServiceHouse', // 服务号的房屋需求信息
  serviceOrderSalesmanInfo: 'selectOrderReportPage', // 服务单关联的报备信息
  onlineServiceOrder: 'selectCrmByServiceId', // 获取电商订单详情
  hasNoDesignerOrder: 'getHasNoDesignerOrder' // 是否有未派尺的服务单
}

// 需要同步加载的数据内容
const awaitBusiness = ['serviceNoInfo', 'hasNoDesignerOrder', 'houseInfo']

// 客户类
class Customer {
  /**
   * 构造函数
   * @param {Object} c 可传入参数与defaultParams一样
   */
  constructor(c) {
    this.params = Object.assign({}, defaultParams, c)
    this.serviceNoInfo = null
    this.serviceOrderList = []
    this.labelList = []
    this.labelListFormat = []
    this.labelListWxcp = []
    this.houseInfo = null
    this.serviceOrderSalesmanInfo = []
    this.onlineServiceOrder = []
    this.applyList = []
    this.hasNoDesignerOrder = undefined
  }

  /**
   * 初始化实例
   * @param {Array<string} list 传入businessMap任意想要的key列表
   * @param {boolean} isReload 强制重新加载
   * @returns 返回初始化完成的实例
   */
  async init(list = ['serviceNoInfo'], isReload = false) {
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
  async getServiceNoInfo() {
    const { serviceId, telEncrypt } = this.params
    if (!serviceId) {
      return console.error('服务号ID不存在')
    }
    const { status, data, message } = await request('customer/selectCustomerService', {
      telEncrypt,
      serviceId
    })
    if (!status) {
      return Toast(message || '服务号信息加载失败')
    }
    this.serviceNoInfo = data
  }
  // 获取服务单列表
  async getServiceOrderList() {
    const { serviceId } = this.params
    if (!serviceId) {
      return console.error('服务号ID不存在')
    }
    const { status, data, message } = await request('customer/serviceOrderList', {
      serviceId,
      searchType: 'orderService'
    })
    if (!status) {
      // Toast(message || '服务单信息加载失败')
      return console.error(message || '服务单信息加载失败')
    }
    this.serviceOrderList = data
  }
  // 查询客户标签
  async findLabelList() {
    const { customerId } = this.params
    const { status, data } = await request('customer/findLabelList', { customerId })
    const listArr = (status && data) || []
    this.labelList = listArr
    this.labelListFormat = Array.prototype.concat.apply(
      [],
      listArr.map((x, i) => (x.labelList ? x.labelList.map((y, i2) => ({ ...y, htmlKey: 'labelList' + i + ',' + i2 })) : []))
    )
  }
  // 查询客户企业微信标签
  async findLabelListWxcp() {
    // 查询客户绑定的潜客第一个。
    const { customerId } = this.params
    const { status, data } = await request('customer/getPotentialCustomerBind', {
      businessId: customerId
    })
    const potentialInfo = (status && data) || null
    if (!potentialInfo || !potentialInfo.openid) {
      // 判断是否有潜客、潜客是否有关联微信
      return
    }
    // 查询该导购给该客户打的企微标签。
    const { status: status2, data: data2 } = await request(
      'customer/findLabelListWxcp',
      {
        userId: potentialInfo.userId, // 导购用户ID
        openId: potentialInfo.openid // 客户微信openId
      },
      { hasToast: false }
    )
    const list = (status2 && data2) || []
    this.labelListWxcp = list.map((x, i) => ({ name: x, htmlKey: 'labelList2-' + i }))
  }

  async selectServiceHouse() {
    const { serviceId } = this.params
    const { status, data } = await request('customer/selectServiceHouse', { serviceId })
    if (status && data) {
      this.houseInfo = {
        ...data,
        huxingStr:
          data.houseSpaceS || data.houseSpaceT || data.houseSpaceW
            ? (data.houseSpaceS || '0') + '室' + (data.houseSpaceT || '0') + '厅' + (data.houseSpaceW || '0') + '卫'
            : '未知'
      }
    }
  }
  async selectOrderReportPage() {
    await this.init(['serviceOrderList'])
    const { serviceId } = this.params
    const { status, data } = await request('customer/selectOrderReportPage', { serviceId })
    const list = status && data.records
    this.serviceOrderSalesmanInfo = list.map((x) => ({
      ...x,
      relationOrder: this.serviceOrderList.find((y) => y.id === x.orderId)
    }))
  }
  async selectCrmByServiceId() {
    const { serviceId } = this.params
    const { status, data } = await request('customer/selectCrmByServiceId', { serviceId })
    this.onlineServiceOrder = status && data
  }
  async findApplyListForServiceId() {
    const { serviceId } = this.params
    const { status, data } = await request('customer/findApplyListForServiceId', { relationServiceId: serviceId })
    const list = (status && data) || []
    this.applyList = list.map((x) => ({
      ...x,
      toggle: false,
      isNotDelete: true
    }))
  }

  // ----------- 获取信息 end -----------

  // ----------- 操作 start -----------
  async makePhoneCall() {
    makePhoneCallInServiceNo(this.serviceNoInfo)
  }

  // 判断是否有未分配设计师的服务单
  async getHasNoDesignerOrder() {
    const { serviceId } = this.params
    const { status, data } = await request('customer/hasNoDesignerOrder', { serviceId })
    this.hasNoDesignerOrder = (status && data) || false
    return this.hasNoDesignerOrder
  }

  // 跨商场带单校验
  async originateValidate() {
    const { serviceId } = this.params
    const { status, data } = await request('customer/originateValidate', { serviceNoId: serviceId })
    return status ? data || [] : []
  }

  // 一键建群
  async createGroup() {
    const { serviceId } = this.params
    creatTask(serviceId)
  }

  // ----------- 操作 end -----------
}

export default Customer

// ----------- 通用事件 start -----------

// 服务号拨打电话封装动作
export const makePhoneCallInServiceNo = async function (serviceNoInfo) {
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
  autoFollowup({ type: 'service', action: 'tel', businessId: serviceNoInfo.serviceId })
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
      ucUserId: serviceNoInfo.salesmanId,
      customerMobile: serviceNoInfo.customerTel || serviceNoInfo.tel,
      serviceNoId: serviceNoInfo.serviceId,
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
    serviceId: serviceNoInfo.serviceId,
    customerId: serviceNoInfo.customerId,
    operation: operation || '1',
    customerTel: serviceNoInfo.customerTel || serviceNoInfo.tel,
    employeeId: userInfo.id,
    employeeName: userInfo.name,
    sourceChannel: serviceNoInfo.sourceChannel,
    activityId: serviceNoInfo.activityId || '',
    serviceCreateDt: new Date().getTime()
  })
}

// 获取相关客户群信息（根据客户/潜客）
export const getBussinessGroupInfo = async function (bizId) {
  const { status, data, message } = await request('customer/createGroupInfoByserveId', { bizId }, { hasToast: false })
  if (status && data) {
    return data
  } else {
    ShowInfo('', message)
    console.error('获取业务群信息异常')
  }
}

// app端发送建群消息
export const sentMessageAboutCreatGroup = async function (bizId, title) {
  const { status, message } = await request('customer/sendCreateGroupInfo', { bizId }, { hasToast: false })
  if (status) {
    ShowInfo(title || '消息已发送', '请在企业微信上确认。')
  } else {
    ShowInfo('', message)
  }
}

// 按不同终端处理任务  app（发消息）  企业微信（建群）
export const creatTask = async function (bussinessId) {
  try {
    const res = await getBussinessGroupInfo(bussinessId)
    if (res) {
      sentMessageAboutCreatGroup(bussinessId, !res.groupId ? '已发起一键建群' : '已发起成员邀请')
    }
  } catch (err) {
    console.error(err, '获取微信客户信息异常')
  }
}
