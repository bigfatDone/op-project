<template>
  <u-popup :show="show" mode="right" @close="show = false">
    <view class="order-filter">
      <div class="headline op-flex op-p-x-lg">
        <text class="op-flex-1 canel" @click="show = false">取消</text>
        <text class="title">筛选</text>
        <text class="op-flex-1">&nbsp;</text>
      </div>
      <div class="content op-p-y-lg">
        <div class="group">
          <div class="group-title">订单类别</div>
          <div class="group-body op-clear">
            <view v-for="(item, index) in dicts.ROOT_MTDS_order_category" :key="index" class="group-tags">
              <span
                op-collect-id="handbill_orderCategory"
                @tap="onRadio('orderCategory', item)"
                class="group-tag"
                :class="{ active: params.orderCategory === item.value }"
              >
                {{ item.label }}
              </span>
            </view>
          </div>
        </div>
        <div class="group" v-if="scopeList && scopeList.length > 0">
          <div class="group-title">查找范围</div>
          <div class="group-body op-clear">
            <view v-for="(item, index) in scopeList" :key="index" class="group-tags">
              <span
                op-collect-id="handbill_scope"
                @tap="onRadio('queryScope', item)"
                class="group-tag"
                :class="{ active: params.queryScope === item.value }"
              >
                {{ item.label }}
              </span>
            </view>
          </div>
        </div>
        <div class="group">
          <div class="group-title">品牌</div>
          <div class="group-body op-clear">
            <view class="group-tags">
              <span
                op-collect-id="handbill_brand"
                @tap="onCheckBoxAll('brandInclude')"
                class="group-tag"
                :class="{ active: JSON.stringify(params.brandInclude) === '[]' }"
              >
                全部
              </span>
            </view>
            <view v-for="(item, index) in dicts.ROOT_brand" :key="index" class="group-tags">
              <span
                op-collect-id="handbill_brand"
                @tap="onCheckBox('brandInclude', item)"
                class="group-tag"
                :class="{ active: params.brandInclude.includes(item.value) }"
              >
                {{ item.label }}
              </span>
            </view>
          </div>
        </div>
        <div class="group">
          <div class="group-title">品类</div>
          <div class="group-body op-clear">
            <view class="group-tags">
              <span
                op-collect-id="handbill_brand"
                @tap="onCheckBoxAll('categoryInclude')"
                class="group-tag"
                :class="{ active: JSON.stringify(params.categoryInclude) === '[]' }"
              >
                全部
              </span>
            </view>
            <view class="group-tags" v-for="(item, index) in dicts.ROOT_category" :key="index">
              <span
                op-collect-id="handbill_category"
                @tap="onCheckBox('categoryInclude', item)"
                class="group-tag"
                :class="{ active: params.categoryInclude.includes(item.value) }"
              >
                {{ item.label }}
              </span>
            </view>
          </div>
        </div>
        <div class="group">
          <div class="group-title">订单状态</div>
          <div class="group-body op-clear">
            <view class="order-status-title">
              <view>
                <u--input
                  v-model="orderStatusSearchKey"
                  prefixIcon="search"
                  prefixIconStyle="font-size: 22px;color: #909399"
                  shape="circle"
                  font-size="24rpx"
                  :customStyle="{ height: '20rpx', fontSize: '24rpx', padding: '18rpx 18rpx' }"
                  placeholder="搜索订单状态"
                ></u--input>
              </view>
              <span class="op-right show_all" @tap="showAllOrderStatus = !showAllOrderStatus">
                {{ showAllOrderStatus ? '展开' : '收起' }}全部
              </span>
            </view>
            <view class="group-tags" v-if="!orderStatusSearchKey">
              <span
                op-collect-id="handbill_brand"
                @tap="onCheckBoxAll('statusInclude')"
                class="group-tag"
                :class="{ active: JSON.stringify(params.statusInclude) === '[]' }"
              >
                全部
              </span>
            </view>
            <view class="group-tags" v-for="(item, index) in orderStatusList" :key="index">
              <span
                op-collect-id="handbill_orderStatus"
                @tap="onCheckBox('statusInclude', item)"
                class="group-tag"
                :class="{ active: params.statusInclude.includes(item.value) }"
              >
                {{ item.label }}
              </span>
            </view>
          </div>
        </div>
        <div class="group">
          <div class="group-title">传单时间</div>
          <div class="group-body u-flex">
            <view op-collect-id="handbill_isPayedSelect" class="group-tag timer" @tap="switchTime('syncDtStart')">
              {{ params.syncDtStart ? '开始:' + $u.timeFormat(params.syncDtStart) : '选择开始时间' }}
            </view>
            <view op-collect-id="handbill_isPayedSelect" class="group-tag timer" @tap="switchTime('syncDtEnd')">
              {{ params.syncDtEnd ? '结束:' + $u.timeFormat(params.syncDtEnd) : '选择结束时间' }}
            </view>
          </div>
        </div>
        <u-datetime-picker
          :show="timePickerShow"
          v-model="timePickerValue"
          mode="date"
          :minDate="timePickerConfig.limitStart"
          :maxDate="timePickerConfig.limitEnd"
          :formatter="timePickerConfig.formatter"
          :defaultIndex="timePickerConfig.defaultIndex"
          @confirm="confirmCurrentTime"
          @cancel="timePickerShow = false"
        ></u-datetime-picker>
        <template v-if="params.orderCategory === 'LSD'">
          <div class="group">
            <div class="group-title">服务单号</div>
            <div class="group-body op-font-24 op-m-t-sm">
              <u-input
                v-model="params.serviceNo"
                border="surround"
                fontSize="24rpx"
                :customStyle="{ height: '20rpx', fontSize: '24rpx', padding: '10rpx 18rpx' }"
                placeholder="请输入服务单号"
              />
            </div>
          </div>
          <div class="group">
            <div class="group-title">主合同号</div>
            <div class="group-body op-font-24 op-m-t-sm">
              <u-input
                v-model="params.mainProductionOrderNo"
                border="surround"
                fontSize="24rpx"
                :customStyle="{ height: '20rpx', fontSize: '24rpx', padding: '10rpx 18rpx' }"
                placeholder="请输入主合同号"
              />
            </div>
          </div>
        </template>
      </div>
      <div class="footline op-flex">
        <view class="op-flex-1 op-p-base">
          <u-button type="primary" shape="circle" :plain="true" size="small" @click="reset">重置</u-button>
        </view>
        <view class="op-flex-1 op-p-base">
          <u-button type="primary" shape="circle" size="small" @click="submit">确定</u-button>
        </view>
      </div>
    </view>
  </u-popup>
