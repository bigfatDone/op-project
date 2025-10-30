<template>
  <u-popup :show="showPopup" mode="center" @close="close" :round="10">
    <view class="pages-todo-task__delay-handle">
      <view class="content">
        <view class="content-title">延期办理</view>
        <view>
          <view class="popup-title">品牌品类</view>
          <view class="op-flex op-flex-between op-m-t-10">
            <u-tag size="mini" :text="brandAndCategoryName" />
          </view>
        </view>
        <view class="op-m-t-lg">
          <view class="popup-title">延期原因</view>
          <view class="op-m-t-10 op-flex op-flex-between">
            <u-tag
              v-for="(item, index) in delayReasonList"
              size="mini"
              :key="index"
              :text="item.name"
              :plain="params.reason !== item.name"
              @click="selectReason(item)"
            />
          </view>
        </view>
        <view class="op-m-t-lg">
          <view class="popup-title">延期日期</view>
          <view class="op-flex op-flex-y-center op-flex-between op-m-t-10">
            <view class="time-btn">{{ formatDate(taskDetail.planStartDt, 'yyyy/MM/dd') }}</view>
            <view class="op-text-center op-font-30">-</view>
            <view @click="delayTimePicker = true" class="time-btn">
              {{ params.planStartDtE ? formatDate(params.planStartDtE, 'yyyy/MM/dd') : '选择结束时间' }}
            </view>
          </view>
        </view>
      </view>

      <view class="op-m-x-lg op-m-b-lg op-p-t-50">
        <u-button size="small" type="primary" @tap="submitDelay">确认延期</u-button>
      </view>
    </view>

    <!-- 延期日期 -->
    <u-datetime-picker
      mode="date"
      v-model="params.planStartDtE"
      :show="delayTimePicker"
      :minDate="planStartDtEStart"
      :maxDate="planStartDtEEnd"
      @cancel="delayTimePicker = false"
      @confirm="delayTimePicker = false"
    ></u-datetime-picker>
  </u-popup>
</template>

<script>
// 延期办理任务
import { mapGetters } from 'vuex'
import { formatDate } from '@/utils/tools'

export default {
  data() {
    return {
      showPopup: false,
      // 任务详情
      taskDetail: '',
      // 延期原因
      delayReasonList: [{ name: '客户改约' }, { name: '需外部协助' }, { name: '自身原因' }, { name: '其他' }],
      params: {
        planStartDtE: '',
        taskIds: [],
        reason: ''
      },
      // 是否打开时间picker
      delayTimePicker: false,
      brandAndCategoryName: '',
      rules: {
        planStartDtE: '请选择延期时间！',
        reason: '请选择延期原因！',
        taskIds: '任务详情异常！'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    planStartDtEStart: () => {
      const date = new Date().getTime() + 1 * 24 * 60 * 60 * 1000
      return date
    },
    planStartDtEEnd: () => {
      const date = new Date()
      date.setMonth(date.getMonth() + 1)
      return date.getTime()
    }
  },
  methods: {
    formatDate,
    close() {
      this.showPopup = false
    },
    show(taskDetail) {
      this.showPopup = true
      if (!taskDetail) {
        this.$Toast('任务数据异常')
        this.close()
        return
      }
      const { id, brandName, categoryName } = taskDetail
      this.showPopup = true
      this.taskDetail = taskDetail
      this.params.taskIds.push(id)
      this.brandAndCategoryName = brandName + categoryName
    },
    // 选择延期原因
    selectReason({ name }) {
      this.params.reason = name
    },
    // 获取校验结果
    getKeyWithValueIsExit(params) {
      return Object.keys(params).find((key) => {
        return !params[key]
      })
    },
    // 提交延时办理
    async submitDelay() {
      const hasError = this.getKeyWithValueIsExit(this.params)
      if (hasError) {
        this.$Toast(this.rules[hasError] || '延期办理错误')
        return
      }
      try {
        const { status, message } = await this.$http('todoTask/instanceTaskDelay', this.params)
        if (!status) {
          this.$Toast(message || '延期办理失败')
          return
        }
        this.$Toast('延期办理成功')
        this.$emit('confirm')
        this.close()
      } catch (error) {
        console.error('提交延期办理', error)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.pages-todo-task__delay-handle {
  .content {
    width: calc(100vw - 48rpx);
    padding: 24rpx;
    box-sizing: border-box;
  }
  .content-title {
    font-size: 30rpx;
    font-weight: 500;
    color: #333;
    text-align: center;
    padding: 24rpx;
  }
  .popup-title {
    line-height: 40rpx;
    font-size: 28rpx;
    font-weight: 400;
    color: #333;
  }
  .time-btn {
    border: solid 1rpx #4378ff;
    border-radius: 10rpx;
    padding: 8rpx 24rpx;
    text-align: center;
    color: #4378ff;
    font-size: 22rpx;
  }
}
</style>
