<template>
  <view class="more-functions__app-item" :class="{ 'move-select': isMoveSelect }" v-if="appItem">
    <view class="op-flex-column op-flex-items-center" @longtap.stop="handleLongTap" @tap.stop="handleClickAppItem(appItem)">
      <view class="app-item-icon">
        <sl-image-custom
          width="56rpx"
          height="56rpx"
          :src="handlePath(appItem.icon || defaultIcon, 120)"
          bgColor="transparent"
          :showLoading="false"
          :showError="false"
        ></sl-image-custom>
      </view>
      <text class="app-item-title op-nowrap">{{ appItem.name }}</text>
      <view v-if="vipFlag" class="vip-tag" @click.stop="gotoCharging"></view>
      <view v-else-if="newFlag" class="app-item-tag shangxin">上新</view>
    </view>

    <!-- 价格手册校验 -->
    <PriceGuidance ref="guidancePopupRef"></PriceGuidance>

    <!-- 酷家乐账号判定弹窗 -->
    <u-modal
      :show="showModal"
      :title="KJLModal.title"
      :showCancelButton="KJLModal.showCancelButton"
      :confirmText="KJLModal.confirmText"
      :cancelText="KJLModal.cancelText"
      :width="KJLModal.width"
      @confirm="confirmFun"
      @cancel="showModal = false"
    >
      <view class="modal-content op-text-center">
        <view v-if="KJLModal.needOpen">
          <view class="tip op-m-y-lg">
            当前功能为酷家乐独立收费功能，您当前账号尚未开通账号权限，暂时无法使用，如您需使用该功能需开通账号
          </view>
          <view class="fee op-m-t-base op-m-b-10">收费标准：单个账号每年费用为700元</view>
          <view class="feeBtn op-m-b-base" @click="viewInstruction">点击查看详情</view>
        </view>
        <view v-if="KJLModal.isApply" class="tip op-m-y-lg">
          <view v-if="isAdminOrBoss">开通账单已提交，待扣款完成，账号权限即开通。</view>
          <view v-else>您已提交账号开通申请，请联系商场admin（{{ adminMobile }}）审核确认</view>
        </view>
        <view v-if="KJLModal.isCoupon">
          <view class="coupon op-m-y-lg">限时开放30天体验券领取成功</view>
          <view class="tip op-m-b-lg">体验结束后如需继续使用需单独购买</view>
        </view>
      </view>
    </u-modal>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { handlePath, queryToObject, isObject, btnCollector } from '@/utils/tools'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { switchTabUrl, toLoginPage } from '@/utils/uniapi'
import { Confirm } from '@/utils/dialog'
import weixin from '@/libs/weixin'
import { H5_APPID, H5_APP_CODE } from '@/utils/_var'
import env from '@/utils/env'

import PriceGuidance from '@/pages/components/price-guidance'

