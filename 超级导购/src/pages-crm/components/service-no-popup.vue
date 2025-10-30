<template>
  <u-popup
    :show="showScreen"
    :closeOnClickOverlay="true"
    :safeAreaInsetBottom="false"
    @close="closeScreen"
    mode="bottom"
    bgColor="rgba(0,0,0,0.3)"
  >
    <view class="popup-close-box" @click="closeScreen" :style="closeStyle">
      <view class="popup-close">
        <u-icon name="close" size="25" color="#fff"></u-icon>
      </view>
    </view>
    <view class="screen-all" :style="screenStyle">
      <u-collapse ref="collapse" :border="false" :value="['1', '2']">
        <u-collapse-item :border="false" title="建档时间" name="1">
          <view class="screen-time-options op-flex-xy-center op-flex-between op-flex-wrap">
            <view class="screen-option" @click="toSelectDateTime('beginCreateDt')">
              {{ $u.timeFormat(params.beginCreateDt, 'yyyy-mm-dd') || '选择开始时间' }}
            </view>
            <view class="screen-option" @click="toSelectDateTime('endCreateDt')">
              {{ $u.timeFormat(params.endCreateDt, 'yyyy-mm-dd') || '选择结束时间' }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="综合" name="2">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view class="option" :class="{ active: params.newCustomer }" @click="checkedOptions('newCustomer')">未读客户</view>
            <view class="option" :class="{ active: params.isPayed }" @click="checkedOptions('checkOne', 'isPayed', params.isPayed)">
              已交款
            </view>
            <view class="option" :class="{ active: params.isArrears }" @click="checkedOptions('checkOne', 'isArrears', params.isArrears)">
              欠款
            </view>
            <view class="option" :class="{ active: params.userStatus }" @click="checkedOptions('userStatus', 'userStatus', 'off_job')">
              离职继承
            </view>
            <view class="option" :class="{ active: paichiChecked }" @click="checkedOptions('paichi')">待派尺</view>
            <view
              v-if="tabType === 'eCommerce'"
              class="option"
              :class="{ active: params.subSearchType }"
              @click="checkedOptions('userStatus', 'subSearchType', 'salestool_measure_assist')"
            >
              待量尺
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="客户范围" name="3">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in userScopeList"
              :key="index"
              class="option"
              :class="{ active: item.value === params.scope }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', 'scope', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="跟进状态" name="4">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in followList"
              :key="index"
              class="option"
              :class="{ active: item.value === params.isFollow }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', 'isFollow', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="客户状态" name="5">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in customerStatusList"
              :key="index"
              class="option"
              :class="{ active: params.customerStatusList.includes(item.value) }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('checkbox', 'customerStatusList', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="客户来源" name="6">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in customerSourceList"
              :key="index"
              class="option"
              :class="{ active: item.value === params.customerSource }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', 'customerSource', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="渠道来源" name="6" v-if="tabType !== 'eCommerce'">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in sourceChannelList"
              :key="index"
              class="option"
              :class="{ active: item.value === params.sourceChannelList }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', 'sourceChannelList', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="创建标识" name="7">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in customerOrderFlag"
              :key="index"
              class="option"
              :class="{ active: item.value === params.createFlagList }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', 'createFlagList', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="国补类型" name="7">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in subsidyTypeOptions"
              :key="index"
              class="option"
              :class="{ active: item.label === params.subsidyType }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', 'subsidyType', item.label)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
      </u-collapse>
    </view>
    <view class="screen-handle">
      <view class="button reset-button" @click="reset">清空</view>
      <view class="button confirm-button" @click="confirm">确定</view>
      <view v-if="isReadAllCustomer" class="button read-button" @click="onClickRead">一键已读</view>
    </view>
    <u-datetime-picker
      v-if="showDatetimePicker"
      :show="showDatetimePicker"
      :value="params[pickerKey]"
      :closeOnClickOverlay="true"
      @close="showDatetimePicker = false"
      @cancel="showDatetimePicker = false"
      @confirm="dateTimeConfirm"
      mode="date"
    ></u-datetime-picker>
  </u-popup>
</template>
<script>
import { objectToStyle } from '@/utils/tools'
export default {
  props: {
    tabType: {
      type: String,
      default: 'serviceNo'
    },
    userScopeList: {
      type: Array,
      default: () => []
    },
    customerStatusList: {
      type: Array,
      default: () => []
    },
    customerOrderFlag: {
      type: Array,
      default: () => []
    },
    sourceChannelList: {
      type: Array,
      default: () => []
    },
    customerSourceList: {
      type: Array,
      default: () => []
    },
    subsidyTypeOptions: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      showScreen: false,
      showDatetimePicker: false,
      pickerKey: 'beginCreateDt',
      listBoxHeight: 'calc(100vh - 350rpx)',
      followList: [
        { label: '待跟进', value: true },
        { label: '超时跟进', value: false }
      ],
      params: {
        isPayed: '',
        isArrears: '',
        newCustomer: false,
        scope: 'self',
        isFollow: '',
        customerStatusList: [],
        createFlagList: '',
        sourceChannelList: '',
        customerSource: '',
        beginCreateDt: null,
        endCreateDt: null,
        userStatus: '',
        workflowNodeStatusList: [], // n_xuqiuqueren ，待派尺
        excludeCustomerStatusList: [], // cs_lost 待派尺
        subSearchType: '', // salestool_measure_assist 待量尺
        subsidyType: '' // 国补类型
      },
      isReadAllCustomer: false
    }
  },
  computed: {
    screenStyle() {
      const menuButtonObject = wx.getMenuButtonBoundingClientRect()
      const offsetTop = menuButtonObject.top + menuButtonObject.height + 10 + 'px'
      return objectToStyle({
        height: `calc(100vh - 120rpx - ${offsetTop})`,
        borderRadius: '28rpx 28rpx 0 0 ',
        overflow: 'hidden',
        overflowY: 'auto',
        padding: '24rpx 36rpx 0 36rpx',
        boxSizing: 'border-box'
      })
    },
    closeStyle() {
      const menuButtonObject = wx.getMenuButtonBoundingClientRect()
      const offsetTop = menuButtonObject.top + menuButtonObject.height + 10 + 'px'
      return objectToStyle({
        padding: `${menuButtonObject.top}px 0 0 10px`,
        height: offsetTop
      })
    },
    paichiChecked() {
      if (this.params.workflowNodeStatusList.includes('n_xuqiuqueren') && this.params.excludeCustomerStatusList.includes('cs_lost')) {
        return true
      }
      return false
    }
  },
  methods: {
    show(params) {
      Object.keys(this.params).forEach((key) => {
        params[key] && (this.params[key] = params[key])
        if (params[key] === 'beginCreateDt' || params[key] === 'endCreateDt') {
          this.params[key] = +params[key] || Number(new Date())
        }
      })
      this.showScreen = true
    },
    closeScreen() {
      this.showScreen = false
      this.$emit('close')
    },
    toSelectDateTime(type) {
      this.pickerKey = type
      this.$nextTick(() => {
        this.showDatetimePicker = true
      })
      this.$forceUpdate()
    },
    setCreateTime(begin, timestamp) {
      let time = begin ? '00:00:00' : '23:59:59'
      time = new Date(`${this.$u.timeFormat(timestamp, 'yyyy/mm/dd')} ${time}`).valueOf()
      return time
    },
    dateTimeConfirm({ value }) {
      this.params[this.pickerKey] = this.setCreateTime(this.pickerKey.indexOf('begin') > -1, value)
      this.showDatetimePicker = false
      if (this.params.beginCreateDt > this.params.endCreateDt) {
        uni.showToast({
          title: '开始时间不能大于结束时间',
          icon: 'none'
        })
        this.params.endCreateDt = this.params.beginCreateDt
        return
      }
    },
    checkedOptions(type, key = null, value = null) {
      // 单个按钮选择
      if (type === 'checkOne') {
        if (!this.params[key]) {
          this.params[key] = 1
        } else {
          this.params[key] = ''
        }
      }
      // 单选
      if (type === 'radio') {
        if (key === 'scope' && this.params[key] === value) {
          return
        }
        if (this.params[key] === value) {
          this.params[key] = ''
        } else {
          this.params[key] = value
        }
      }
      if (type === 'checkbox') {
        const valueIndex = this.params[key].indexOf(value)
        if (valueIndex > -1) {
          this.params[key].splice(valueIndex, 1)
        } else {
          this.params[key].push(value)
        }
      }
      if (type === 'newCustomer') {
        /* 显示‘一键已读’按钮 */
        this.isReadAllCustomer = !this.isReadAllCustomer
        this.params.newCustomer = !this.params.newCustomer
      }
      if (type === 'userStatus') {
        if (this.params[key] === value) {
          this.params[key] = ''
        } else {
          this.params[key] = value
        }
      }
      if (type === 'paichi') {
        if (this.params.workflowNodeStatusList.includes('n_xuqiuqueren') && this.params.excludeCustomerStatusList.includes('cs_lost')) {
          this.params.workflowNodeStatusList = this.params.workflowNodeStatusList.filter((item) => {
            return item !== 'n_xuqiuqueren'
          })
          this.params.excludeCustomerStatusList = this.params.excludeCustomerStatusList.filter((item) => {
            return item !== 'cs_lost'
          })
        } else {
          this.params.workflowNodeStatusList.push('n_xuqiuqueren')
          this.params.excludeCustomerStatusList.push('cs_lost')
        }
      }
    },
    reset() {
      this.params = {
        isPayed: '',
        isArrears: '',
        newCustomer: false,
        scope: 'self',
        isFollow: '',
        customerStatusList: [],
        createFlagList: '',
        sourceChannelList: '',
        customerSource: '',
        userStatus: '',
        workflowNodeStatusList: [], // n_xuqiuqueren ，待派尺
        excludeCustomerStatusList: [], // cs_lost 待派尺
        subSearchType: '', // salestool_measure_assist 待量尺
        subsidyType: ''
      }
      this.isReadAllCustomer = false
      // this.$emit('reset', this.params)
    },
    confirm() {
      this.showScreen = false
      this.$emit('confirm', this.params)
    },
    onClickRead() {
      /* 一键已读 */
      this.showScreen = false
      this.$emit('onClickRead', this.params)
      setTimeout(() => {
        this.params.newCustomer = false
        this.isReadAllCustomer = false
      }, 500)
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '22rpx'
      if (str && str.length > 5) {
        fontSize = '20rpx'
      }
      if (str && str.length > 6) {
        fontSize = '18rpx'
      }
      return fontSize
    }
  }
}
</script>
<style lang="scss" scoped>
.popup-close-box {
  width: 100%;
  padding: 0 20rpx;
  box-sizing: border-box;
  .popup-close {
    display: inline-block;
    padding: 10rpx;
    border-radius: 50rpx;
    background: rgba(0, 0, 0, 0.4);
  }
}
.screen-all {
  background: #fff;
  overflow-y: auto;
  /deep/ .u-collapse-item__content__text {
    padding: 36rpx 0 24rpx 0 !important;
  }
  .screen-options {
    .option {
      box-sizing: border-box;
      padding: 0 10rpx;
      width: 30%;
      margin: 0 1.5% 16rpx 1.5%;
      height: 70rpx;
      line-height: 70rpx;
      text-align: center;
      font-size: 24rpx;
      font-weight: 400;
      color: #666;
      background: #eee;
      border-radius: 38rpx;
    }
    .active {
      background: #e9f1fc;
      color: #4378ff;
    }
  }
  .screen-time-options {
    .screen-option {
      box-sizing: border-box;
      padding: 0 10rpx;
      width: 49%;
      height: 70rpx;
      line-height: 70rpx;
      text-align: center;
      font-size: 24rpx;
      font-weight: 400;
      color: #666;
      background: #eee;
      border-radius: 38rpx;
    }
  }
}
.screen-handle {
  background: #fff;
  height: 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  .button {
    width: 40%;
    height: 80rpx;
    line-height: 80rpx;
    border-radius: 40rpx;
    text-align: center;
    font-size: 32rpx;
    font-weight: 400;
  }
  .read-button {
    background: #3278ff;
    color: #fff;
    margin-right: 5rpx;
    margin-left: 5rpx;
  }
  .confirm-button {
    background: #3278ff;
    color: #fff;
    margin-right: 10rpx;
  }
  .reset-button {
    color: #3278ff;
    background: #d2deff;
    margin-right: 10rpx;
    margin-left: 5rpx;
  }
}
</style>
