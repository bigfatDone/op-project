<template>
  <u-popup
    :show="showScreen"
    :closeOnClickOverlay="true"
    :safeAreaInsetBottom="false"
    @close="closeScreen"
    mode="bottom"
    bgColor="transparent"
  >
    <view class="screen-all" :style="screenStyle">
      <u-collapse ref="collapse" :border="false" :value="['1', '2']">
        <u-collapse-item :border="false" title="报备时间" name="1">
          <view class="screen-options op-flex">
            <view class="option op-flex-1 op-flex-xy-center op-m-r-20" @click="chooseDate('createStartDt')">
              {{ dateParams.createStartDt ? formatDate(dateParams.createStartDt, 'yyyy-MM-dd') : '请选择开始时间' }}
              <view v-if="dateParams.createStartDt" class="op-m-l-20" @click.stop="clearDate('createStartDt')">
                <u-icon name="close-circle" color="#333" :size="14"></u-icon>
              </view>
            </view>
            <view class="option op-flex-1 op-flex-xy-center" @click="chooseDate('createEndDt')">
              {{ dateParams.createEndDt ? formatDate(dateParams.createEndDt, 'yyyy-MM-dd') : '请选择结束时间' }}
              <view v-if="dateParams.createEndDt" class="op-m-l-20" @click.stop="clearDate('createEndDt')">
                <u-icon name="close-circle" color="#333" :size="14"></u-icon>
              </view>
            </view>
          </view>
          <view class="op-m-t-40">
            <u-cell :isLink="true" title="合作企业" @click="showCompanyColumns = true" :value="companyName"></u-cell>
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
    <u-picker
      :columns="[companyColumns]"
      :show="showCompanyColumns"
      keyName="label"
      @cancel="showCompanyColumns = false"
      @confirm="confirmCompanyHandler"
    />
    <view class="screen-handle">
      <view class="button reset-button" @click="closeScreen">取消</view>
      <view class="button confirm-button" @click="confirm">确定</view>
    </view>
  </u-popup>
</template>
<script>
import { objectToStyle, formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'

export default {
  data() {
    return {
      showScreen: false,
      datePickerShow: false,

      dateType: '',
      currentDate: new Date().getTime(),
      dateParams: {
        // 支付时间-开始
        createStartDt: '',
        // 支付时间-结束
        createEndDt: ''
      },
      showCompanyColumns: false,
      companyColumns: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    screenStyle() {
      return objectToStyle({
        height: '400rpx;',
        overflow: 'hidden',
        overflowY: 'auto',
        padding: '24rpx 36rpx 0 36rpx',
        boxSizing: 'border-box'
      })
    },
    companyName() {
      const info = this.companyColumns.find((item) => item.value == this.dateParams.companyId)
      return info ? info.label : '全部'
    }
  },
  async mounted() {
    this.getCompanyListApi()
  },
  methods: {
    formatDate: formatDate,
    show({ createStartDt, createEndDt, companyId }) {
      this.dateParams = {
        createStartDt: createStartDt || '',
        createEndDt: createEndDt || '',
        companyId: companyId || ''
      }
      this.showScreen = true
    },
    closeScreen() {
      this.showScreen = false
      this.$emit('close')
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
      const time = new Date(e.value)
      if (this.dateType === 'createEndDt') {
        time.setHours(23, 59, 59)
        this.dateParams[this.dateType] = time.getTime()
      } else {
        time.setHours(0, 0, 0)
        this.dateParams[this.dateType] = e.value
      }

      const { createStartDt, createEndDt } = this.dateParams
      // 只有当两个时间都存在时才进行验证
      if (createStartDt && createEndDt) {
        if (createStartDt > createEndDt) {
          this.$Toast('开始时间不能大于结束时间')
          // 清空当前选择的时间
          this.dateParams[this.dateType] = ''
        }
      }
      this.datePickerShow = false
    },
    confirm() {
      this.showScreen = false
      this.$emit('confirm', {
        createStartDt: this.dateParams.createStartDt,
        createEndDt: this.dateParams.createEndDt,
        companyId: this.dateParams.companyId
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
    },
    async getCompanyListApi() {
      const { status, data } = await this.$http('broker/getCompanyList', {
        orgId: this.userInfo?.orgId
      })
      if (status) {
        this.companyColumns = data.map((item) => ({
          value: item.companyId,
          label: item.companyName
        }))
        this.companyColumns.unshift({
          value: '',
          label: '全部'
        })
      }
    },
    confirmCompanyHandler(e) {
      const info = e.value[0] || {}
      this.$set(this.dateParams, 'companyId', info.value)
      this.showCompanyColumns = false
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
    .active {
      background: #e9f1fc;
      color: #4378ff;
    }
    .option {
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