export default {
  components: { PriceGuidance },
  props: {
    appItem: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 是否正在移动
    isMoveSelect: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      defaultIcon: '/MTDS/sale-tool-frontend/images/application/xinwenzixun.png',
      newFlagKey: '',
      adminMobile: '',
      KJLAccountStatus: '',
      countDown: 3,
      showModal: false,
      KJLModal: {
        title: '温馨提示',
        showCancelButton: true,
        cancelText: '取消',
        confirmText: '确定'
      },
      currentAppItem: {},
      longTapSign: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'hasNewData', 'chargingFnDisabled', 'freeFnList']),
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    },
    // 登录用户为集团人员 并且不在营销线下
    isShangXin() {
      return this?.userInfo?.isGroupNotMarketingLine
    },
    // 系统管理员、老板
    isAdminOrBoss() {
      return ['sysmanager', 'LaoBan'].includes(this.userInfo?.positionType)
    },
    /* 上新标识 */
    newFlag() {
      let newFlag = false
      const newData = this.$deepClone(this.hasNewData || [])
      newData.forEach((item) => {
        if (this.appItem.permission === item.permission) {
          newFlag = item.value
          this.newFlagKey = item.key
        }
      })
      return newFlag
    },
    vipFlag() {
      // console.log('this.appItem', this.appItem.name, this.appItem.permission)
      return this.chargingFnDisabled && !this.freeFnList.includes(this.appItem.permission)
    }
  },
  methods: {
    ...mapActions(['userInfoInit', 'getHasNewData']),
    handlePath,
    handleLongTap(e) {
      // console.log('handleLongTap', e)
      this.$emit('handleLongTap', e)
      this.longTapSign = true
      setTimeout(() => {
        this.longTapSign = false
      }, 2000)
    },
    gotoCharging() {
      uni.$emit('showChargingPopup')
    },
    async handleClickAppItem(appItem) {
      if (this.longTapSign) {
        return
      }
      if (appItem.name === '资管e家') {
        const self = this
        const orgId = this.userInfo.orgId
        const isJump = await this.checkQueryMerchantNo(orgId, self)
        if (!isJump) {
          return
        }
      }
      this.currentAppItem = appItem
      /* 更新上新标识 */
      if (this.newFlag) {
        const { status } = await this.$http(
          'case/behaviorCreate',
          {
            businessId: '1', //"固定"
            businessName: '列表页', //"固定"
            businessType: this.newFlagKey + '_LIST', //  TEMPLATE_CASE_LIST=样板,    SHAIJIA_CASE_LIST=晒家,    DESIGN_CASE_LIST=精品
            actionType: 'VIEW' //"固定"
          },
          { hasToast: false }
        )
        if (status) {
          /* 获取上新数据 */
          this.getHasNewData()
        }
      }
      const paramStr = (appItem?.param || '')
        .replace('{userId}', this.userInfo.id)
        .replace('{userAccount}', this.userInfo.account)
        .replace('{userName}', this.userInfo.name)
        .replace('{userMobile}', this.userInfo.mobile)
      const param = isObject(queryToObject(paramStr)) ? queryToObject(paramStr) : {}
      this.currentAppItem.paramObject = param || {}
      const routePath = appItem?.href

      const accessToken = this.$storage.getItem(ACCESS_TOKEN)
      if (!accessToken) {
        Confirm({
          content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
          confirmText: '前往登录',
          cancelText: '暂不登录',
          confirm: () => {
            toLoginPage(true)
          }
        })
        return
      }

      // 跳转其他小程序
      if (param?.type === 'wechatapp' && param?.appid) {
        const extraData = this.$deepClone(param)
        delete extraData.type
        delete extraData.appid
        const openMiniProgramOptions = {
          appId: param.appid,
          path: appItem?.href || '',
          envVersion: env.envVersion,
          extraData,
          success: () => {},
          fail: () => {
            this.$Toast('小程序打开失败')
          }
        }
        uni.navigateToMiniProgram(openMiniProgramOptions)
        return
      }

      // 跳转其他小程序-半屏打开
      if (param?.type === 'wechatappHalfScreen' && param?.appid) {
        const extraData = this.$deepClone(param)
        delete extraData.type
        delete extraData.appid
        const openMiniProgramOptions = {
          appId: param.appid,
          path: appItem?.href || '',
          envVersion: env.envVersion,
          extraData,
          success: () => {},
          fail: () => {
            this.$Toast('小程序打开失败')
          }
        }
        uni.openEmbeddedMiniProgram(openMiniProgramOptions)
        return
      }

      // 打开微信扫码
      if (param?.type === 'scan') {
        // TODO: 扫码跳转到其他页面
        // if (env.nodeEnvType === 'UAT') {
        //   this.$jumpTo({
        //     name: 'add-customer',
        //     params: {
        //       projectIntroduceChargeOffId: '2300828946127003648'
        //     }
        //   })
        //   return
        // }
        // 工地报名核销扫码
        uni.scanCode({
          scanType: ['qrCode'],
          success: async (res) => {
            const { result } = res
            if (!res || !result) {
              return this.$Toast('扫码失败,请重试')
            }
            if (result) {
              try {
                const { id } = JSON.parse(result)
                if (!id) {
                  return this.$Toast('二维码错误，请扫正确的二维码！')
                }
                const { status, data } = await this.$http('decoration/registrationCheckVerification', {
                  id
                })
                if (status && data) {
                  return this.$Toast('已经核销过了！')
                }
                if (!status) {
                  this.$Toast('获取工地信息失败')
                  return
                }
                this.$jumpTo({
                  name: 'add-customer',
                  params: {
                    projectIntroduceChargeOffId: id
                  }
                })
              } catch (e) {
                return this.$Toast('二维码错误，请扫正确的二维码！')
              }
            }
          },
          fail: (res) => {
            console.log(res)
          }
        })
        return
      }

      if (!routePath) {
        // this.$Toast("跳转错误，请截图上传到意见反馈")
        btnCollector('sale-tool-application-item-click', { application: appItem })
        return
      }

      const _permission = appItem?.permission
      // 菜单模块业务校验
      const { status } = await this.verifyAppBusiness(_permission, appItem)
      if (!status) {
        return
      }

      const tatBar = ['/pages/home/index', '/pages/findpage/index', '/pages/my/index']
      // tabBar页面跳转
      if (tatBar.includes(routePath)) {
        switchTabUrl(routePath)
        return
      }

      // 常规小程序跳转
      if (param?.type === 'mp' && appItem.href) {
        if (appItem.permission === 'sale-tool-frontend/shejiliucheng') {
          // 设计流程触发订阅
          wx.requestSubscribeMessage({
            tmplIds: ['cIT2OCvpj7Gsk-EQqO5zPBRlOfBnQxZ4zDkmJlqWTrU']
          })

          // 判断是否关注公众号
          const { status, data } = await this.$http('user/fetchIdentityInfo', {
            phone: this.userInfo.mobile,
            appid: H5_APPID[env.nodeEnvType],
            appCode: H5_APP_CODE[env.nodeEnvType]
          })
          if (status && ['UN_AUTH'].includes(data.subscribeStatus)) {
            // 没授权或没关注，跳转关注公众号页面
            const domain = `${process.env.VUE_APP_OOPURL}/superSales`
            this.$jumpTo({
              name: 'h5',
              params: {
                page: encodeURIComponent(
                  `${domain}/pages-business/follow/auth?type=b&userId=${data.customerId}&mobile=${this.userInfo.mobile}&status=${
                    data.subscribeStatus
                  }&href=${encodeURIComponent(appItem.href)}`
                )
              }
            })
            return
          }
        }

        this.$jumpTo({
          url: appItem.href,
          params: {
            title: appItem?.name || param?.title
          }
        })
        return
      }

      // 跳转到H5公共嵌入页面
      if (param?.type === 'h5' && appItem.href) {
        if (appItem.permission === 'sale-tool-frontend/huxingchutu') {
          return this.KJLChargeJudge()
        }

        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${appItem.href}`),
            title: appItem?.name || param?.title,
            opCollectId: param?.opCollectId || appItem?.permission
          }
        })
      }
    },
    //商场未完成中信托管商户进件，点击资管e家弹框提示
    checkQueryMerchantNo: async (orgId, self) => {
      const { status, data } = await self.$http('fundCustody/queryMerchantNo', { id: orgId })
      if (status) {
        const isJump = await new Promise((resolve) => {
          // applyResult、wxResult、zfbResult三个状态 ！=99 && ！= 4 则提示
          const hasInvalidResult = [data?.applyResult, data?.wxResult, data?.zfbResult].every((result) => !['99', '4'].includes(result))
          if (hasInvalidResult || !data) {
            uni.showModal({
              title: '温馨提示',
              content: '使用资管e家需现在MTDS-超级导购菜单，完成中信托管商户资料进件后方可参加。',
              showCancel: false,
              success: (res) => {
                if (res.confirm) {
                  resolve(false)
                }
              }
            })
            return
          } else {
            resolve(true)
          }
        })
        return isJump
      }
      return true
    },
    // #region 酷家乐收费判定模块
    async KJLChargeJudge() {
      if (!(await this.getKJLAccountStatus())) {
        return
      }

      const statusHandlers = {
        // 没绑定-注册并发放体验券
        no_bing: async () => {
          if (await this.KJLRegisterFn()) {
            this.commonModalFun(true)
          }
        },
        // 有绑定酷家乐有体验券
        bing_kujiale_vip: () => this.jumpToKJL(),
        // 有绑定且有效
        bing_effective: () => this.jumpToKJL(),
        // 有绑定没申请
        bing_no_apply: () => this.handleApplyModal(),
        // 有绑定无效没申请
        bing_invalid_no_apply: () => this.handleApplyModal(),
        // 有綁定无效有申请
        bing_invalid_apply: () => this.commonModalFun(),
        // 有绑定有申请没通过
        bing_apply_nopass: () => this.commonModalFun(),
        // 未知状态
        default: () => console.error('Unknown KJLAccountStatus:', this.KJLAccountStatus)
      }

      const handler = statusHandlers[this.KJLAccountStatus] || statusHandlers['default']
      await handler()
    },

    handleApplyModal() {
      this.showModal = true
      this.KJLModal = {
        title: '温馨提示',
        width: '550rpx',
        showCancelButton: true,
        confirmText: '申请开通',
        cancelText: '取消',
        needOpen: true,
        confirm: async () => {
          if (await this.KJLApplyOpenFn()) {
            this.commonModalFun()
          }
        }
      }
    },
    commonModalFun(isCoupon = false) {
      if (!isCoupon && !this.isAdminOrBoss) {
        this.getAdminInfo()
      }

      this.showModal = true

      this.KJLModal = {
        title: '',
        width: isCoupon ? '550rpx' : '500rpx',
        confirmText: `好的（${this.countDown}S）`,
        showCancelButton: false,
        isCoupon,
        isApply: !isCoupon,
        timer: null,
        confirm: async () => {
          clearInterval(this.KJLModal.timer)
          this.KJLModal.timer = null
          this.countDown = 3
          this.showModal = false
          isCoupon && this.jumpToKJL()
        }
      }
      this.$nextTick(() => {
        this.KJLModal.timer = setInterval(() => {
          this.countDown--
          this.KJLModal.confirmText = `好的（${this.countDown}S）`
          if (this.countDown === 0) {
            clearInterval(this.KJLModal.timer)
            this.KJLModal.timer = null
            this.countDown = 3
            this.showModal = false
            isCoupon && this.jumpToKJL()
          }
        }, 1000)
      })
    },
    confirmFun() {
      if (!this.KJLModal?.confirm) {
        return
      }
      this.KJLModal.confirm()
    },
    isPC() {
      return new Promise((resolve) => {
        const deviceInfo = uni.getDeviceInfo()
        if (deviceInfo && deviceInfo.deviceType === 'pc') {
          resolve(true)
          return
        }
        const system = deviceInfo.system.toLowerCase()
        const isPCBySystem = /windows|mac|linux/.test(system)
        if (isPCBySystem) {
          resolve(true)
          return
        }
        // 微信小程序
        wx.getSystemInfo({
          success: (res) => {
            const model = (res.model || '').toLowerCase()
            const system = (res.system || '').toLowerCase()
            const isPC = /windows|mac|linux/.test(model || system)
            resolve(isPC)
          },
          fail: () => resolve(false) // 失败处理
        })
      })
    },
    isPad() {
      return new Promise((resolve) => {
        const deviceInfo = uni.getDeviceInfo()
        if (deviceInfo.deviceType && deviceInfo.deviceType === 'pad') {
          resolve(true)
          return
        }
        wx.getSystemInfo({
          success: (res) => {
            const model = (res.model || '').toLowerCase()
            const isPadByModel = /pad|tablet/.test(model)
            const brand = res.brand.toLowerCase()
            const screenWidth = res.screenWidth
            const isPadByScreen = brand.includes('huawei') && screenWidth >= 768 // 官方标准阈值
            resolve(isPadByModel || isPadByScreen)
          },
          fail: () => resolve(false) // 失败处理
        })
      })
    },
    async jumpToKJL() {
      const token = await this.getKJLToken()
      if (!token) {
        return
      }
      // 默认是phone dest 82
      let url = this.currentAppItem.href.replaceAll('{token}', token) // 默认是phone、pc
      const getUrlWithDest = (destKey) => {
        const dest = this.currentAppItem.paramObject?.[destKey] || ''
        if (!destKey || !dest) {
          return url
        }
        return url.replace(/(dest=)(\d+)(?=&|$)/, `dest=${dest}`)
      }
      // PAD端url dest 79
      if (await this.isPad()) {
        url = getUrlWithDest('pad_dest')
      }
      // PC端url
      if (await this.isPC()) {
        url = getUrlWithDest('pc_dest')
      }
      this.$jumpTo({
        name: 'floor-drawn',
        params: {
          page: encodeURIComponent(`${url}`),
          title: this.currentAppItem?.name,
          notParams: true
        }
      })
    },
    viewInstruction() {
      const _articleIds = {
        UAT: '1142790356565258242',
        PRO: '1143602289862774825'
      }
      this.$jumpTo({ url: '/pages-common/mcs-detail/index', params: { title: '收费说明', articleId: _articleIds[env.nodeEnvType] } })
    },
    async getKJLAccountStatus() {
      this.$showLoading()
      const { status, data } = await this.$http('user/checkKJLAccount')
      this.$hideLoading()
      this.KJLAccountStatus = ''
      if (!status) {
        return false
      }
      this.KJLAccountStatus = data
      return true
    },
    async KJLRegisterFn() {
      this.$showLoading()
      const { status } = await this.$http('user/KJLRegister')
      this.$hideLoading()
      if (!status) {
        return false
      }
      this.KJLAccountStatus = 'bing_kujiale_vip'
      return true
    },
    async KJLApplyOpenFn() {
      this.$showLoading()
      const { status } = await this.$http('user/KJLApplyOpen', { orgId: this.userInfo.orgId, orgNo: this.userInfo.orgNo })
      this.$hideLoading()
      if (!status) {
        return false
      }
      this.getKJLAccountStatus()
      return true
    },
    async getKJLToken() {
      this.$showLoading()
      const { status, data } = await this.$http('user/currentKJLToken')
      this.$hideLoading()
      if (!status) {
        return ''
      }
      return data
    },
    async getAdminInfo() {
      this.$showLoading()
      const { data } = await this.$http('common/selectAccountListByIdList', {
        orgId: this.userInfo.orgId,
        account: 'admin',
        positionType: 'sysmanager'
      })
      this.$hideLoading()
      if (data && data.length) {
        this.adminMobile = data[0]?.mobile || ''
      }
    },
    // #endregion
    // 部分菜单模块的校验
    verifyAppBusiness(permission, appItem) {
      return new Promise((resolve) => {
        if (!permission) {
          return resolve({ status: true })
        }
        if (permission === 'sale-tool-frontend/zhinengjiajushouce') {
          // 智能家居手册
          return resolve(this.verifyZhiNengJiaJuShouCe())
        } else if (permission === 'sale-tool-frontend/group-info') {
          // 集团资讯
          return resolve(this.verifyJiTuanZiXun())
        } else if (permission === 'sale-tool-frontend/price-book') {
          // 价格手册
          return resolve(this.verifyJiaGeShouCe(appItem))
        } else if (permission === 'sale-tool-frontend/dianshanghexiao') {
          // 电商核销
          return resolve(this.verifyDianShangHexiao(appItem))
        }
        // else if (permission === 'sale-tool-frontend/design') {
        //   // 智能设计
        //   return resolve(this.verifyZhiNengSheJi())
        // }
        resolve({ status: true })
      })
    },
    // 智能家居手册
    verifyZhiNengJiaJuShouCe() {
      return new Promise(async (resolve) => {
        const { status, data, code } = await this.$http('common/getOrgBrandListByConToPost', { orgId: this.userInfo?.orgId })
        if (!status) {
          this.$Toast(`【${code}】智能家居经营权接口校验失败，请稍候重试`)
          resolve({ status: false })
        }
        const brandCategory = data.map((item) => `${item.orgBrand}-${item.orgCategory}`)
        if (this.userInfo?.orgId === '1') {
          return resolve({ status: true })
        } else if (!brandCategory.includes('brand_oppein-category_zhinengjiaju')) {
          this.$Toast('当前商场无欧派智能家居经营权，请联系商场管理员')
          resolve({ status: false })
        }
        resolve({ status: true })
      })
    },
    // 集团资讯
    verifyJiTuanZiXun() {
      return new Promise((resolve) => {
        const templateIdList = [weixin.wxTmplIds.groupInfo]
        uni.requestSubscribeMessage({
          tmplIds: templateIdList,
          success: async (e) => {
            if (e[weixin.wxTmplIds.groupInfo] === 'accept') {
              try {
                await this.$http('business/saveSubscribe', {
                  customerId: this.userInfo.id,
                  mainCustomerId: this.userInfo.mainUserId,
                  templateIdList
                })
              } catch (error) {
                throw new Error(error)
              }
            }
            resolve({ status: true })
          },
          complete: () => {
            resolve({ status: true })
          }
        })
      })
    },
    // // 智能设计
    // verifyZhiNengSheJi() {
    //   return new Promise((resolve) => {
    //     // 判断是否存在UC配置权限
    //     if (!this.isGroupNotMarketingLine) {
    //       this.$Toast('功能正在开发中，敬请期待')
    //       return resolve({ status: false })
    //     }
    //     resolve({ status: true })
    //   })
    // },
    // 价格手册
    verifyJiaGeShouCe(appItem) {
      return new Promise((resolve) => {
        this.$refs.guidancePopupRef.initPopup('price-book', { title: appItem?.name || '价格手册' })
        resolve({ status: false })
      })
    },
    // 电商核销
    verifyDianShangHexiao() {
      return new Promise((resolve) => {
        const templateIdList = [weixin.wxTmplIds.eCommerceOrder]
        uni.requestSubscribeMessage({
          tmplIds: templateIdList,
          success: async (e) => {
            resolve({ status: true })
          },
          complete: () => {
            resolve({ status: true })
          }
        })
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.more-functions__app-item {
  position: relative;
  margin: 0 10rpx;
  &.move-select {
    background-color: rgba(0, 0, 0, 0.1);
  }
  .app-item-icon {
    width: 90rpx;
    height: 90rpx;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .app-item-title {
    color: #333333;
    font-size: 24rpx;
    line-height: 33rpx;
    // margin-top: 9rpx;
    width: 100%;
    text-align: center;
  }
  .app-item-operate {
    position: absolute;
    right: -12rpx;
    top: -12rpx;
    padding: 12rpx;
    z-index: 1;
  }
  .app-item-tag {
    position: absolute;
    left: 60%;
    top: 2rpx;
    height: 32rpx;
    line-height: 32rpx;
    border-radius: 16rpx 16rpx 16rpx 0rpx;
    font-size: 22rpx;
    font-weight: 400;
    color: #ffffff;
    /* text-align: center; */
    padding: 2rpx 4rpx;
    width: 25px;
    &.shangxin {
      background: linear-gradient(315deg, #fe4945 0%, #ffaea0 100%);
    }
  }
}
.modal-content {
  .tip {
    font-family: PingFangSC-Regular;
    font-size: 26rpx;
    font-weight: 400;
    color: #333333;
    text-align: center;
  }
  .coupon {
    font-family: PingFangSC-Regular;
    font-size: 34rpx;
    font-weight: 600;
    color: #ff880f;
  }
  .fee,
  .feeBtn {
    font-family: PingFangSC-Regular;
    font-size: 24rpx;
    font-weight: 400;
  }
  .fee {
    color: #333333;
  }
  .feeBtn {
    color: #ff880f;
    text-decoration: underline;
  }
}
</style>
