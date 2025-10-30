<template>
  <view class="appointment">
    <view class="appointment-image">
      <u-image :src="iconImage" width="192rpx" height="209rpx"></u-image>
    </view>
    <view class="appointment-cell-group">
      <view class="appointment-cell">
        <view class="appointment-cell-title" :class="{ 'op-required': showRequired }">预约进店日期</view>
        <view class="appointment-cell-content" @click="showPicker('Date')">
          <text text="text" :style="{ color: params.date && isSelectDate ? '#333' : '#999' }">
            {{ params.date && isSelectDate ? $u.timeFormat(params.date, 'yyyy-mm-dd') : '请选择' }}
          </text>
          <u-icon name="arrow-right" size="16" color="#999"></u-icon>
        </view>
      </view>
      <view class="appointment-cell">
        <view class="appointment-cell-title" :class="{ 'op-required': showRequired }">预约进店时间</view>
        <view class="appointment-cell-content" @click="showPicker('Time')">
          <text text="text" :style="{ color: params.time ? '#333' : '#999' }">{{ params.time || '请选择' }}</text>
          <u-icon name="arrow-right" size="16" color="#999"></u-icon>
        </view>
      </view>
    </view>
    <u-checkbox-group @change="checkboxChange" v-model="params.checked">
      <view class="appointment-checkbox">
        <u-checkbox name="confirm" activeColor="#4378ff" shape="circle" label="待定，暂未与客户确认看方案时间"></u-checkbox>
      </view>
    </u-checkbox-group>
    <u-datetime-picker
      :show="showPickerDate"
      v-model="params.date"
      :minDate="minDate"
      :immediateChange="true"
      @confirm="pickerConfirmDate"
      @cancel="showPickerDate = false"
      mode="date"
    ></u-datetime-picker>
    <u-datetime-picker
      :show="showPickerTime"
      v-model="params.time"
      :immediateChange="true"
      @confirm="pickerConfirmTime"
      @cancel="showPickerTime = false"
      mode="time"
    ></u-datetime-picker>
    <fixedFooter type="appointment" @handle="footHandle"></fixedFooter>
  </view>
</template>

<script>
import env from '@/utils/env'
const iconImage = `${env.ossUrl}/MTDS/sale-tool-frontend/images/customer/measure_appointment.png`
import fixedFooter from '../fixed-footer'
export default {
  components: { fixedFooter },
  data() {
    return {
      iconImage,
      showPickerDate: false,
      showPickerTime: false,
      isSelectDate: false,
      isSelectTime: false,
      minDate: new Date().getTime(),
      params: {
        timeReservation: '',
        date: new Date().getTime(),
        time: null,
        checked: []
      }
    }
  },
  computed: {
    showRequired() {
      return !this.params.checked.length
    }
  },
  methods: {
    biClick() {
      this.$emit('biClick', 'measure_arrive')
    },
    initData(data = null) {
      if (data?.measure_arrive?.content) {
        this.params = data.measure_arrive.content
        this.isSelectDate = true
      }
    },
    showPicker(type) {
      this.biClick()
      this['showPicker' + type] = true
    },
    pickerConfirmDate() {
      this.biClick()
      this.isSelectDate = true
      this.showPickerDate = false
    },
    pickerConfirmTime() {
      this.biClick()
      this.showPickerTime = false
    },
    checkboxChange() {
      this.biClick()
    },
    footHandle(type, check = true) {
      this.biClick()
      if (check && type === 'submit') {
        if (!this.params.checked.length) {
          if (!this.isSelectDate) {
            this.$Toast('请选择预约进店日期')
            return
          }
          if (!this.params.time) {
            this.$Toast('请选择预约进店时间')
            return
          }
        }
        const date = this.$u.timeFormat(this.params.date, 'yyyy-mm-dd')
        this.params.timeReservation = new Date(`${date} ${this.params.time}`).getTime()
      }
      this.$emit('handle', 'measure_arrive', type, this.params)
    }
  }
}
</script>

<style lang="scss" scoped>
.appointment {
  .appointment-image {
    display: flex;
    align-items: center;
    justify-content: center;
    padding-top: 180rpx;
  }
  .appointment-cell-group {
    padding: 24rpx;
    .appointment-cell {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 30rpx 0;
      border-bottom: 1rpx solid #d8d8d8;
      .appointment-cell-title {
        font-size: 32rpx;
        font-weight: 500;
        color: #333;
      }
      .appointment-cell-content {
        display: flex;
        align-items: center;
        .text {
          font-size: 32rpx;
          font-weight: 400;
          color: #999;
        }
      }
    }
  }
  .appointment-checkbox {
    margin: 0 auto;
    color: #666;
    font-size: 28rpx;
    font-weight: 400;
    margin-top: 90rpx;
  }
}
</style>
