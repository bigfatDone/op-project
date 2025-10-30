<template>
  <u-popup
    :show="showScreen"
    :closeOnClickOverlay="true"
    :safeAreaInsetBottom="false"
    @close="closeScreen"
    mode="right"
    bgColor="transparent"
  >
    <view class="screen-all" :style="screenStyle">
      <u-collapse ref="collapse" :border="false" :value="['1', '2', '3', '4', '4.1', '5', '6', '7']">
        <u-collapse-item :border="false" title="登记状态" name="1">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in formatDict(subsidyOrderDictMap.ROOT_MTDS_subsidy_order_status)"
              :key="index"
              class="option"
              :class="{ active: item.value === subsidyOrderStatus }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('subsidyOrderStatus', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <!-- 武汉国补活动，2025湖北家电国补活动，2025湖北家装国补活动，第三轮家装焕新专项活动，2025湖北智能家居国补活动 -->
        <u-collapse-item :border="false" title="核验状态" name="7" v-if="['105', '106', '112', '108'].includes(activityId)">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in formatDict(subsidyOrderDictMap.ROOT_MTDS_subsidy_check_status)"
              :key="index"
              class="option"
              :class="{ active: item.value === subsidyCheckStatus }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('subsidyCheckStatus', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <!-- 武汉、无锡、湖北家电活动、25年广州活动、第5轮家装活动、25年武汉活动 -->
        <u-collapse-item :border="false" title="送装状态" name="2" v-if="['101', '102', '104', '107', '108', '109'].includes(activityId)">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in formatDict(subsidyOrderDictMap.ROOT_MTDS_subsidy_delivery_order_status)"
              :key="index"
              class="option"
              :class="{ active: item.value === deliveryOrderStatus }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('deliveryOrderStatus', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <!-- 广州国补活动，2025广州国补活动，2025广州国补活动（POS），2025年第5轮家装国补活动，第二轮家装国补活动 -->
        <u-collapse-item :border="false" title="安装验收状态" name="3" v-if="['100', '107', '109', '110', '111'].includes(activityId)">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in formatDict(subsidyOrderDictMap.ROOT_MTDS_subsidy_receive_order_status)"
              :key="index"
              class="option"
              :class="{ active: item.value === receiveOrderStatus }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('receiveOrderStatus', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="是否核验资料齐全" name="4">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in auditFileStatusList"
              :key="index"
              class="option"
              :class="{ active: item.value === auditFileStatus }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('auditFileStatus', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="集团审核状态" name="4.1" v-if="['106', '108'].includes(activityId)">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in groupAuditStatusList"
              :key="index"
              class="option"
              :class="{ active: item.value === groupAuditStatus }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('groupAuditStatus', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="支付日期" name="5">
          <view class="screen-options op-flex">
            <view class="option1 op-flex-1 op-flex-xy-center op-m-r-20" @click="chooseDate('payBeginTime')">
              {{ dateParams.payBeginTime ? formatDate(dateParams.payBeginTime, 'yyyy-MM-dd') : '请开始选择时间' }}
              <view v-if="dateParams.payBeginTime" class="op-m-l-20" @click.stop="clearDate('payBeginTime')">
                <u-icon name="close-circle" color="#333" :size="14"></u-icon>
              </view>
            </view>
            <view class="option1 op-flex-1 op-flex-xy-center" @click="chooseDate('payEndTime')">
              {{ dateParams.payEndTime ? formatDate(dateParams.payEndTime, 'yyyy-MM-dd') : '请结束选择时间' }}
              <view v-if="dateParams.payEndTime" class="op-m-l-20" @click.stop="clearDate('payEndTime')">
                <u-icon name="close-circle" color="#333" :size="14"></u-icon>
              </view>
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="有效状态" name="6">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in formatDict(subsidyOrderDictMap.ROOT_MTDS_subsidy_effective_order_status, { isNumber: true })"
              :key="index"
              class="option"
              :class="{ active: item.value === isInvalid }"
              :style="{ fontSize: calculateFontSize(item.label) }"
              @click="checkedOptions('isInvalid', item.value)"
            >
              {{ item.label }}
            </view>
          </view>
        </u-collapse-item>
      </u-collapse>
    </view>

    <u-datetime-picker
      v-if="datePickerShow"
      ref="datetimePicker"
      v-model="currentDate"
      mode="date"
      :show="datePickerShow"
      :closeOnClickOverlay="true"
      @close="datePickerShow = false"
      @cancel="datePickerShow = false"
      @confirm="dateConfirm"
    ></u-datetime-picker>

    <view class="screen-handle">
      <view class="button reset-button" @click="closeScreen">取消</view>
      <view class="button confirm-button" @click="confirm">确定</view>
    </view>
  </u-popup>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { objectToStyle, formatDate } from '@/utils/tools'
import { formatDict } from '@/pages-business/static/stateSubsidy'

