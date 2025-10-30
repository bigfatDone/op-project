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
      </view>
      <view class="customer-swiper-item" :style="{ zIndex: !!tabsCurrent ? 100 : 99 }">
        <BaseInfoRecord ref="BaseInfoRecord" :baseParams="params"></BaseInfoRecord>
        <OtherInfoHouse ref="OtherInfoHouse"></OtherInfoHouse>
        <OtherInfoAttr ref="OtherInfoAttr"></OtherInfoAttr>
      </view>
    </view>
    <view class="submit-box">
      <u-transition :show="recordStatus">
        <view class="mask"></view>
      </u-transition>
      <view class="op-flex">
        <div class="op_flex1 op-color-main" @click="selectReport" v-if="potentialId">关联已有报备</div>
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
import OtherInfoHouse from './components/OtherInfoHouse'
import OtherInfoAttr from './components/OtherInfoAttr'
import { deepClone, asyncdDelay } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'
import { setPageTitle } from '@/utils/uniapi'
import { mapGetters } from 'vuex'
import Report from '@/store/crm/Report.class.js'

// 信息卡需要加载的内容
const InfoCardBusiness = ['reportInfo']

export default {
  components: {
    BaseInfoPersonal,
    BaseInfoCasegory,
    BaseInfoRecord,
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
      query: {},
      showRelevance: false,
      customerVerifyRepeat: false, // 是否重复建档
      recordStatus: false, // 录音状态
      potentialId: '', // 潜客ID
      customerSourceText: '',
      params: {
        potentialCustomerId: '', // 潜客ID
        id: '', // 报备ID
        customerName: '', // 客户姓名
        customerTel: '', // 客户手机号码
        customerOtherContact: '', // 第二联系方式
        customerAge: '', // 年龄
        customerSex: '', // 性别
        customerProfessional: '', // 职业
        customerRegion: '', // 行政区划
        customerAddress: '', // 详细地址
        customerWeixin: '', // 微信号
        customerSource: 'customer_source_zrjd', // 客户来源
        thirdRefereeId: '', // 第三方推荐人id
        thirdRefererName: '', // 第三方推荐人
        thirdCompanyName: '', // 第三方公司
        sourceChannel: '', // 来源渠道(企业合作)
        customerQq: '', // QQ
        remark: '', // 备注
        createFlag: 'normal_phone',
        hasDelivered: '', // 是否已交房
        houseStatus: '', // 房屋状态
        gardenType: '', // 楼盘类型
        houseSpaceS: '', // 室
        houseSpaceT: '', // 厅
        houseSpaceW: '', // 卫
        activityCard: '', // 活动卡
        deliveredDt: '', // 交房时间
        interestCategory: [], // 意向品类
        customerBudget: '', // 客户预算
        arriveDt: '', // 进店时间
        attachments: [], // 附件
        reportProjectList: []
      },
      height: '',
      otherShow: true
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'reportInfo', 'customerInfo']),
    detail() {
      return this.reportInfo && this.reportInfo.reportInfo
    }
  },
  destroyed() {
    uni.$off('updateParams')
    uni.$off('customerVerifyRepeat')
    uni.$off('createLabel')
  },
  methods: {
    changeTabs(current) {
      this.tabsCurrent = current
    },
    swiperChange(e) {
      this.tabsCurrent = e.detail.current
    },
    // 参数校验
    validateParams() {
      let validate = false
      if (!this.params.customerName) {
        uni.showToast({ title: '姓名不能为空', mask: true, icon: 'none' })
      } else if (!this.params.customerTel) {
        uni.showToast({ title: '手机号码不能为空', mask: true, icon: 'none' })
      } else if (this.params.customerTel && !isMobile(this.params.customerTel)) {
        uni.showToast({ title: '手机号码格式不正确', mask: true, icon: 'none' })
      } else if (this.params.customerTel && this.params.customerTel === this.params.customerOtherContact) {
        uni.showToast({ title: '第二联系方式不能与手机号码相同', mask: true, icon: 'none' })
      } else if (!this.params.customerSource) {
        uni.showToast({ title: '请选择客户来源', mask: true, icon: 'none' })
      } else if (this.params.customerSource === 'enterprise_cooperation' && !this.params.sourceChannel) {
        uni.showToast({ title: '请选择渠道来源(企业合作)', mask: true, icon: 'none' })
      } else {
        validate = true
      }
      return validate
    },
    addCustomer() {
      if (!this.validateParams()) {
        return
      }
      this.saveServiceNo()
    },
    async saveServiceNo() {
      uni.showLoading({ mask: true, title: '创建中...' })
      try {
        const params = deepClone(this.params)

        /* 潜客关联报备 */
        if (this.potentialId && !this.params.id) {
          params.potentialCustomerId = this.potentialId
        }

        const { status, message } = await this.$http(this.params.id ? 'customer/updateReport' : 'customer/createReport', params)
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '保存报备失败')
          return
        }
        uni.showToast({
          mask: true,
          duration: 2000,
          title: message,
          icon: 'none'
        })
        setTimeout(() => {
          if (this.potentialId) {
            uni.$emit('refreshCustomer', { tabIndex: 1, params: { orderBy: 'createDt' } })
          }
          uni.$emit('refreshReport')
          uni.navigateBack()
        }, 2000)
      } catch (error) {
        uni.hideLoading()
        throw new Error(error)
      }
    },
    goToPage() {
      const item = this.query?.potentialQuery ? JSON.parse(this.query?.potentialQuery) : {}
      const callback = 'on-potential-list-add-selector-customer'
      uni.$off(callback)
      uni.$once(callback, async (rs) => {
        if (rs && rs.selectDataList && rs.selectDataList[0]) {
          const customer = rs.selectDataList[0]
          console.log('customer', customer)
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
          potentialPhone: item.tel,
          potentialCustomerId: item.id,
          showTab: false,
          callback
        }
      })
    }
  },
  async onLoad(query) {
    const { reportId } = query
    this.potentialId = query.potentialId
    this.query = query
    // 添加客户时传入潜客id会自动默认把潜客的手机号、客户来源和渠道来源带入到建档页面（手机号无，则为空，渠道来源不显示），手机号可手动编辑，客户来源可编辑
    if (query.reportId) {
      setPageTitle('编辑报备号')
      const report = new Report({
        reportId: reportId,
        telEncrypt: false
      })
      await report.init(InfoCardBusiness)
      // 将页面初始化的服务号信息存入store
      this.$store.commit('visitReport', report)
      this.$nextTick(() => {
        Object.keys(this.params).forEach((key) => {
          if (this.reportInfo.reportInfo[key] !== undefined && this.reportInfo.reportInfo[key] !== null) {
            this.params[key] = this.reportInfo.reportInfo[key]
          }
        })
        this.params.attachments = this.params.attachments.filter((item) => item.fileType === 'picture')
        this.$refs.BaseInfoPersonal.initData(this.params, 'edit')
        this.$refs.BaseInfoCasegory.initData(this.params.interestCategory)
        this.$refs.BaseInfoRecord.initData(this.params)
        this.$refs.OtherInfoHouse.initData(this.params)
        this.$refs.OtherInfoAttr.initData(this.params.attachments)
      })
    } else {
      setPageTitle('新建报备号')
      this.$nextTick(() => {
        this.$refs.BaseInfoPersonal.initData()
        this.$refs.BaseInfoCasegory.initData()
        this.$refs.BaseInfoRecord.initData()
        this.$refs.OtherInfoHouse.initData()
        this.$refs.OtherInfoAttr.initData()
      })
    }

    uni.$on('updateParams', (params) => {
      // console.log('updateParams---', JSON.parse(JSON.stringify(params)))
      Object.keys(params).forEach((item) => {
        // console.log('updateParams-typeof params[item]---', item, typeof params[item])
        if (item === 'interestCategory' && typeof params[item] !== 'string') {
          params[item] = params[item].join(',')
        }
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
.customer-tabs {
  background: #fff;
  height: 84rpx;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  .tab {
    display: inline-block;
    height: 80rpx;
    line-height: 80rpx;
    color: #333;
    font-size: 34rpx;
    font-weight: 500;
    box-sizing: border-box;
  }
  .active {
    color: #4378ff;
    border-bottom: 4rpx solid #4378ff;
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
