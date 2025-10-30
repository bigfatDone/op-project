<template>
  <view>
    <view class="customer-tabs">
      <u-transition :show="recordStatus">
        <view class="mask"></view>
      </u-transition>
      <view class="op-flex-1">
        <text class="tab" :class="{ active: tabsCurrent === 0 }" @click="changeTabs(0)">基本信息</text>
      </view>
      <view class="op-flex-1">
        <text class="tab" :class="{ active: tabsCurrent === 1 }" @click="changeTabs(1)">其他信息</text>
      </view>
    </view>
    <view class="customer-swiper">
      <view class="customer-swiper-item" :style="{ zIndex: !tabsCurrent ? 100 : 99 }">
        <BaseInfoPersonal ref="BaseInfoPersonal"></BaseInfoPersonal>
        <BaseInfoCasegory ref="BaseInfoCasegory"></BaseInfoCasegory>
        <BaseInfoRecord
          ref="BaseInfoRecord"
          :baseParams="params"
          :communityList="communityList"
          :mallIsWhitelist="mallIsWhitelist"
        ></BaseInfoRecord>
      </view>
      <view class="customer-swiper-item" :style="{ zIndex: !!tabsCurrent ? 100 : 99 }">
        <OtherInfoNeed ref="OtherInfoNeed"></OtherInfoNeed>
        <OtherInfoHouse ref="OtherInfoHouse"></OtherInfoHouse>
        <OtherInfoAttr ref="OtherInfoAttr"></OtherInfoAttr>
      </view>
    </view>
    <view class="submit-box op-p-lg">
      <u-transition :show="recordStatus">
        <view class="mask"></view>
      </u-transition>
      <view class="op-flex op-flex-xy-center">
        <view v-if="showRelevance" class="op-flex-1" @click="goToPage">
          <u-text text="关联已有客户" align="center" color="#4378ff"></u-text>
        </view>
        <view v-if="synchronizationPermission" class="op-flex-2 op-m-r-20 decoration-button" @click="synchronousSave('zhhome')">
          {{ query && query.serviceId ? '同步到臻惠家装' : '保存并同步臻惠家装' }}
        </view>
        <view class="op-flex-2 submit-button" @click="addCustomer">保存</view>
      </view>
    </view>
  </view>
</template>

<script>
import { isMobile } from '@/utils/validate'
import BaseInfoPersonal from './components/BaseInfoPersonal'
import BaseInfoCasegory from './components/BaseInfoCasegory'
import BaseInfoRecord from './components/BaseInfoRecord'
// import OtherInfo from './components/OtherInfo'
import OtherInfoNeed from './components/OtherInfoNeed'
import OtherInfoHouse from './components/OtherInfoHouse'
import OtherInfoAttr from './components/OtherInfoAttr'
import { deepClone, asyncdDelay } from '@/utils/tools'
import { Confirm, Alert } from '@/utils/dialog'
import { setPageTitle } from '@/utils/uniapi'
import { mapGetters, mapActions } from 'vuex'
import Customer from '@/store/crm/Customer.class.js'
import env from '@/utils/env'

// 信息卡需要加载的内容
const InfoCardBusiness = ['serviceNoInfo', 'serviceOrderList', 'houseInfo']