export default {
  data() {
    return {
      subsidyOrderDictMap: {},
      formatDict,
      showScreen: false,
      showDatetimePicker: false,
      datePickerShow: false,
      activityId: '',
      // 登记状态
      subsidyOrderStatus: '',
      // 送装状态
      deliveryOrderStatus: '',
      // 验收单状态
      receiveOrderStatus: '',
      // 是否核验资料齐全
      auditFileStatus: '',
      // 集团审核状态
      groupAuditStatus: '',
      // 核验状态
      subsidyCheckStatus: '',
      // 有效状态 默认选中有效
      isInvalid: 0,
      auditFileStatusList: [
        {
          label: '全部',
          value: ''
        },
        {
          label: '核验资料未齐',
          value: 'incomplete'
        },
        {
          label: '核验资料齐全',
          value: 'complete'
        }
      ],
      groupAuditStatusList: [
        {
          label: '全部',
          value: ''
        },
        {
          label: '待商场提交资料',
          value: 'waiting_submit'
        },
        {
          label: '待集团初审',
          value: 'waiting_audit'
        },
        {
          label: '初审通过',
          value: 'audit_pass'
        },
        {
          label: '初审不通过',
          value: 'audit_fail'
        }
      ],
      dateType: '',
      currentDate: new Date().getTime(),
      dateParams: {
        // 支付时间-开始
        payBeginTime: '',
        // 支付时间-结束
        payEndTime: ''
      }
    }
  },
  computed: {
    ...mapGetters(['getDictNameByValue']),
    screenStyle() {
      return objectToStyle({
        height: `calc(100vh - 120rpx)`,
        overflow: 'hidden',
        overflowY: 'auto',
        padding: '24rpx 36rpx 0 36rpx',
        boxSizing: 'border-box'
      })
    }
  },
  async mounted() {
    // 批量获取字典
    this.subsidyOrderDictMap = await this.selectDictMapByCon({
      /**
       * ROOT_MTDS_subsidy_order_status: MTDS字典-国补-登记状态
       * ROOT_MTDS_econtract_sign_status: MTDS字典-电子合同-签约进度
       * ROOT_MTDS_subsidy_receive_order_status: MTDS字典-国补-安装验收状态
       * ROOT_MTDS_subsidy_check_status: MTDS字典-国补-核验状态
       * ROOT_MTDS_subsidy_effective_order_status: MTDS字典-国补-有效状态
       */
      dictTypeList: [
        'ROOT_MTDS_subsidy_order_status',
        'ROOT_MTDS_econtract_sign_status',
        'ROOT_MTDS_subsidy_receive_order_status',
        'ROOT_MTDS_subsidy_check_status',
        'ROOT_MTDS_subsidy_delivery_order_status',
        'ROOT_MTDS_subsidy_effective_order_status'
      ]
    })
    // 过滤字典数据核验状态中的‘核验资料未齐’状态，不需要该状态
    if (this.subsidyOrderDictMap?.ROOT_MTDS_subsidy_check_status) {
      this.subsidyOrderDictMap.ROOT_MTDS_subsidy_check_status =
        this.subsidyOrderDictMap.ROOT_MTDS_subsidy_check_status?.filter((item) => item.value !== 'check_incomplete') || []
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate: formatDate,
    show({
      activityId,
      subsidyOrderStatus,
      deliveryOrderStatus,
      receiveOrderStatus,
      auditFileStatus,
      isInvalid,
      payBeginTime,
      payEndTime,
      subsidyCheckStatus
    }) {
      this.activityId = activityId
      this.subsidyOrderStatus = subsidyOrderStatus
      this.deliveryOrderStatus = deliveryOrderStatus
      this.receiveOrderStatus = receiveOrderStatus
      this.auditFileStatus = auditFileStatus
      this.isInvalid = isInvalid
      this.subsidyCheckStatus = subsidyCheckStatus
      this.dateParams = {
        payBeginTime: payBeginTime || '',
        payEndTime: payEndTime || ''
      }
      this.showScreen = true
    },
    closeScreen() {
      this.showScreen = false
      this.$emit('close')
    },
    checkedOptions(key = null, value = null) {
      this[key] = value
    },
    clearDate(type) {
      this.dateParams[type] = ''
    },
    chooseDate(type) {
      this.dateType = type
      this.currentDate = this.dateParams[type] || new Date().getTime()
      this.datePickerShow = true
    },
    dateConfirm(e) {
      if (this.dateType === 'payEndTime') {
        const time = new Date(e.value)
        time.setHours(23, 59, 59)
        this.dateParams[this.dateType] = time.getTime()
      } else {
        this.dateParams[this.dateType] = e.value
      }
      this.datePickerShow = false
    },
    confirm() {
      this.showScreen = false
      this.$emit('confirm', {
        subsidyOrderStatus: this.subsidyOrderStatus,
        deliveryOrderStatus: this.deliveryOrderStatus,
        receiveOrderStatus: this.receiveOrderStatus,
        auditFileStatus: this.auditFileStatus,
        isInvalid: this.isInvalid,
        payBeginTime: this.dateParams.payBeginTime,
        payEndTime: this.dateParams.payEndTime,
        subsidyCheckStatus: this.subsidyCheckStatus,
        groupAuditStatus: this.groupAuditStatus
      })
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
      /* 冯老板：宽度超出部分先做隐藏 */
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow: hidden;
    }
    .active {
      background: #e9f1fc;
      color: #4378ff;
    }
    .option1 {
      padding: 0 10rpx;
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
