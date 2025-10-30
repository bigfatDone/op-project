<template>
  <u-popup :show="showScreen" :closeOnClickOverlay="true" @close="closeScreen" round="20" mode="right">
    <view class="screen-all" :style="{ height: listBoxHeight }">
      <!-- <view class="screen-header">
        <view></view>
        <view>全部筛选</view>
        <view><i class="iconfont icon-close" @click="closeScreen" /></view>
      </view> -->
      <view class="op-p-20">
        <u-text text="列表默认查询365天内的服务单，如需扩大查询范围，请调整创建时间。" color="#f36c60" :size="14"></u-text>
      </view>
      <u-collapse ref="collapse" :border="false" :value="['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11']">
        <u-collapse-item :border="false" title="建档时间" name="1">
          <view class="screen-time-options op-flex-xy-center op-flex-between op-flex-wrap">
            <view class="screen-option" @click="toSelectDateTime('createStartDt')">
              {{ $u.timeFormat(params.createStartDt, 'yyyy-mm-dd') || '选择开始时间' }}
            </view>
            <view class="screen-option" @click="toSelectDateTime('createEndDt')">
              {{ $u.timeFormat(params.createEndDt, 'yyyy-mm-dd') || '选择结束时间' }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="服务单范围" name="2">
          <view class="screen-options op-flex-xy-center op-flex-between op-flex-wrap">
            <view
              v-for="(item, index) in serviceTypeList"
              :key="index"
              class="option"
              :class="{ active: item.value === params.scope }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', 'scope', item.value)"
            >
              {{ item.label }}
            </view>
            <!-- 用来占位的 -->
            <view class="option hide" v-for="otherItem in 3 - (serviceTypeList.length % 3)" :key="otherItem"></view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="品牌" name="3">
          <view class="screen-options op-flex-xy-center op-flex-between op-flex-wrap">
            <view
              v-for="(item, index) in brandList"
              :key="index"
              class="option"
              :class="{ active: item.value === params.brand }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', 'brand', item.value)"
            >
              {{ item.label }}
            </view>
            <!-- 用来占位的 -->
            <view class="option hide" v-for="otherItem in 3 - (serviceTypeList.length % 3)" :key="otherItem"></view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="品类" name="4">
          <view class="screen-options op-flex-xy-center op-flex-between op-flex-wrap">
            <view
              v-for="(item, index) in categoryList"
              :key="index"
              class="option"
              :class="{ active: item.value === params.category }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', 'category', item.value)"
            >
              {{ item.label }}
            </view>
            <!-- 用来占位的 -->
            <view class="option hide" v-for="otherItem in 3 - (serviceTypeList.length % 3)" :key="otherItem"></view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="客户状态" name="3">
          <view class="screen-options op-flex-xy-center op-flex-between op-flex-wrap">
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
            <!-- 用来占位的 -->
            <view class="option hide" v-for="otherItem in 3 - (customerStatusList.length % 3)" :key="otherItem"></view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="售后状态" name="4">
          <view class="screen-options op-flex-xy-center op-flex-between op-flex-wrap">
            <view
              v-for="(item, index) in workflowNodeStatusDic"
              :key="index"
              class="option"
              :class="{ active: params.workflowNodeStatusList.includes(item.value) }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('checkbox', 'workflowNodeStatusList', item.value)"
            >
              {{ item.label }}
            </view>
            <!-- 用来占位的 -->
            <view class="option hide" v-for="otherItem in 3 - (workflowNodeStatusDic.length % 3)" :key="otherItem"></view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="当前任务" name="5">
          <view class="screen-options op-flex-xy-center op-flex-between op-flex-wrap">
            <view
              v-for="(item, index) in standardNodeDic"
              :key="index"
              class="option"
              :class="{ active: params.standardTaskCodeList.includes(item.value) }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('checkbox', 'standardTaskCodeList', item.value)"
            >
              {{ item.label }}
            </view>
            <!-- 用来占位的 -->
            <view class="option hide" v-for="otherItem in 3 - (standardNodeDic.length % 3)" :key="otherItem"></view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="收款时间" name="6">
          <view class="screen-time-options op-flex-xy-center op-flex-between op-flex-wrap">
            <view class="screen-option" @click="toSelectDateTime('receiptStartDt')">
              {{ params.receiptStartDt ? $u.timeFormat(params.receiptStartDt, 'yyyy-mm-dd') : '选择开始时间' }}
            </view>
            <view class="screen-option" @click="toSelectDateTime('receiptEndDt')">
              {{ params.receiptEndDt ? $u.timeFormat(params.receiptEndDt, 'yyyy-mm-dd') : '选择结束时间' }}
            </view>
          </view>
        </u-collapse-item>

        <u-collapse-item
          :border="false"
          :title="ifTitle.label"
          :name="ifTitle.name"
          v-for="(ifTitle, ifIndex) in ifTitleList"
          :key="ifIndex"
        >
          <view class="screen-options op-flex-xy-center op-flex-between op-flex-wrap">
            <view
              v-for="(item, index) in ifList"
              :key="index"
              class="option"
              :class="{ active: item.value === params[ifTitle.value] }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', ifTitle.value, item.value, ifTitle)"
            >
              {{ item.label }}
            </view>
            <!-- 用来占位的 -->
            <view class="option hide" v-for="otherItem in 3 - (ifList.length % 3)" :key="otherItem"></view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="是否有尾款" name="11">
          <view class="screen-options op-flex-xy-center op-flex-between op-flex-wrap">
            <view
              v-for="(item, index) in paymentDic"
              :key="index"
              class="option"
              :class="{ active: item.value === params.paymentDic }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('radio', 'paymentDic', item.value)"
            >
              {{ item.label }}
            </view>
            <!-- 用来占位的 -->
            <view class="option hide" v-for="otherItem in 3 - (paymentDic.length % 3)" :key="otherItem"></view>
          </view>
        </u-collapse-item>
      </u-collapse>
      <view class="screen-handle op-flex-xy-center op-flex-between">
        <view class="button reset-button" @click="reset">清空</view>
        <view class="button confirm-button" @click="confirm">确定</view>
      </view>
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
import { mapActions } from 'vuex'
export default {
  props: {
    tabType: {
      type: String,
      default: 'serviceNo'
    },
    serviceTypeList: {
      type: Array,
      default: () => []
    },
    sourceChannelList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      showScreen: false,
      showDatetimePicker: false,
      pickerKey: 'createStartDt',
      listBoxHeight: 'calc(100vh - 200rpx)',
      params: {
        searchKeyword: '',
        no: '', // 服务单号
        serviceNo: '', // 服务号
        customerName: '', // 客户姓名
        customerTel: '', // 客户手机号
        customerAddress: '', // 客户地址
        brand: '', // 品牌
        category: '', // 品类
        shopId: '', // 门店
        arriveStatus: '', // 进店状态
        customerStatusList: [], // 客户状态
        registrar: '', // 报备员
        salesmanId: '', // 导购ID
        standardTaskCodeList: [], // 当前任务
        workflowNodeStatusList: [], // (节点)售后状态
        designerId: '', // 设计师Id
        isRead: '', // 已读状态
        taskTimeout: '', // 任务是否超时
        hasDesigner: '', // 是否有设计师
        productionOrderContractNo: '', // 工厂合同自编号
        append: '', // 是否补单
        repeatTag: '', // 是否撞单
        isArrears: '', // 是否有尾款
        pay: '', // 转定日期
        createStartDt: '', // 创建开始日期
        createEndDt: '', // 创建结束日期
        contractSign: '', // 合同签约日期
        orderPalce: '', // 订单下单完成日期
        contractPriceVerification: '', // 合同审价日期
        measure: '', // 初尺完成日期
        design: '', // 出图日期
        scope: 'self',
        searchType: 'order',
        orderStatusQueryType: 'allServiceType', // 服务单类型
        pageNo: 1,
        pageSize: 10,
        freeMeasure: '', // 是否免量
        overtime: '', // 任务超时
        receiptStartDt: '', // 收款开始日期
        receiptEndDt: '', // 收款结束日期
        paymentDic: ''
      },
      brandList: [], //品牌
      categoryList: [], //品类
      customerStatusList: [], //客户状态
      standardNodeDic: [], //当前任务
      // 售后状态字典
      workflowNodeStatusDic: [
        { label: '已调度', value: 'n_dispatched' },
        { label: '已送货', value: 'n_deliveryed' },
        { label: '已安装', value: 'n_installed' },
        { label: '已验收', value: 'n_accepted' }
      ],
      ifTitleList: [
        { label: '是否撞单', value: 'repeatTag', name: 7 },
        { label: '是否补单', value: 'append', name: 8 },
        { label: '是否免量', value: 'freeMeasure', name: 9 },
        { label: '任务超时', value: 'overtime', name: 10 }
      ],
      ifList: [
        { label: '是', value: '1' },
        { label: '否', value: '0' }
      ],
      // 是否有尾款选项
      paymentDic: [
        { label: '待收款>0', value: '1' },
        { label: '待收款=0', value: '0' },
        { label: '待收款<0', value: '-1' }
      ]
    }
  },
  computed: {
    screenTop() {
      const menuButtonObject = wx.getMenuButtonBoundingClientRect()
      console.log('menuButtonObject', menuButtonObject)
      return menuButtonObject.top + menuButtonObject.height + 'px'
    }
  },
  methods: {
    ...mapActions(['getDictSimple']),
    async getList() {
      return new Promise(async (resolve) => {
        if (!this.brandList.length) {
          this.brandList = await this.getDictSimple({
            type: 'ROOT_brand',
            restart: true
          })
        }
        if (!this.categoryList.length) {
          this.categoryList = await this.getDictSimple({
            type: 'ROOT_category',
            restart: true
          })
        }
        if (!this.customerStatusList.length) {
          this.customerStatusList = await this.getDictSimple({
            type: 'ROOT_MTDS_customer_status',
            restart: true
          })
        }
        if (!this.standardNodeDic.length) {
          this.standardNodeDic = await this.getDictSimple({
            type: 'ROOT_MTDS_standard_taks_code',
            restart: true
          })
        }
        resolve()
      })
    },
    show(params) {
      this.getList().then(() => {
        Object.keys(this.params).forEach((key) => {
          params[key] && (this.params[key] = params[key])
          // if (params[key] === 'createStartDt' || params[key] === 'createEndDt') {
          //   console.log(params[key], 888)
          //   this.params[key] = +params[key] || Number(new Date())
          // }
        })
        this.showScreen = true
      })
    },
    closeScreen() {
      this.showScreen = false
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
      this.params[this.pickerKey] = this.setCreateTime(this.pickerKey.indexOf('Start') > -1, value)
      this.showDatetimePicker = false
      if (this.params.createStartDt && this.params.createEndDt && this.params.createStartDt > this.params.createEndDt) {
        uni.showToast({
          title: '开始时间不能大于结束时间',
          icon: 'none'
        })
        this.params.createEndDt = this.params.createStartDt
        return
      }
      if (this.params.receiptStartDt && this.params.receiptEndDt && this.params.receiptStartDt > this.params.receiptEndDt) {
        uni.showToast({
          title: '开始时间不能大于结束时间',
          icon: 'none'
        })
        this.params.receiptEndDt = this.params.receiptStartDt
        return
      }
    },
    checkedOptions(type, key = null, value = null) {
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
    },
    reset() {
      const params = JSON.parse(JSON.stringify(this.params))
      this.params = {
        searchKeyword: '',
        no: '', // 服务单号
        serviceNo: '', // 服务号
        customerName: '', // 客户姓名
        customerTel: '', // 客户手机号
        customerAddress: '', // 客户地址
        brand: '', // 品牌
        category: '', // 品类
        shopId: '', // 门店
        arriveStatus: '', // 进店状态
        customerStatusList: [], // 客户状态
        registrar: '', // 报备员
        salesmanId: '', // 导购ID
        standardTaskCodeList: [], // 当前任务
        workflowNodeStatusList: [], // (节点)售后状态
        designerId: '', // 设计师Id
        isRead: '', // 已读状态
        taskTimeout: '', // 任务是否超时
        hasDesigner: '', // 是否有设计师
        productionOrderContractNo: '', // 工厂合同自编号
        append: '', // 是否补单
        repeatTag: '', // 是否撞单
        isArrears: '', // 是否有尾款
        pay: '', // 转定日期
        createStartDt: params.createStartDt, // 创建开始日期
        createEndDt: params.createEndDt, // 创建结束日期
        contractSign: '', // 合同签约日期
        orderPalce: '', // 订单下单完成日期
        contractPriceVerification: '', // 合同审价日期
        measure: '', // 初尺完成日期
        design: '', // 出图日期
        scope: 'self',
        searchType: 'order',
        orderStatusQueryType: 'allServiceType', // 服务单类型
        pageNo: 1,
        pageSize: 10,
        freeMeasure: '', // 是否免量
        overtime: '', // 任务超时
        receiptStartDt: '', // 收款开始日期
        receiptEndDt: '', // 收款结束日期
        paymentDic: ''
      }
      // this.$emit('reset', this.params)
    },
    confirm() {
      this.showScreen = false
      this.$emit('confirm', this.params)
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '22rpx'
      if (str && str.length > 5) {
        fontSize = '20rpx'
      }
      if (str && str.length > 7) {
        fontSize = '18rpx'
      }
      return fontSize
    }
  }
}
</script>
<style lang="scss" scoped>
.screen-header {
  padding: 24rpx;
}
.screen-all {
  width: 560rpx;
  padding: 24rpx 0 100rpx 0;
  background: #fff;
  overflow-y: auto;
  /deep/ .u-collapse-item__content__text {
    padding: 12rpx !important;
  }
  .screen-options {
    .option {
      background-color: #f1f3f5;
      text-align: center;
      padding: 10rpx 0;
      font-size: 24rpx;
      font-weight: 400;
      width: calc(100% / 3 - 8rpx);
      margin-bottom: 12rpx;
      border-radius: 40rpx;
      &.hide {
        background-color: transparent;
      }
    }
    .active {
      background-color: #c6d6ff;
      color: #4367ff;
    }
  }
  .screen-time-options {
    .screen-option {
      width: 49%;
      background-color: #f1f3f5;
      text-align: center;
      padding: 10rpx 0;
      font-size: 24rpx;
      font-weight: 400;
      margin-top: 12rpx;
      // color: #4367ff;
      color: #606266;
      border-radius: 40rpx;
    }
  }
  .screen-handle {
    width: 100%;
    position: absolute;
    left: 0;
    bottom: 10rpx;
    padding: 12rpx 24rpx;
    background: #fff;
    box-sizing: border-box;
    font-size: 28rpx;
    .button {
      flex: 1;
      color: #fff;
      text-align: center;
      line-height: 60rpx;
    }
    .confirm-button {
      background-color: #4367ff;
      border: 1rpx solid #4367ff;
      color: #fff;
      border-top-right-radius: 60rpx;
      border-bottom-right-radius: 60rpx;
    }
    .reset-button {
      background-color: #fff;
      border: 1rpx solid #4367ff;
      color: #4367ff;
      border-top-left-radius: 60rpx;
      border-bottom-left-radius: 60rpx;
    }
  }
}
</style>