</template>
<script>
import { mapActions } from 'vuex'
const now = new Date()
export default {
  props: {
    scopeList: {
      type: Array,
      default: () => []
    },
    value: {
      type: Object,
      default: () => ({
        orderCategory: 'LSD',
        queryScope: 'all',
        brandInclude: [],
        categoryInclude: [],
        statusInclude: [],
        syncDtStart: '',
        syncDtEnd: '',
        productionOrderContractNoInclude: ''
      })
    }
  },
  data() {
    return {
      show: false,
      isload: false,
      // 当前选择时间组件
      timePickerShow: false,
      currentTimeType: 'syncDtStart',
      timePickerValue: now.getTime(),
      showAllOrderStatus: false,
      params: {
        orderCategory: 'LSD',
        queryScope: 'all',
        brandInclude: [],
        categoryInclude: [],
        statusInclude: [],
        syncDtStart: '',
        syncDtEnd: '',
        serviceNo: '',
        mainProductionOrderNo: ''
      },
      dicts: {
        ROOT_brand: [],
        ROOT_category: [],
        ROOT_MTDS_order_category: [], // 订单类别 LSD/GCD/WMD
        ROOT_MTDS_pro_order_status: [] // 订单状态
      },
      proOrderStatusDir: [],
      orderStatusSearchKey: ''
    }
  },
  computed: {
    timePickerConfig() {
      const year = now.getFullYear()
      const month = now.getMonth() + 1
      const day = now.getDate()
      const str = `${year}/${month}/${day}`
      console.log('year/month/day:', str)
      return {
        defaultIndex: [1, month - 1, day - 1],
        limitStart: new Date(`${year - 1}/01/01 00:00:00`).getTime(),
        limitEnd: new Date(`${year}/${month}/${day} 23:59:59`).getTime(),
        formatter(type, value) {
          if (type === 'year') {
            return `${value}年`
          }
          if (type === 'month') {
            return `${value}月`
          }
          if (type === 'day') {
            return `${value}日`
          }
          return value
        }
      }
    },
    orderStatusList() {
      return this.showAllOrderStatus
        ? this.proOrderStatusDir
        : this.proOrderStatusDir.filter((x, i) => {
            if (this.orderStatusSearchKey) {
              return x.label.indexOf(this.orderStatusSearchKey) > -1
            } else {
              return i < 11
            }
          })
    }
  },
  watch: {
    value(v) {
      if (JSON.stringify(v) !== JSON.stringify(this.params)) {
        this.params = { ...v }
      }
    }
  },
  created() {
    this.params = { ...this.value }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async open() {
      this.show = true
      if (!this.isLoad) {
        const data = await this.selectDictMapByCon({
          dictTypeList: ['ROOT_brand', 'ROOT_category', 'ROOT_MTDS_pro_order_status', 'ROOT_MTDS_order_category'],
          restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
        })
        // console.log('data', data)
        const { ROOT_brand, ROOT_category, ROOT_MTDS_pro_order_status, ROOT_MTDS_order_category } = data
        this.$set(this.dicts, 'ROOT_brand', ROOT_brand)
        this.$set(this.dicts, 'ROOT_category', ROOT_category)
        this.$set(this.dicts, 'ROOT_MTDS_pro_order_status', ROOT_MTDS_pro_order_status)
        // console.log('ROOT_MTDS_order_category', ROOT_MTDS_order_category)
        this.$set(this.dicts, 'ROOT_MTDS_order_category', ROOT_MTDS_order_category)
        this.setProOrderStatus()
        this.isLoad = true
      }
    },
    setProOrderStatus() {
      const list = this.dicts.ROOT_MTDS_pro_order_status
      const defaultStatus = [
        { sort: 1, label: '已处理' },
        { sort: 2, label: '已接单' },
        { sort: 3, label: '传单中' },
        { sort: 4, label: '已取消' },
        { sort: 5, label: '已退回' },
        { sort: 6, label: '扣款通过' },
        { sort: 7, label: '扣款失败' },
        { sort: 8, label: '已传单' },
        { sort: 9, label: '技术审核中' },
        { sort: 10, label: '技术审核不通过' },
        { sort: 11, label: '价格审核中' }
      ]
      let newList = []
      list.forEach((item) => {
        item.sort = 12
        defaultStatus.forEach((items) => {
          if (items.label === item.label) {
            item.sort = items.sort
          }
        })
      })
      newList = list.sort((x, y) => {
        return x.sort - y.sort
      })
      this.proOrderStatusDir = newList
    },
    reset() {
      this.params = {
        pageNo: 1,
        pageSize: 10,
        scenarioFlag: 'productionOrderQueryPageWXWorkBench',
        orderCategory: 'LSD',
        queryScope: 'all',
        brandInclude: [],
        categoryInclude: [],
        statusInclude: [],
        syncDtStart: '',
        syncDtEnd: '',
        serviceNo: '',
        mainProductionOrderNo: ''
      }
      this.$emit('input', this.params)
    },
    submit() {
      this.show = false
      this.$emit('input', this.params)
      this.$emit('confirm')
    },

    timePickerFormatter(type, value) {
      if (type === 'year') {
        return `${value}年`
      }
      if (type === 'month') {
        return `${value}月`
      }
      if (type === 'day') {
        return `${value}日`
      }
      return value
    },
    switchTime(type) {
      this.timePickerShow = true
      this.currentTimeType = type
    },
    // 选择时间回调
    confirmCurrentTime({ value }) {
      const now = new Date(value)
      // console.log('confirmCurrentTime', now)
      const year = now.getFullYear()
      const month = now.getMonth() + 1
      const day = now.getDate()
      const str = `${year}/${month}/${day}`
      this.params[this.currentTimeType] = new Date(str).getTime()
      if (this.currentTimeType === 'syncDtEnd') {
        this.params[this.currentTimeType] = this.params[this.currentTimeType] + 24 * 60 * 60 * 1000 - 1000
      }
      if (this.params.syncDtStart && this.params.syncDtEnd && this.params.syncDtStart > this.params.syncDtEnd) {
        const { syncDtStart, syncDtEnd } = this.params
        this.params.syncDtStart = syncDtEnd
        this.params.syncDtEnd = syncDtStart
      }
      // console.log('confirmCurrentTime', this.params[this.currentTimeType])
      this.timePickerShow = false
    },
    //所有单选方法
    onRadio(type, item) {
      if (this.params[type] === item.value) {
        this.params[type] = ''
      } else {
        this.params[type] = item.value
      }
      this.$forceUpdate()
    },
    onCheckBoxAll(type) {
      this.params[type] = []
      this.$forceUpdate()
    },
    onCheckBox(type, item) {
      if (item.value === '') {
        this.params[type] = []
      }
      if (this.params[type].includes(item.value)) {
        const i = this.params[type].findIndex((x) => x === item.value)
        this.params[type].splice(i, 1)
      } else {
        this.params[type].push(item.value)
        this.$set(this.params, type, this.params[type])
      }
      this.$forceUpdate()
    }
  }
}
</script>
<style lang="scss" scoped>
.order-filter {
  height: 100vh;
  .headline {
    line-height: 90rpx;
    .canel {
      font-size: 28rpx;
      color: $u-tips-color;
    }
    .title {
      font-size: 32rpx;
    }
  }
  .content {
    height: calc(100vh - 180rpx);
    box-sizing: border-box;
    overflow: auto;
  }
  .group {
    padding: 0 24rpx;
    margin-bottom: 12rpx;
    display: flex;
    align-items: flex-start;
    &-title {
      padding-top: 10rpx;
      color: #000000;
      font-size: 26rpx;
      font-weight: 600;
      width: 120rpx;
    }
    &-body {
      flex: 1;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      .order-status-title {
        width: 100%;
        padding: 0 36rpx 12rpx 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
    }
    &-tags {
      width: 33.33%;
    }
    &-tag {
      color: #666666;
      background-color: #f5f5f5;
      font-size: 24rpx;
      text-align: center;
      padding: 12rpx 0;
      width: 90%;
      margin-bottom: 10rpx;
      border-radius: 30rpx;
      display: inline-block;
      &:last-child {
        margin-right: 0;
      }
      &.active {
        background-color: $u-type-primary-light;
        color: $u-primary;
      }
    }
    .timer {
      flex: 1;
    }
  }
  .show_all {
    font-size: 24rpx;
    color: $u-primary;
    text-decoration: underline;
  }
}
</style>
