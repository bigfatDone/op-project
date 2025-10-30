<template>
  <view v-if="item" class="op-service-no-item">
    <text v-if="item.newCustomer" class="op-right-top-new">NEW</text>
    <view v-if="item.isOppeinEmployee" style="position: absolute">
      <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="employeesBtn"></u-image>
    </view>
    <view @click="jumpServiceNoInfo(item)" class="op-p-l-base op-p-r-base" :class="{ 'op-p-b-lg': !showMenu }">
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
            <view class="customer-name op-nowrap op-flex op-flex-y-center" @longpress="$copyText(item.customerName, '客户姓名')">
              {{ item.customerName }}
              <view v-if="item.member" style="margin-left: 5px" @click.stop="jumpToMember(item)">
                <u-image width="23px" height="21px" mode="heightFix" :lazyLoad="true" :src="huiyuanBtn"></u-image>
              </view>
              <view v-else style="margin-left: 5px" @click.stop="jumpToRegisterMember(item)">
                <u-image width="23px" height="21px" mode="heightFix" :lazyLoad="true" :src="feihuiyuanBtn"></u-image>
              </view>
            </view>
            <view class="customer-phone op-flex op-flex-y-center" @click.stop="makePhoneCall(item)">
              <view class="customer-phone-icon op-flex-xy-center">
                <u-icon name="phone-fill" color="#FFF" size="10"></u-icon>
              </view>
              <view class="customer-phone-text" @longpress="$copyText(item.customerTel, '客户手机号')" :class="{ 'op-p-r-20': !showMenu }">
                {{ item.customerTel || '暂无手机号' }}
              </view>
              <sl-crm-tel-decrypt
                class="op-m-l-10"
                :tel="item.customerTel"
                :customerId="item.customerId"
                :serviceId="item.serviceId"
                :orderId="item.orderId"
                scene="customer_tel"
                @telDecrypt="
                  (tel) => {
                    $emit('telDecrypt', tel, index)
                  }
                "
              ></sl-crm-tel-decrypt>
            </view>
          </view>
          <view class="op-m-t-20 op-flex-y-center op-flex-between">
            <view @longpress="$copyText(`${item.customerRegionText || ''}${item.customerAddress || ''}`, '客户地址')">
              <sl-icon
                :label="
                  item.customerRegionText || item.customerAddress
                    ? `${item.customerRegionText || ''}${item.customerAddress || ''}`
                    : '客户暂未填写地址'
                "
                labelPos="right"
                labelSize="26rpx"
                labelColor="#666"
                space="6"
                name="weizhi"
                color="#CCCCCC"
                size="16"
              ></sl-icon>
            </view>
            <view class="customer-source" v-if="item.sourceChannelText">{{ item.sourceChannelText }}</view>
          </view>
        </view>
      </view>
      <view class="op-m-b-20 op-flex op-flex-end">
        <view class="customer-remark op-flex-1" @longpress="$copyText(item.salesman, '导购')">
          <u-text :text="`导购：${item.salesman || '暂无'}`" align="right" color="#666" :size="12"></u-text>
        </view>
      </view>

      <div class="service-flag" :class="{ 'op-flex op-flex-warp': !showCheckbox }">
        <u-checkbox-group
          v-model="serviceVal"
          placement="row"
          @change="(_value) => checkboxChange(_value, item, 'all')"
          v-if="showCheckbox"
        >
          <view class="service-flag-box">
            <view
              v-for="(item2, index2) in item.orderList"
              :key="index2"
              class="item op-p-y-sm op-flex op-flex-xy-center"
              @click.stop="checkboxChange(item2, item, 'select')"
              style="min-width: 145px; width: 50%"
            >
              <view class="item-checkbox">
                <u-checkbox
                  :labelSize="0"
                  activeColor="#3D7FFF"
                  labelColor="white"
                  :iconSize="10"
                  shape="circle"
                  :key="index2"
                  :label="item2.id"
                  :name="item2.id"
                  iconPlacement="right"
                ></u-checkbox>
              </view>
              <view class="op-brand" :class="['op-' + item2.brand]"></view>
              <view class="op-category" :class="['op-' + item2.category]"></view>
              <span class="op_repair" v-if="item2.append"></span>
              <view class="op-brand-category-desc" :class="{ 'op-p-r-20': index2 % 2 === 0 }">{{ item2.customerStatusText }}</view>
            </view>
          </view>
        </u-checkbox-group>
        <template v-else>
          <view
            v-for="(item2, index2) in item.orderList"
            :key="index2"
            class="item op-p-y-sm op-flex op-flex-xy-center"
            @click.stop="checkboxChange(item2, item, 'select')"
            style="min-width: 145px; width: 50%"
          >
            <view class="op-brand" :class="['op-' + item2.brand]"></view>
            <view class="op-category" :class="['op-' + item2.category]"></view>
            <span class="op_repair" v-if="item2.append"></span>
            <view class="op-brand-category-desc" :class="{ 'op-p-r-20': index2 % 2 === 0 }">{{ item2.customerStatusText }}</view>
          </view>
        </template>
      </div>
    </view>
    <view class="customer-button op-flex-xy-center op-flex-between" v-if="showMenu">
      <template v-for="(bitem, bindex) in footerMenuList">
        <view
          class="customer-button-item"
          :class="{ disabled: !bitem.isHaveAuth }"
          @click="operate(bitem, item)"
          v-if="checkPermissions(bitem.type)"
          :key="bindex"
        >
          {{ bitem.name }}
        </view>
      </template>
    </view>
    <!-- 启动流程选择框 -->
    <!-- <u-action-sheet
      :actions="workflowList"
      :closeOnClickOverlay="true"
      :closeOnClickAction="true"
      description="请选择当前客户需要执行的任务流程"
      :safeAreaInsetBottom="true"
      :show="showWorkflowPicker"
      cancelText="取消"
      @select="selectPaichiWorkflow"
      @close="showWorkflowPicker = false"
    ></u-action-sheet> -->
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate, objectToQuery } from '@/utils/tools'
import { makePhoneCallInServiceNo } from '@/store/crm/Customer.class.js'
import { ShowInfo } from '@/utils/dialog'
import env from '@/utils/env'
import weixin from '@/libs/weixin.js'
export default {
  props: {
    // 列表类型，
    tabType: {
      type: String,
      default: 'serviceNo'
    },
    // 当前客户信息
    item: {
      type: Object,
      default: null
    },
    showCheckbox: {
      type: Boolean,
      default: false
    },
    // 是否默认勾选
    ifDefaultCheck: {
      type: Boolean,
      default: false
    },
    index: {
      type: Number,
      default: 0
    },
    // 是否展示按钮
    showMenu: {
      type: Boolean,
      default: true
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
    },
    empty: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      employeesBtn: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/internal_employees.png`,
      huiyuanBtn: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/huiyuan.png`,
      feihuiyuanBtn: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/feihuiyuan.png`,
      footerMenuList: null,
      serviceVal: [],
      showWorkflowPicker: false,
      workflowList: [
        { name: '原MTDS流程', value: 'workflow_orderType_service' },
        { name: '新设计管理流程', value: 'workflow_orderType_design' }
      ],
      showMeasurePopup: true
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
        this.footerMenuList = val.map((item) => {
          const obj = {
            paichi: 'paiChiEnable',
            hetong: 'contractEnable',
            liangchi: 'measureEnable'
          }
          if (obj[item.type]) {
            item.isHaveAuth = this.item[obj[item.type]]
          }
          return item
        })
      }
    },
    ifDefaultCheck: {
      handler(n) {
        if (n && !this.showMenu) {
          this.serviceVal = this.item && this.item.orderList.map((item) => item.id)
        } else {
          // eslint-disable-next-line no-lonely-if
          if (this.empty) {
            this.serviceVal = []
          }
        }
      },
      immediate: true,
      deep: true
    }
  },
  mounted() {},
  methods: {
    ...mapActions(['getListMenuByAccount']),
    formatDate: formatDate,
    checkPermissions(type) {
      if (this.tabType === 'serviceNo') {
        if (type === 'liangchi') {
          return false
        }
        return true
      } else {
        if (type === 'hudongleida') {
          return false
        }
        return true
      }
    },
    // 复选框
    checkboxChange(val, parent, type) {
      if (!this.showMenu) {
        if (type === 'all') {
          this.serviceVal = val
        } else {
          // eslint-disable-next-line no-lonely-if
          if (this.serviceVal.find((x) => x === val.id)) {
            this.serviceVal = this.serviceVal.filter((x) => x !== val.id)
          } else {
            this.serviceVal.push(val.id)
          }
        }
        parent.orderList.forEach((ele) => {
          const item = this.serviceVal.find((k) => k === ele.id)
          if (item) {
            ele.checked = true
          } else {
            ele.checked = false
          }
          // this.serviceVal.map((key) => {
          //   ele.checked = ele.checked || key === ele.id
          // })
        })
        // console.log(
        //   77,
        //   parent.orderList.map((item) => item.checked),
        //   parent.orderList.map((item) => item.id),
        //   this.serviceVal
        // )
        this.$emit('changeBox', parent)

        if (this.serviceVal.length === 0) {
          this.$emit('changeParent', {
            flag: false,
            ids: this.serviceVal,
            parent
          })
        } else if (this.serviceVal.length !== 0) {
          if (this.serviceVal.length === parent.orderList.length) {
            this.$emit('changeParent', {
              flag: true,
              select: 'all',
              ids: this.serviceVal,
              parent
            })
          } else if (this.serviceVal.length !== parent.orderList.length) {
            this.$emit('changeParent', {
              flag: true,
              ids: this.serviceVal,
              parent
            })
          }
        }

        // if (this.serviceVal.length === 0) {
        //   this.$emit('changeParent', {
        //     flag: false,
        //     ids: this.serviceVal,
        //     parent
        //   })
        // } else if (this.serviceVal.length === parent.orderList.length) {
        //   this.$emit('changeParent', {
        //     flag: true,
        //     ids: this.serviceVal,
        //     parent
        //   })
        // } else if (this.serviceVal.length !== parent.orderList.length) {
        //   this.$emit('changeParent', {
        //     flag: true,
        //     ids: this.serviceVal,
        //     parent
        //   })
        // }
      }
    },
    // eventName 为添加跟进弹窗事件添加 :FOLLOW_UP_FORM_POPUP
    async jumpServiceNoInfo(row, eventName = '') {
      const item = row || this.item
      console.log('item=====', item)
      const handleJump = () => {
        this.$jumpTo({
          name: 'customer-info',
          params: {
            customerId: item.customerId,
            serviceId: item.serviceId,
            serviceType: this.params.scope,
            zhHomeCustomerCOCustomerId: item.zhHomeCustomerCO?.customerId,
            eventName
          }
        })
      }
      if (this.showMenu) {
        if (item.newCustomer) {
          const params = {
            businessType: 'customer',
            businessId: item.customerId
          }
          await this.$http('customer/serviceNoReadSave', params)
        }
        if (item.sourceChannel === '108') {
          uni.requestSubscribeMessage({
            tmplIds: [weixin.wxTmplIds.serviceNo],
            complete: (res) => {
              if (res) {
                handleJump()
              }
            }
          })
        } else {
          handleJump()
        }
      }
    },
    showActiveScoreTip() {
      ShowInfo('活跃度分', '活跃度分是指根据消费者的线上行为轨迹及导购的跟进服务的综合评分。评分越高，代表客户越活跃，意向更高。')
    },
    async operate(bitem, item) {
      if (bitem.type === 'gengduo') {
        this.$emit('showOtherAction', bitem.type)
      } else if (bitem.type === 'hetong') {
        if (!item.contractEnable) {
          this.$Toast(item.contractMsg)
          return
        }
        this.$emit('showOtherAction', bitem.type)
      } else if (bitem.type === 'liangchi') {
        if (!item.measureEnable) {
          this.$Toast(item.measureMsg)
          return
        }
        this.$emit('measure', item)
      } else if (bitem.type === 'paichi') {
        const paichiPermission = await this.getListMenuByAccount({
          menuPermission: 'app_serviceNo_fenpei',
          treeFlag: false,
          filterRangeFlag: false
        })
        if (!paichiPermission.length) {
          this.$Toast('当前操作无权限，请稍后再试,或先联系管理员！')
          return
        }
        if (!item.paiChiEnable) {
          this.$Toast(item.paiChiMsg)
          return
        }
        if (!item.hasNoDesignerOrder) {
          this.$Toast('服务单均已派尺')
          return
        }
        if (!item.customerAddress) {
          this.$Toast('详细地址为空，请补充')
          return
        }
        // bitem.params
        /* const { status, data, message } = await this.$http('standardProcess/startWorkflowList', { serviceId: item.serviceId })
        if (!status || !data.length) {
          return this.$Toast(message || '无可用流程')
        }
        const list = data.filter((x) => ['workflow_orderType_service', 'workflow_orderType_design'].includes(x))
        if (!list.length) {
          return this.$Toast('无可用流程')
        } else if (list.length === 1) {
          this.selectPaichiWorkflow({ value: list[0] })
        } else {
          this.showWorkflowPicker = true
          return
        } */
        this.selectPaichiWorkflow()
      } else {
        this.jumpPage(bitem, item)
      }
    },
    selectPaichiWorkflow(e) {
      this.$jumpTo({
        name: 'assign-designer',
        params: {
          /* workflowOrderType: e.value, */
          customerId: this.item.customerId
        }
      })
    },
    async jumpPage(bitem, item) {
      if (!bitem.isHaveAuth) {
        return
      }
      // if (bitem.type === 'paichi' && !item.hasNoDesignerOrder) {
      //   return
      // }
      switch (bitem.type) {
        // case 'paichi': // 分配设计师
        //   break
        case 'shoukuan': // 收款
          if (!item.customerTel) {
            this.$Toast('客户电话为空，请填写客户电话后再收款')
            return
          }
          if (!item.customerAddress) {
            this.$Toast('该客户未完善详细地址')
            return
          }
          break
        case 'paichi': // 派尺权限
          // eslint-disable-next-line no-case-declarations
          break
        case 'hudongleida': // 互动雷达
          return this.jumpServiceNoInfo(item)
        // case '':
        //   break
        default:
      }
      if (bitem.isH5 && bitem.url) {
        const params = bitem.params
        params.serviceId = item.serviceId
        params.customerId = item.customerId
        params.serviceType = this.params.scope
        params.scope = this.params.scope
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
    // 打电话
    async makePhoneCall(item) {
      makePhoneCallInServiceNo(item)
    },
    // 跳转到会员信息页
    jumpToMember(item) {
      const { member } = item
      this.$jumpTo({
        name: 'member-club',
        params: {
          name: item.customerName,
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
    }
  }
}
</script>
<style lang="scss" scoped>
.op-service-no-item {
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
        font-size: 38rpx;
        font-weight: 600;
        max-width: 310rpx;
        padding-right: 30rpx;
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
    }
  }
  .service-flag {
    flex-wrap: wrap;
    background: #f5f6f8;
    border-radius: 12rpx;
    padding: 4rpx 12rpx;
    .item-checkbox {
      width: 36rpx;
      padding-right: 10rpx;
      // padding-top: 28rpx;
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
    width: calc(100% / 5 - 16rpx);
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
<style>
.service-flag-box {
  display: flex;
  flex-wrap: wrap;
  flex-direction: row;
  /* width: 280px; */
}
</style>