export default {
  components: {
    BaseInfoPersonal,
    BaseInfoCasegory,
    BaseInfoRecord,
    OtherInfoNeed,
    OtherInfoHouse,
    OtherInfoAttr
  },
  data() {
    return {
      tabsCurrent: 0,
      tabs: [
        {
          title: '基本信息'
        },
        {
          title: '其他信息'
        }
      ],
      dicObj: {},
      query: {},
      showRelevance: false,
      projectIntroduceChargeOffId: '', // 工地报名详情ID
      customerVerifyRepeat: false, // 是否重复建档
      recordStatus: false, // 录音状态
      currentTab: '', // 当前tab
      params: {
        workflowType: '', //流程类型
        activityIds: [],
        brandCategoryList: [],
        potentialCustomerId: '', // 潜客ID
        serviceId: '', // 服务号ID
        customerId: '', // 客户ID
        // 基本个人信息
        name: '', // 客户姓名
        tel: '', // 客户手机号码
        region: '', // 行政区划
        address: '', // 详细地址
        phone: '', // 座机/短号
        birthday: '', // 生日
        age: '', // 年龄
        professional: '', // 职业
        ageName: '', // 年龄
        professionalTxt: '', // 年龄
        sex: '', // 性别
        otherContact: '', // 第二联系方式
        weixin: '', // 微信号
        qq: '', // QQ
        remark: '', // 备注
        attachments: [], // 手绘图,语音备注
        audioAttachments: [], // 语音备注
        // 建档信息
        customerSource: 'customer_source_zrjd', // 客户来源
        customerSourceNotes: '', //客户来源备注
        favourablePackageList: [], // 客户分类
        activityCard: '', // 活动卡
        agentTag: '', // 商场自定义标签
        arriveDt: '', // 进店时间
        createLabel: '', // 二次建档标签
        salesman: '', // 导购名称
        salesmanId: '', // 导购id
        reportUserId: '', // 报备员id
        reportUser: '', // 报备员名称
        // registerDt: '', // 报备时间
        thirdRefererName: '', // 第三方推荐人
        thirdRefereeId: '', // 第三方推荐人id
        thirdCompanyName: '', // 第三方公司
        projectBagList: [], // 拎包项目
        zgjProjectDecorateList: [], // 装管家关联项目
        introductOrderMode: '', // 带单方式
        introduceCustomerName: '', // 老介新推荐人名称
        introduceCustomerId: '', // 老介新推荐人id
        activityList: [], // 营销活动
        status: '',
        createFlag: 'normal_superguide',
        baobeiStatusName: '', // 是否已报备
        sourceChannel: '', // 企业合作渠道来源code
        sourceChannelText: '', // 企业合作渠道来源 文本 只用于显示
        secondCustomerSource: '', // 二级客户来源
        projectDecorateList: [], // 装企关联项目
        // 需求信息
        customerBudget: '', // 客户预算
        customerRank: '', // 是否星标
        arriveStatus: '', // 是否已进店
        hasKnowOppein: '', // 是否了解欧派
        // 房屋信息
        serviceHouseInfo: {
          id: '', // 服务号ID
          hasDelivered: '', // 是否已交房
          houseStatus: '', // 房屋状态
          houseStatusTwo: '', // 房屋状态二级
          gardenType: '', // 楼盘类型
          houseSpaceS: '', // 室
          houseSpaceT: '', // 厅
          houseSpaceW: '', // 卫
          houseSpaceC: '', // 厨房
          houseSpaceY: '', // 阳台
          houseDecorationStyle: '', // 产品风格
          houseWholeStyle: '', // 全屋系列
          houseFamily: '', // 家庭成员
          deliveredDt: '' // 交房日期，精确到年月。未交房时显示。
        },
        hasDelivered: '', // 是否已交房
        houseStatus: '', // 房屋状态
        houseStatusTwo: '', // 房屋状态二级
        gardenType: '', // 楼盘类型
        houseSpaceS: '', // 室
        houseSpaceT: '', // 厅
        houseSpaceW: '', // 卫
        houseDecorationStyle: '', // 产品风格
        houseWholeStyle: '', // 全屋系列
        houseFamily: '', // 家庭成员
        deliveredDt: '', // 交房日期，精确到年月。未交房时显示。
        communityList: [],
        instructorsList: [],
        coordinate: '', //经度与维度用逗号,分隔
        subsidyType: ''
      },
      communityList: [],
      originInstructorsId: '',
      showSaveAndSyncBtn: false,
      synchronizationPermission: false,
      scene: '', // 场景
      businessSource: '', // 业务来源
      reportProjectList: [] // 报备项目
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'customerInfo', 'userMenuPermission']),
    serviceNoInfo() {
      return this.customerInfo && this.customerInfo.serviceNoInfo
    },
    houseInfo() {
      return this.customerInfo && this.customerInfo.houseInfo
    },
    serviceOrderList() {
      return this.customerInfo && this.customerInfo.serviceOrderList
    },
    isDirectly() {
      return this.mallIsWhitelist
      // return ['S010430', 'S003116', 'S000044'].includes(this.userInfo?.orgNo)
    },
    communityName() {
      const communityList = this.communityList || []
      let community = {}
      if (communityList.length && this.params?.communityList.length) {
        community = communityList.find((item) => {
          return item.id === this.params.communityList[0]['businessId']
        })
      }
      return community ? community.name : ''
    },
    activityValid() {
      // const codeList =
      //   Array.from(new Set(this.userInfo.belongMarketClassifyList.map(({ belongMarketClassify }) => belongMarketClassify))) || []
      // if (codeList.length === 1 && codeList.includes('OB-OBL1')) {
      //   return true
      // }
      return false
    },
    isRequireProject() {
      return !['S003116', 'S000044', 'S013412', 'S005733'].includes(this.userInfo.orgNo)
    }
  },
  destroyed() {
    uni.$off('judgeSelectDecorate') // 是否选择了装修品类监听
    uni.$off('zgjProjectDecorate') // 装管家监听取值
    uni.$off('updateParams')
    uni.$off('customerVerifyRepeat')
    uni.$off('createLabel')
  },
  methods: {
    ...mapActions(['getListMenuByAccount', 'checkUserMenuToPost']),
    async pilotMallWhitelist() {
      const res = await this.$http('customer/checkWhitelist', {
        businessType: 'mtds_customer_cell_check',
        businessId: this.userInfo.orgNo
      })
      this.mallIsWhitelist = res.data
    },
    async getSynchronizationPermission() {
      await this.checkUserMenuToPost({
        permission: ['app/serviceNo_synchronization']
      })
      this.synchronizationPermission = this.userMenuPermission['app/serviceNo_synchronization']
    },
    changeTabs(current) {
      this.tabsCurrent = current
    },
    swiperChange(e) {
      this.tabsCurrent = e.detail.current
    },
    // 参数校验
    async validateParams() {
      let validate = false
      const patter1 = /^((0\d{2,3}-\d{7,8})|(1[3456789]\d{9}))$/
      const patter2 = /^[0-9]{1,}$/
      const addressReg = /[^a-z0-9()_\-\u4e00-\u9fa5]+/gi
      // 过滤是否选择了装修品类
      const judgeSelectDecorate = this.params.brandCategoryList.some((item) => {
        if (item.category.indexOf('_zhuangxiu') > -1) {
          return true
        }
        return false
      })
      if (!this.params.name) {
        uni.showToast({ title: '姓名不能为空', mask: true, icon: 'none' })
      } else if (this.params.tel && !isMobile(this.params.tel) && !this.params.tel.includes('****')) {
        uni.showToast({ title: '手机号码格式不正确', mask: true, icon: 'none' })
      } else if (this.params.phone && !patter1.test(this.params.phone)) {
        uni.showToast({ title: '座机/短号限制属于20位数字或-', mask: true, icon: 'none' })
      } else if (this.params.tel && this.params.tel === this.params.otherContact) {
        uni.showToast({ title: '第二联系方式不能与手机号码相同', mask: true, icon: 'none' })
      } else if (!this.params.brandCategoryList.length) {
        uni.showToast({ title: '请选择品牌品类', mask: true, icon: 'none' })
      } else if (!this.params.customerSource) {
        uni.showToast({ title: '请选择客户来源', mask: true, icon: 'none' })
      } else if (this.activityValid && !this.params.activityIds.length) {
        uni.showToast({ title: '营销活动必填', mask: true, icon: 'none' })
      } else if (judgeSelectDecorate && this.isRequireProject && !this.params.zgjProjectDecorateList.length) {
        uni.showToast({ title: '请选择关联项目', mask: true, icon: 'none' })
      } else if (
        this.isDirectly &&
        this.params.serviceId &&
        this.params.instructorsList.length &&
        this.params.instructorsList[0]['businessId'] !== this.originInstructorsId
      ) {
        const {
          status,
          data = [],
          message
        } = await this.$http('customer/productionOrderQueryQueryList', { serviceId: this.params.serviceId })
        if (!status) {
          uni.showToast({ title: message || '获取订单传单数据失败', mask: true, icon: 'none' })
          validate = false
        }
        // 是否有5月14日前下的单
        const date514 = new Date('2024-05-14 00:00:00').getTime()
        const has514BeforeOrder = data.some((item) => {
          if (item.firstSyncDt < date514) {
            return true
          }
          return false
        })
        const isHandbill = data.some((item) => {
          if (+item.status >= 1000) {
            return true
          }
          return false
        })
        if (isHandbill && !has514BeforeOrder) {
          uni.showToast({ title: '已存在订单传单不可修改点将', mask: true, icon: 'none' })
          validate = false
        }
      } else if (this.isDirectly && !this.params.communityList.length) {
        uni.showToast({ title: '请选择小区', mask: true, icon: 'none' })
      } else if (this.isDirectly && this.params.communityList.length && this.params.address.indexOf(this.communityName) === -1) {
        uni.showModal({
          content: '当前客户详细地址与小区不匹配，需修改详细地址的小区名称',
          showCancel: false,
          confirmText: '好的'
        })
      } else if (this.customerVerifyRepeat && !this.params.createLabel) {
        uni.showToast({ title: '请选择建档标签', mask: true, icon: 'none' })
      } else if (this.params.customerSource === 'enterprise_cooperation' && !this.params.sourceChannel) {
        uni.showToast({ title: '请选择渠道来源(企业合作)', mask: true, icon: 'none' })
      } else if (this.params.customerSource === 'customer_source_zyzzqd' && !this.params.secondCustomerSource) {
        uni.showToast({ title: '请选择二级客户来源', mask: true, icon: 'none' })
      } else if (this.params.customerSource === 'customer_source_lbkh' && !this.params.projectBagList.length) {
        uni.showToast({ title: '请选择关联拎包项目', mask: true, icon: 'none' })
      } else if (this.params.sourceChannel === '104329' && !this.params.projectDecorateList.length) {
        // 渠道来源为装企报备时必关联
        uni.showToast({ title: '请选择关联项目(装企报备)', mask: true, icon: 'none' })
      } else if (patter2.exec(this.params.address)) {
        uni.showToast({ title: '请填写正确的客户地址', mask: true, icon: 'none' })
      } else if (addressReg.exec(this.params.address)) {
        uni.showToast({ title: '详细地址不能包含特殊字符', mask: true, icon: 'none' })
      } else if (
        (this.params.customerSource === 'customer_source_zjhz' || this.params.customerSource === 'customer_source_zqng') &&
        !this.params.reportProjectList.length
      ) {
        uni.showToast({ title: '请选择报备项目', mask: true, icon: 'none' })
      } else {
        validate = true
      }
      // 创建客户接口新增参数工地报名ID(registrationId),扫码核销场景进入的必传
      if (this.projectIntroduceChargeOffId) {
        this.params.registrationId = this.projectIntroduceChargeOffId
      }
      return validate
    },

    synchronousSave(scene) {
      if (this.query.serviceId) {
        this.saveAndSync()
      } else {
        this.addCustomer(scene)
      }
    },
    popUpOpen(serviceId) {
      Alert(
        `装修客户已同步创建，是否复制链接到浏览器查看？`,
        () => {
          this.$http(
            'customer/selectCustomerService',
            {
              telEncrypt: false,
              serviceId: serviceId
            },
            { hasToast: true, loading: '正在复制' }
          ).then((result) => {
            console.log(7666878, result)
            if (!result.status) {
              return
            }
            const find =
              result.data &&
              result.data.relationBusinessList &&
              result.data.relationBusinessList.find((e) => e.businessType === 'zhhome_decoration_project')
            if (find?.businessId) {
              let fileLink = ''
              if (env.nodeEnvType === 'PRO') {
                fileLink = `https://ai.oppein.com/super-decoration/#/pages-common/h5/publish?customerId=${find?.businessId}`
              } else {
                fileLink = `https://aiuat.oppein.com/super-decoration/#/pages-common/h5/publish?customerId=${find?.businessId}`
              }
              this.$copyText(fileLink)
              setTimeout(() => {
                uni.navigateBack()
              }, 500)
            }
          })
        },
        '点击复制'
      )
    },
    // 同步到臻惠家装
    async saveAndSync() {
      await this.addCustomer()
      uni.showLoading({ mask: true, title: '同步中...' })
      setTimeout(() => {
        this.$http('common/getSyncZhHome', { serviceId: this.query.serviceId })
          .catch((err) => {})
          .then((res) => {
            console.log(7878, res)
            uni.hideLoading()
            if (!res.status) {
              return
            }
            this.popUpOpen(this.query.serviceId)
          })
      }, 500)
    },
    async addCustomer(scene) {
      if (!(await this.validateParams())) {
        return
      }
      if (this.params.tel) {
        this.saveServiceNo(scene)
        return
      }
      scene = scene || this.scene

      uni.showModal({
        title: '重要提示',
        content: '当前档案没有填写手机号，请确认是否保存？档案保存后，客户信息将出现在潜客列表，请于潜客列表进行客户跟进。',
        cancelText: '取消',
        confirmText: '确认',
        complete: async (res) => {
          if (res.confirm) {
            this.saveServiceNo(scene)
          }
        }
      })
    },
    async saveServiceNo(scene) {
      uni.showLoading({ mask: true, title: '保存中...' })
      try {
        const params = deepClone(this.params)
        if (params.audioAttachments && params.audioAttachments.length) {
          params.attachments = params.attachments.concat(params.audioAttachments)
        }
        if (!params.createFlag) {
          params.createFlag = 'normal_superguide'
        }
        params?.serviceHouseInfo &&
          Object.keys(params.serviceHouseInfo).forEach((key) => {
            params.serviceHouseInfo[key] = params[key]
            delete params[key]
          })
        delete params.audioAttachments
        if (this.query.workflowType) {
          params.workflowType = this.query.workflowType
        }
        if (scene === 'zhhome') {
          params.scene = scene
        }
        const { status, data, message } = await this.$http(
          this.query.serviceId ? 'customer/updateCustomerService' : 'customer/createCustomerService',
          params,
          { hasToast: false }
        )
        console.log(777, data, message, params)
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '新增建档失败')
          uni.hideLoading()
          return
        }
        uni.showToast({
          mask: true,
          duration: 2000,
          title: message,
          icon: 'none'
        })
        if (scene === 'zhhome' && !this.query.serviceId) {
          this.popUpOpen(data.serviceId)
          setTimeout(async () => {
            uni.hideLoading()
            if (!this.params.tel) {
              uni.$emit('refreshCustomer', { tabIndex: 1, params: { orderBy: 'createDt' } })
            } else {
              uni.$emit('refreshCustomer', { tabIndex: this.currentTab === 'serviceNo' ? 0 : 2, params: { orderBy: 'createDt' } })
            }
          }, 2000)
        } else if (this.businessSource === 'bringOrder') {
          setTimeout(async () => {
            uni.hideLoading()
            uni.$emit('refreshBroker', { tabType: 'bringOrder' })
            uni.navigateBack()
          }, 2000)
        } else {
          setTimeout(async () => {
            uni.hideLoading()
            if (!this.params.tel) {
              uni.$emit('refreshCustomer', { tabIndex: 1, params: { orderBy: 'createDt' } })
            } else {
              uni.$emit('refreshCustomer', { tabIndex: this.currentTab === 'serviceNo' ? 0 : 2, params: { orderBy: 'createDt' } })
              // 首次建档：如果有填写完成客户详细地址，保存建档以后弹窗提示用户是否立即派，否则直接保存成（仅限新流程列表建）
              if (this.query.workflowType === 'workflow_orderType_design' && !this.query.serviceId && this.params.address) {
                const paichiPermission = await this.getListMenuByAccount({
                  menuPermission: 'app_serviceNo_fenpei',
                  treeFlag: false,
                  filterRangeFlag: false
                })
                if (!paichiPermission.length) {
                  uni.navigateBack()
                  return
                }
                Confirm({
                  title: '提示',
                  content: `客户建档已完成，是否立即进行派尺?`,
                  confirm: async () => {
                    const { customerId } = data
                    const params = {
                      workflowOrderType: 'workflow_orderType_design',
                      customerId
                    }
                    this.$jumpTo({ name: 'assign-designer', params, type: 'redirectTo' })
                  },
                  cancel: () => {
                    uni.navigateBack()
                  }
                })
                return
              }
            }
            uni.navigateBack()
          }, 2000)
        }
      } catch (error) {
        uni.hideLoading()
        throw new Error(error)
      }
    },
    async getCommunityList() {
      const { status, data } = await this.$http('customer/getCommunityPage', {
        orgId: this.userInfo?.orgId,
        pageNo: 1,
        pageSize: 1000,
        name: ''
      })
      if (!status) {
        return false
      }
      this.communityList = data?.records || []
    },
    goToPage() {
      const item = this.query?.potentialQuery ? JSON.parse(this.query?.potentialQuery) : {}
      const callback = 'on-potential-list-add-selector-customer'
      uni.$off(callback)
      uni.$once(callback, async (rs) => {
        if (rs && rs.selectDataList && rs.selectDataList[0]) {
          const customer = rs.selectDataList[0]
          await asyncdDelay(200)
          Confirm({
            title: '提示',
            content: `确定将潜客[${item.nickName}]关联到客户[${customer.customerName}]下?`,
            confirm: async () => {
              const params = {
                id: item.id,
                customerId: customer.customerId
              }
              const { status, message } = await this.$http('customer/potentialCustomerBind', params)
              if (status) {
                this.$Toast('关联成功')
                setTimeout(() => {
                  uni.navigateBack({
                    delta: 2
                  })
                }, 1000)

                uni.$emit('refreshCustomer', { tabIndex: 0 })
              } else {
                this.$Toast(message, '关联失败')
              }
            }
          })
        }
      })
      this.$jumpTo({
        name: 'choose-customer',
        params: {
          autoBack: 'choose-customer',
          // model: 'single',
          // hideTabs: 'potential',
          potentialPhone: item.tel,
          potentialCustomerId: item.id,
          showTab: false,
          callback
        }
      })
    }
  },
  async onLoad(query) {
    this.getSynchronizationPermission()
    await this.pilotMallWhitelist()
    uni.$on('judgeSelectDecorate', (status) => {
      this.showSaveAndSyncBtn = status
    })
    Object.keys(query).forEach((item) => {
      this.query[item] = query[item] === 'null' ? '' : query[item]
    })
    this.projectIntroduceChargeOffId = query?.projectIntroduceChargeOffId // 工地报名详情ID
    this.showRelevance = query?.showRelevance
    this.currentTab = query?.currentTab || 'serviceNo'
    this.isDirectly && this.getCommunityList()
    this.scene = query?.scene
    this.businessSource = query?.businessSource
    // 添加客户时传入潜客id会自动默认把潜客的手机号、客户来源和渠道来源带入到建档页面（手机号无，则为空，渠道来源不显示），手机号可手动编辑，客户来源可编辑
    if (query.potentialCustomerId) {
      const { status, data: potentialInfo } = await this.$http('customer/potentialCustomerExpandInfo', {
        potentialCustomerId: query.potentialCustomerId
      })
      if (!status) {
        this.$Toast('潜客信息加载失败')
      } else {
        Object.keys(this.params).forEach((key) => {
          this.params[key] = potentialInfo[key]
        })
        this.params.audioAttachments = this.params.attachments.filter((item) => item.fileType !== 'picture')
        this.params.attachments = this.params.attachments.filter((item) => item.fileType === 'picture')
        this.params.potentialCustomerId = query.potentialCustomerId
        this.params.houseFamily = this.params?.serviceHouseInfo?.houseFamily
        if (!this.params.customerSource) {
          this.params.customerSource = 'customer_source_zrjd'
        }
        this.$nextTick(() => {
          this.$refs.BaseInfoPersonal.initData(this.params)
          this.$refs.BaseInfoCasegory.initData(this.params.brandCategoryList)
          this.$refs.BaseInfoRecord.initData(this.params)
          this.$refs.OtherInfoNeed.initData(this.params)
          this.$refs.OtherInfoHouse.initData(this.params.serviceHouseInfo)
          this.$refs.OtherInfoAttr.initData(this.params.attachments)
        })
      }
    } else if (query.serviceId && query.customerId) {
      setPageTitle('编辑服务号')
      const customer = new Customer({
        serviceId: query.serviceId,
        customerId: query.customerId,
        telEncrypt: false
      })
      await customer.init(InfoCardBusiness)
      // 将页面初始化的服务号信息存入store
      this.$store.commit('visitCustomer', customer)
      this.$nextTick(() => {
        Object.keys(this.params).forEach((key) => {
          if (this.serviceNoInfo[key] !== undefined && this.serviceNoInfo[key] !== null) {
            this.params[key] = this.serviceNoInfo[key]
          }
        })
        if (this.serviceNoInfo?.relationBusinessList && this.serviceNoInfo?.relationBusinessList.length) {
          this.params.favourablePackageList = this.serviceNoInfo.relationBusinessList.filter(
            (item) => item.businessType === 'favourable_package'
          )
          this.params.zgjProjectDecorateList = this.serviceNoInfo.relationBusinessList.filter(
            (item) => item.businessType === 'zgj_decoration_project'
          )
          this.params.communityList = this.serviceNoInfo.relationBusinessList.filter((item) => {
            if (item.businessType === 'community') {
              return true
            }
            return false
          })
          this.params.instructorsList = this.serviceNoInfo.relationBusinessList.filter((item) => {
            if (item.businessType === 'instructors') {
              this.originInstructorsId = item.businessId
              return true
            }
            return false
          })
          this.params.reportProjectList = this.serviceNoInfo.relationBusinessList.filter((item) => {
            if (item.businessType === 'report_project') {
              return true
            }
            return false
          })
        }

        this.params.subsidyType = this.serviceNoInfo.subsidyType
        this.params.audioAttachments = this.params.attachments.filter((item) => item.fileType !== 'picture')
        this.params.attachments = this.params.attachments.filter((item) => item.fileType === 'picture')
        this.params.houseFamily = this.houseInfo?.houseFamily
        this.$refs.BaseInfoPersonal.initData(this.params, 'edit')
        this.$refs.BaseInfoCasegory.initData(this.params.brandCategoryList)
        this.$refs.BaseInfoRecord.initData(this.params)
        this.$refs.OtherInfoNeed.initData(this.params)
        this.$refs.OtherInfoHouse.initData(this.houseInfo)
        this.$refs.OtherInfoAttr.initData(this.params.attachments)
      })
      // 工地报名核销场景
    } else if (query?.projectIntroduceChargeOffId) {
      const { status, data } = await this.$http('decoration/registrationGetById', { id: query.projectIntroduceChargeOffId })
      if (!status) {
        this.$Toast('获取工地信息失败')
        return
      }

      this.$refs.BaseInfoPersonal.initData({
        name: data.customerName,
        tel: data.customerTel,
        address: data.address,
        addressLat: data.addressLat,
        addressLng: data.addressLng,
        region: data.region,
        regionName: data.regionName,
        projectIntroduceChargeOffId: query.projectIntroduceChargeOffId
      })
      this.$refs.BaseInfoCasegory.initData()
      this.$refs.BaseInfoRecord.initData({
        customerSource: 'customer_source_gdbm',
        activityList: [],
        projectIntroduceChargeOffId: query.projectIntroduceChargeOffId
      })
      this.$refs.OtherInfoNeed.initData()
      this.$refs.OtherInfoHouse.initData()
    } else {
      this.$nextTick(() => {
        this.$refs.BaseInfoPersonal.initData()
        this.$refs.BaseInfoCasegory.initData()
        this.$refs.BaseInfoRecord.initData()
        this.$refs.OtherInfoNeed.initData()
        this.$refs.OtherInfoHouse.initData()
      })
    }
    uni.$on('updateParams', (params) => {
      Object.keys(params).forEach((item) => {
        this.params[item] = params[item]
      })
    })
    uni.$on('customerVerifyRepeat', (status) => {
      this.customerVerifyRepeat = status
    })
    uni.$on('recordStatus', (status) => {
      const system = wx.getSystemInfoSync()
      this.recordStatus = status && system.platform === 'ios' ? true : false
    })
  }
}
</script>

<style lang="scss" scoped>
@import '../common/style.scss';
.customer-swiper {
  height: calc(100vh - 190rpx);
  position: relative;
  &-item {
    width: 100%;
    height: 100%;
    overflow-y: scroll;
    position: absolute;
    z-index: 10;
    top: 0;
    left: 0;
    background-color: #f1f3f5;
    padding-bottom: 16rpx;
    box-sizing: border-box;
  }
}
.mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
}
</style>
