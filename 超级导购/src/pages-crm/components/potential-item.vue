<template>
  <view v-if="item" class="op-potential-item">
    <text v-if="item.newCustomer" class="op-right-top-new">NEW</text>
    <view v-if="item.isOppeinEmployee" style="position: absolute">
      <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="employeesBtn"></u-image>
    </view>
    <view @click="jumpServiceNoInfo(item)" class="header op-p-l-base op-p-r-base" :class="{ 'op-p-b-lg': !showMenu }">
      <view class="customer-head op-flex-y-center op-flex-between" v-if="showMenu">
        <view>
          <text class="active-title">活跃时间：</text>
          <text class="active-text">{{ formatDate(item.activeDt, 'yyyy-MM-dd HH:mm') }}</text>
        </view>
        <view class="op-m-r-20 active-store" @click.stop="showActiveScoreTip">
          <view class="title">活跃分</view>
          <view class="num">{{ item.activeScore }}</view>
        </view>
      </view>
      <u-line color="#EAEAEA" v-if="showMenu" />
      <view class="customer-info op-flex-y-center op-flex-between">
        <view class="customer-data">
          <view class="op-flex op-flex-between">
            <view class="op-flex-y-center customer-name">
              <view class="customer-name-content op-nowrap op-flex op-flex-y-center" @longpress="$copyText(item.nickName, '客户姓名')">
                {{ item.nickName }}
                <view v-if="item.member" style="margin-left: 5px" @click.stop="jumpToMember(item)">
                  <u-image width="23px" height="21px" mode="heightFix" :lazyLoad="true" :src="huiyuanBtn"></u-image>
                </view>
                <view v-else style="margin-left: 5px" @click.stop="jumpToRegisterMember(item)">
                  <u-image width="23px" height="21px" mode="heightFix" :lazyLoad="true" :src="feihuiyuanBtn"></u-image>
                </view>
                <span
                  class="customer-expand"
                  :class="
                    item.platform === 'mp-weixin' || item.platform === 'sn-weixin'
                      ? 'wechat-color'
                      : item.platform === 'mp-cp' || item.platform === 'app-cp'
                      ? 'wxwork-color'
                      : 'other-color'
                  "
                >
                  @{{ platform[item.platform] }}
                </span>
              </view>
              <!-- 潜客状态 -->
              <view class="customer-source op-color-main" v-if="item.potCusStatusDesc && showMenu">
                {{ item.deleted && item.deleted === '1' ? '已删除' : item.potCusStatusDesc }}
              </view>
            </view>

            <view class="customer-phone op-flex op-flex-y-center" @click.stop="makePhoneCall(item)">
              <view class="customer-phone-icon op-flex-xy-center">
                <u-icon name="phone-fill" color="#FFF" size="10"></u-icon>
              </view>
              <view class="customer-phone-text" @longpress="$copyText(item.tel, '客户姓名')" :class="{ 'op-p-r-20': !showMenu }">
                {{ item.tel || '暂无手机号' }}
              </view>
            </view>
          </view>
          <view class="op-m-t-20 op-flex-y-center op-flex-between">
            <view @longpress="$copyText(`${item.address || ''}`, '客户地址')">
              <sl-icon
                :label="item.address ? `${item.address || ''}` : '客户暂未填写地址'"
                labelPos="right"
                labelSize="26rpx"
                labelColor="#666"
                space="6"
                name="weizhi"
                color="#CCCCCC"
                size="16"
              ></sl-icon>
            </view>
            <view class="customer-source op-m-l-20" v-if="item.sourceChannelText">{{ item.sourceChannelText }}</view>
          </view>
          <view class="op-m-t-20 op-flex op-flex-content-between">
            <view class="customer-remark op-flex-1" @longpress="$copyText(item.userName, '跟进人')">
              <u-text :text="`跟进人：${item.userName || '暂无'}`" color="#666" :size="12"></u-text>
            </view>
            <view class="customer-remark op-flex-1" @longpress="$copyText(item.creator, '创建人')">
              <u-text :text="`创建人：${item.creator || '暂无'}`" align="right" color="#666" :size="12"></u-text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="customer-button op-flex-xy-center op-flex-between" v-if="showMenu && !(item.deleted && item.deleted === '1')">
      <view
        class="customer-button-item"
        :class="{ disabled: !bitem.isHaveAuth }"
        @click="operate(bitem, item)"
        v-for="(bitem, bindex) in footerMenuList"
        :key="bindex"
        :style="{ fontSize: calculateFontSize(bitem.name) }"
      >
        <view :style="{ transform: bitem.name.length > 5 ? 'scale(0.9)' : 'scale(1)' }">
          {{ bitem.name }}
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate, objectToQuery, asyncdDelay, btnCollector } from '@/utils/tools'
import env from '@/utils/env'
import { ShowInfo, Confirm } from '@/utils/dialog'
import { makePhoneCallInServiceNo } from '@/store/crm/PotentialCustomer.class.js'
export default {
  props: {
    // 当前客户信息
    item: {
      type: Object,
      default: null
    },
    // 是否展示按钮
    showMenu: {
      type: Boolean,
      default: true
    },
    index: {
      type: Number,
      default: 0
    },
    // 客户模块底部按钮
    buttonList: {
      type: Array,
      default: () => []
    },
    // 客户列表请求参数
    params: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      employeesBtn: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/internal_employees.png`,
      huiyuanBtn: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/huiyuan.png`,
      feihuiyuanBtn: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/feihuiyuan.png`,
      footerMenuList: null,
      platform: {
        mtds: 'MTDS客户',
        'mp-weixin': '微信', //微信小程序
        'sn-weixin': '微信', //微信公众号
        'app-cp': '企业微信', //企业微信应用
        'mp-cp': '企业微信', //企业微信小程序
        'cp-external': '企业微信外部联系人',
        'mp-alipay': '支付宝小程序',
        'sn-alipay': '支付宝服务号',
        'mp-qq': 'QQ小程序',
        'mp-toutiao': '头条（抖音）小程序',
        'mp-baidu': '百度小程序',
        'sn-weibo': '微博服务号',
        h5: 'H5网页',
        'app-plus': 'APP',
        'face-id': '人脸识别',
        'crm-customer': '服务号'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo'])
  },
  watch: {
    buttonList: {
      deep: true,
      immediate: true,
      handler(val) {
        let list = []
        if (this.userInfo.positionType === 'yewuyuan' && this.item.potCusStatusDesc === '已关联报备') {
          //业务员已关联
          list = ['guanliankehu', 'yiguanliankehu', 'guanlianbaobei']
        } else if (this.userInfo.positionType === 'yewuyuan' && this.item.potCusStatusDesc !== '已关联报备') {
          //业务员未关联
          list = ['guanliankehu', 'yiguanliankehu', 'yiguanlianbaobei']
        } else if (this.userInfo.positionType !== 'yewuyuan' && this.item.potCusStatusDesc === '已建档') {
          //非业务员已关联
          list = ['guanlianbaobei', 'yiguanlianbaobei', 'guanliankehu']
        } else if (this.userInfo.positionType !== 'yewuyuan' && this.item.potCusStatusDesc !== '已建档') {
          //非业务员未关联
          list = ['guanlianbaobei', 'yiguanlianbaobei', 'yiguanliankehu']
        }
        this.footerMenuList = val.filter((e) => !list.includes(e.type))
      }
    }
  },
  mounted() {},
  methods: {
    ...mapActions(['getListMenuByAccount']),
    formatDate: formatDate,
    async jumpServiceNoInfo(item) {
      if (this.showMenu) {
        if (item.newCustomer) {
          const params = {
            businessType: 'potential_customer',
            businessId: item.id
          }
          await this.$http('customer/serviceNoReadSave', params)
        }
        const menuData = this.footerMenuList[2]
        if (!menuData.isHaveAuth) {
          return
        }
        this.$jumpTo({
          name: 'potential-info',
          params: {
            potentialCustomerId: item.id,
            ...item
          }
        })
      }
    },
    showActiveScoreTip() {
      ShowInfo('活跃度分', '活跃度分是指根据消费者的线上行为轨迹及导购的跟进服务的综合评分。评分越高，代表客户越活跃，意向更高。')
    },
    operate(bitem, item) {
      if (bitem.type === 'gengduo') {
        this.$emit('showOtherAction', bitem.type)
      } else {
        this.jumpPage(bitem, item)
      }
    },
    async jumpPage(bitem, item) {
      if (!bitem.isHaveAuth) {
        return
      }
      let params = {
        serviceId: item.id,
        potentialCustomerId: item.id
      }
      const assignParams = this.params
      switch (bitem.type) {
        case 'guanliankehu': // 关联客户
          if (item.potCusStatusDesc === '已建档') {
            this.$Toast('该潜客已关联客户')
            return
          } else if (item.potCusStatusDesc === '已关联报备') {
            this.$Toast('该潜客已关联报备')
            return
          } else {
            return this.selectCustomer(item)
          }

        // case 'genjin': // 跟进
        //   break
        case 'yiguanliankehu': // 已关联客户
          return this.$jumpTo({
            name: 'customer-info',
            params: {
              customerId: item.customerId,
              serviceId: item.serviceId,
              serviceType: 'self',
              tabKey: 1
            }
          })
        case 'guanlianbaobei': // 关联报备
          params = {}
          params.mtdsId = this.userInfo?.id || ''
          params.potentialId = item.id
          params.customerName = item.nickName
          params.customerTel = item.tel
          params.customerSourceText = item.customerSourceText
          // eslint-disable-next-line no-case-declarations
          const potentialCustomerId = item.id
          // eslint-disable-next-line no-case-declarations, no-unused-vars
          const { status, data } = await this.$http('customer/potentialCustomerDetail', {
            potentialCustomerId
          })
          if (status) {
            params.customerSource = data.customerSource
            params.sourceChannel = data.sourceChannel
          }
          break
        case 'yiguanlianbaobei': // 关联报备
          // eslint-disable-next-line no-unused-vars, no-case-declarations
          const resData = await this.$http('customer/getPotentialCustomerRelation', {
            potentialCustomerId: item.id,
            type: 'report'
          })
          if (resData.status) {
            return this.$jumpTo({
              name: 'h5',
              params: {
                page: encodeURIComponent(
                  // eslint-disable-next-line max-len
                  `${env.aiUrl}/serviceNo/#/pages/serviceNo/reportInfo?reportId=${resData.data.businessId}&applicationType=business&h5appType=serviceNo&&mtdsId=${this.userInfo.id}`
                ),
                title: '报备详情'
              }
            })
          } else {
            return this.$Toast(resData.message)
          }

        case 'hudongleida': // 互动雷达
          return this.jumpServiceNoInfo(item)
        case 'potential_assignedCustomer': // 分配客户
          this.$jumpTo({
            name: 'customer-chooseCustomer',
            params: {
              fromType: 'potential',
              selectState: 'assignedCustomer',
              btnText: '分配客户',
              potential: true,
              currentParams: JSON.stringify(assignParams),
              potentialId: item.id
            }
          })
          btnCollector(bitem.opCollectId)
          return
        default:
      }
      if (bitem.isH5 && bitem.url) {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${env.aiUrl}${bitem.url}?${objectToQuery(params)}`),
            title: bitem.title,
            opCollectId: `sale-tool-page-h5-${bitem.type}`
          }
        })
        return
      }
    },
    selectCustomer(item) {
      if (item.tel) {
        this.getTopData(item.tel).then((res) => {
          if (res === 0) {
            this.$jumpTo({
              name: 'add-customer',
              params: {
                potentialCustomerId: item.id,
                showRelevance: true,
                potentialQuery: JSON.stringify(item)
              }
            })
          } else {
            const callback = 'on-potential-list-selector-customer'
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
                      uni.$emit('refreshCustomer', { tabIndex: 0 })
                      uni.navigateBack()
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
                hideTabs: 'potential',
                potentialPhone: item.tel,
                potentialCustomerId: item.id,
                showTab: false,
                callback
              }
            })
          }
        })
        // this.$jumpTo({
        //   name: 'choose-customer',
        //   params: {
        //     hideTabs: 'potential',
        //     potentialPhone: item.tel,
        //     potentialCustomerId: item.id,
        //     callback
        //   }
        // })
      } else {
        this.$jumpTo({
          name: 'add-customer',
          params: {
            potentialCustomerId: item.id,
            showRelevance: true,
            potentialQuery: JSON.stringify(item)
          }
        })
      }
    },
    // 获取置顶数据
    getTopData(potentialPhone) {
      return new Promise(async (resolve) => {
        const params = {
          searchText: potentialPhone,
          shopId: '',
          salesmanId: '',
          isFollow: '',
          isFollowTxt: '',
          orderBy: 'activeDt', // 活跃排序
          // orderByTxt: '', // 活跃排序名称
          sourceChannel: '',
          sourceChannelList: '',
          sourceChannelListName: '',
          beginCreateDt: '',
          endCreateDt: '',
          scope: 'self',
          // scopeTxt: '',
          pageSize: 20,
          pageNo: 1,
          labelIds: '', // 标签ID列表
          customerSourceList: '' //客户来源
        }
        const { status, data } = await this.$http('customer/serviceNoPage', params)
        if (status) {
          resolve(data.records.length)
        }
      })
    },
    // 跳转到会员信息页
    jumpToMember(item) {
      const { member } = item
      this.$jumpTo({
        name: 'member-club',
        params: {
          name: item.nickName,
          customerId: member.customerId,
          memberLevel: member.memberLevel,
          memberLevelValue: member.memberLevelValue
        }
      })
    },
    /* 跳转到引导注册会员 */
    jumpToRegisterMember(item) {
      this.$jumpTo({
        name: 'guideRegisteredMembers',
        params: {
          customerId: item.customerId
        }
      })
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '26rpx'
      if (str && str.length > 5) {
        fontSize = '24rpx'
      }
      return fontSize
    },
    // 打电话
    async makePhoneCall(item) {
      makePhoneCallInServiceNo(item)
      // if (!item.tel) {
      //   return
      // }
      // if (this.$u.test.mobile(item.tel)) {
      //   await this.$http('customer/autoFollowup', {
      //     type: 'potentialCustomer',
      //     action: 'tel',
      //     businessId: item.id
      //   })
      //   uni.makePhoneCall({
      //     phoneNumber: item.tel
      //   })
      // } else {
      //   uni.showToast({
      //     title: '当前号码已加密',
      //     icon: 'none'
      //   })
      // }
    }
  }
}
</script>
<style lang="scss" scoped>
.op-potential-item {
  .wechat-color {
    color: #37b967;
  }
  .wxwork-color {
    color: #4477bc;
  }
  .other-color {
    color: #ff8846;
  }
  border-radius: 12rpx;
  overflow: hidden;
  position: relative;
  .customer-head {
    padding: 21rpx 0;
    .active-title {
      font-size: 24rpx;
      color: #666;
      font-weight: 400;
    }
    .active-text {
      font-size: 24rpx;
      color: #666;
      font-weight: 500;
    }
    .active-store {
      display: flex;
      .title {
        font-size: 24rpx;
        font-weight: 400;
        color: #333;
        margin-right: 8rpx;
      }
      .num {
        font-size: 32rpx;
        font-weight: 600;
        color: #333;
        display: inline-block;
        line-height: 1;
      }
    }
  }
  .customer-info {
    padding: 24rpx 0;
    .customer-data {
      flex: 1;
      .customer-name {
        position: relative;
        .tag {
          border: 1px solid #4367ff;
          font-size: 24rpx;
          padding: 0 6rpx;
          border-radius: 30rpx;
          margin: 0 6rpx;
          white-space: nowrap;
          // top: 8rpx;
          // position: absolute;
          // right: -140rpx;
        }
      }
      .customer-name-content {
        font-size: 38rpx;
        font-weight: 600;
        max-width: 310rpx;
        // padding-right: 30rpx;
        color: #333;
        line-height: 1.5;
        position: relative;
        z-index: 1;
        &::after {
          content: '';
          position: absolute;
          height: 22rpx;
          background: linear-gradient(90deg, #d0ddff 0%, #ffffff 100%);
          border-radius: 11px;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: -1;
        }
      }
      .customer-expand {
        font-size: 24rpx;
        font-weight: 400;
        margin-left: 10rpx;
      }
      .customer-phone {
        z-index: 1;
        &-icon {
          width: 30rpx;
          height: 30rpx;
          background-color: #06c285;
          border-radius: 30rpx;
          transform: rotateY(180deg);
          margin-right: 12rpx;
        }
        &-text {
          font-size: 28rpx;
          font-weight: 600;
          color: #333;
        }
      }
      .customer-source {
        white-space: nowrap;
        font-size: 22rpx;
        font-weight: 400;
        padding: 2rpx 12rpx;
        border-radius: 18rpx;
        color: #7183b4;
        border: 1rpx solid #7183b4;
        margin-left: 20rpx;
      }
      .customer-remark {
        font-size: 24rpx;
        font-weight: 400;
        color: #666;
      }
    }
  }

  .customer-button {
    height: 64rpx;
    color: #4367ff;
    font-size: 26rpx;
    font-weight: 400;
    padding: 20rpx;
    .customer-button-item {
      width: calc(100% / 5 - 16rpx);
      text-align: center;
      line-height: 64rpx;
      border: 1rpx solid #e5f0fd;
      background-color: #f6faff;
      border-radius: 999rpx;
      white-space: nowrap;
    }
    .disabled {
      color: #ccc;
    }
  }
}

.customer-button {
  height: 64rpx;
  color: #4367ff;
  font-size: 26rpx;
  font-weight: 400;
  padding: 20rpx 24rpx 24rpx;
  .customer-button-item {
    width: calc(100% / 3 - 16rpx);
    text-align: center;
    line-height: 64rpx;
    border: 1rpx solid #e5f0fd;
    background-color: #f6faff;
    border-radius: 999rpx;
  }
  .disabled {
    color: #ccc;
  }
}
</style>
