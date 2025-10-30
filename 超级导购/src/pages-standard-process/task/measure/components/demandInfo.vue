<template>
  <sl-collapse title="需求信息" toggler>
    <template #content>
      <u-form :model="params" :labelStyle="{ fontSize: '26rpx' }">
        <view style="padding: 0 24rpx">
          <u-form-item :label="standardTaskCode === 't_shangmenfuchi' ? '复尺时间' : '预约量尺时间'" label-width="300rpx" borderBottom>
            <view class="op-flex op-flex-end">
              <view class="op-p-r-10">
                {{ params.measureDtReservation ? $u.timeFormat(params.measureDtReservation, 'yyyy-mm-dd hh:MM') : '请选择' }}
              </view>
              <view v-if="!disabled" class="op-color-main" @click="timePickerShow1 = true">选择</view>
            </view>
            <u-datetime-picker
              :show="timePickerShow1"
              v-model="params.measureDtReservation"
              @cancel="timePickerShow1 = false"
              @confirm="timePickerShow1 = false"
              :minDate="startTime"
              :maxDate="endTime"
              mode="datetime"
            ></u-datetime-picker>
          </u-form-item>
          <u-form-item label="预约进店时间" label-width="300rpx" borderBottom>
            <view class="op-flex op-flex-end">
              <view class="op-p-r-10">
                {{ params.timeReservation ? $u.timeFormat(params.timeReservation, 'yyyy-mm-dd hh:MM') : '请选择' }}
              </view>
              <view v-if="!disabled" class="op-color-main" @click="showTimePickerShow2">选择</view>
            </view>
            <u-datetime-picker
              ref="timePicker2"
              :show="timePickerShow2"
              v-model="params.timeReservation"
              @cancel="timePickerShow2 = false"
              @confirm="timePickerShow2 = false"
              :minDate="startTime"
              :maxDate="endTime"
              mode="datetime"
            ></u-datetime-picker>
          </u-form-item>
          <u-form-item v-if="standardTaskCode !== 't_shangmenfuchi'" label="关联案例" label-width="300rpx" borderBottom>
            <view class="op-flex op-flex-end">
              <view class="op-p-r-10">
                {{ orderMeasureRelationsLabel }}
              </view>
              <view v-if="disabled && relationsCount" class="op-color-main" @click="onGotoSelectCase(true)">查看</view>
              <view v-else-if="!disabled" class="op-color-main" @click="onGotoSelectCase(false)">选择</view>
            </view>
          </u-form-item>
        </view>
      </u-form>
    </template>
  </sl-collapse>
</template>

<script>
export default {
  components: {},
  props: {
    dictionary: {
      type: Object,
      default: () => {}
    },
    orderId: {
      type: String,
      default: ''
    },
    standardTaskCode: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      startTime: new Date(new Date().getFullYear() - 1, 0, 1, 0, 0, 0, 0).getTime(),
      endTime: new Date(new Date().getFullYear() + 2, 0, 0, 0, 0, 0, 0).getTime(),
      params: {
        measureDtReservation: new Date().getTime(), // 预约量尺时间
        timeReservation: null, // 预约进店时间
        orderMeasureRelations: [] // 关联案例
      },
      timePickerShow1: false,
      timePickerShow2: false
    }
  },
  computed: {
    relationsCount() {
      return this.params.orderMeasureRelations?.length
    },
    orderMeasureRelationsLabel() {
      return this.relationsCount ? `已关联 ${this.relationsCount} 个` : this.disabled ? '无' : '请选择关联案例'
    }
  },
  mounted() {
    uni.$on('standard-process-select-case', this.selectedCase)
  },
  destroyed() {
    uni.$off('standard-process-select-case')
  },
  methods: {
    showTimePickerShow2() {
      this.timePickerShow2 = true
      if (!this.params.timeReservation) {
        this.$refs.timePicker2.updateColumnValue(new Date().getTime())
      }
    },
    initData(params) {
      Object.keys(params).forEach((key) => {
        this.params[key] = params[key]
      })
    },
    onGotoSelectCase(isView = false) {
      const selectedList = this.params.orderMeasureRelations.map(({ businessId, businessType, orderId }) => {
        return {
          id: businessId,
          type: businessType,
          orderId
        }
      })
      this.$jumpTo({
        name: 'standard-process-select-case',
        params: { select: true, selectedList: JSON.stringify(selectedList), isView: isView ? '1' : '', switchToGroupCase: true }
      })
    },
    selectedCase(caseList) {
      this.params.orderMeasureRelations = caseList.map(({ type, id }) => {
        return {
          businessId: id,
          businessType: type,
          orderId: this.orderId
        }
      })
    }
  }
}
</script>
