<template>
  <div class="wrap">
    <div class="form-content">
      <MyField v-model="canUsedMoney" label="可发放红包总额" label-width="250" type="digit" :disabled="true"></MyField>
      <MyField
        v-model="releaseType"
        label="发放方式"
        label-width="250"
        right-icon="arrow-down-fill"
        :disabled="true"
        @click="showPicker('releaseType')"
      ></MyField>
      <u-picker
        :show="showReleaseTypePicker"
        :columns="[releaseTypeList]"
        @confirm="chooseReleaseType"
        :closeOnClickOverlay="true"
        @close="showReleaseTypePicker = false"
        @cancel="showReleaseTypePicker = false"
      ></u-picker>

      <MyField
        v-if="releaseType === '定时发放'"
        v-model="formData.scheduleTime"
        label="发放时间"
        label-width="250"
        right-icon="arrow-down-fill"
        :disabled="true"
        placeholder="请选择发放时间"
        @click="showPicker('time')"
      ></MyField>
      <u-datetime-picker
        ref="datetimePicker"
        mode="datetime"
        :value="formData.scheduleTime"
        :show="showTimePicker"
        @confirm="chooseTime"
        :closeOnClickOverlay="true"
        @close="showTimePicker = false"
        @cancel="showTimePicker = false"
        :formatter="datetimePickerFormatter"
      ></u-datetime-picker>

      <MyField
        v-model="formData.money"
        label="红包总额"
        label-width="250"
        type="digit"
        placeholder="请输入红包总额"
        @input="inputData($event, 'money', 'number')"
      ></MyField>
      <MyField
        v-model="formData.amount"
        label="红包数量"
        label-width="250"
        type="number"
        placeholder="请输入红包数量"
        @input="inputData($event, 'amount', 'int')"
      ></MyField>
    </div>

    <div class="bottom-box">
      <div class="btn" :class="{ 'btn-disabled': disabled }" @click="toPay">发放红包</div>
    </div>

    <div class="record-title">
      发放记录
      <span class="tips">未领取的金额，约10分钟后退还到充值剩余</span>
    </div>
    <div class="record-table">
      <div class="table-title op-flex">
        <div class="operate-col"></div>
        <div class="op-flex-1">红包总金额</div>
        <div class="op-flex-1">数量</div>
        <div class="op-flex-1">发放时间</div>
        <div class="op-flex-1">发放人</div>
      </div>
      <div v-for="(item, index) in recordDetail.redEnvelopesList" :key="index" class="table-line op-flex">
        <div class="operate-col">
          <div class="operate-btn" :class="{ 'operate-disabled': disabledCancel(item) }" @click="cancel(item)">
            {{ item.grantStatus === 2 ? '已撤回' : item.grantStatus === 1 ? '已发放' : '撤回' }}
          </div>
        </div>
        <div class="op-flex-1">￥{{ item.redEnvelopesTotalMoney && item.redEnvelopesTotalMoney.toFixed(2) }}</div>
        <div class="op-flex-1">{{ item.redEnvelopesTotalAmount }}</div>
        <div class="op-flex-1">
          {{ item.createDt }}
        </div>
        <div class="op-flex-1">{{ item.grantRedEnveloper }}</div>
      </div>
      <div class="op-flex">
        <div class="operate-col">总计</div>
        <div class="op-flex-1">￥{{ recordDetail.redEnvelopesTotalMoney && recordDetail.redEnvelopesTotalMoney.toFixed(2) }}</div>
        <div class="op-flex-1">{{ recordDetail.redEnvelopesTotalAmount }}</div>
        <div class="op-flex-1"></div>
        <div class="op-flex-1"></div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { getDate, datetimePickerFormatter } from '@/pages-activity/static/tools'
import { Alert, Confirm } from '@/utils/dialog'
import MyField from '@/pages-activity/components/MyField.vue'
export default {
  components: {
    MyField
  },
  data() {
    return {
      releaseTypeList: ['立即发放', '定时发放'],
      showReleaseTypePicker: false,
      releaseType: '立即发放',
      showTimePicker: false,
      canUsedMoney: '',
      formData: {
        scheduleTime: '',
        money: 0,
        amount: 0
      },
      recordDetail: {
        redEnvelopesList: [],
        redEnvelopesTotalMoney: 0,
        redEnvelopesTotalAmount: 0
      },
      disabled: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo', 'liveShowConfig']),
    hasLive() {
      return !!this.liveShowConfig
    }
  },
  created() {
    this.getCanUsedMoney()
    this.getRecord()
  },
  methods: {
    datetimePickerFormatter,
    showPicker(type) {
      if (type === 'releaseType') {
        this.showReleaseTypePicker = true
      }
      if (type === 'time') {
        this.formData.scheduleTime = uni.$u.timeFormat(new Date(), 'yyyy-mm-dd hh:MM')
        this.$nextTick(function () {
          this.$refs.datetimePicker.init()
          this.showTimePicker = true
        })
      }
    },
    chooseReleaseType(e) {
      // 立即发放清空发放时间
      if (e.indexs[0] === 0) {
        this.formData.scheduleTime = ''
      }
      this.releaseType = e.value[0]
      this.showReleaseTypePicker = false
    },
    chooseTime(e) {
      this.formData.scheduleTime = uni.$u.timeFormat(new Date(e.value), 'yyyy-mm-dd hh:MM')
      this.showTimePicker = false
    },
    inputData(value, key, type) {
      if (type === 'number') {
        value = value.replace(/[^\d^.]/g, '')
      }
      if (type === 'int') {
        value = value.replace(/[^\d]/g, '')
      }
      this.$nextTick(() => {
        this.formData[key] = value
      })
    },
    // 获取可发放红包余额
    async getCanUsedMoney() {
      const { status, data, message } = await this.$http('activity/redPacket/getCanUsedMoney', {
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.canUsedMoney = data
    },
    async getRecord() {
      const { status, data, message } = await this.$http('activity/redPacket/getGrantRedEnvelopesRecord', {
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.recordDetail = data
    },
    async toPay() {
      if (this.disabled) {
        return
      }
      if (this.releaseType === '定时发放' && !this.formData.scheduleTime) {
        this.$Toast('请选择发放时间')
        return
      }
      if (!this.formData.money) {
        this.$Toast('请输入红包总额')
        return
      }
      if (Number(this.formData.money) < 0.5 || Number(this.formData.money) > 3000) {
        this.$Toast('红包总额不低于0.5元，上限不超过3000元')
        return
      }
      if (!this.formData.amount) {
        this.$Toast('请输入红包数量')
        return
      }
      if (Number(this.formData.amount) < 1 || Number(this.formData.amount) > 500) {
        this.$Toast('红包数量不低于1个，上限不超过500个')
        return
      }
      this.grantRedEnvelopes()
    },
    // 发红包
    async grantRedEnvelopes() {
      if (!this.liveShowConfig.id) {
        this.$Toast('网络异常或未配置直播，请稍后再试')
        return
      }
      this.disabled = true
      const { status, message } = await this.$http(
        'activity/redPacket/grantRedEnvelopes',
        {
          activityId: this.activityInfo.id,
          userAccountId: this.activityUser.userActivityAccount.id,
          redEnvelopesDesc: '直播活动支付',
          redEnvelopesType: '1',
          scheduleTime: this.formData.scheduleTime ? `${this.formData.scheduleTime}:00` : this.formData.scheduleTime,
          redEnvelopesTotalMoney: this.formData.money,
          redEnvelopesTotalAmount: this.formData.amount,
          businessId: this.liveShowConfig.id
        },
        {
          loading: true
        }
      )
      this.disabled = false
      if (!status) {
        message && this.$Toast(message)
        return
      }
      Alert('发放成功！')
      this.getRecord()
    },

    disabledCancel(item) {
      // 已发放、已撤回不能操作撤回
      if ([1, 2].includes(item.grantStatus)) {
        return true
      }
      // 未发放，发放时间小于十分钟的，不能撤回
      if ([0].includes(item.grantStatus)) {
        if (getDate(item.createDt).getTime() - new Date().getTime() < 10 * 60 * 1000) {
          return true
        }
      }
      return false
    },
    // 撤回红包发放
    async cancel(item) {
      if (this.disabledCancel(item)) {
        return
      }
      Confirm({
        content: '是否确定撤回？',
        confirm: async () => {
          const { status, message } = await this.$http('activity/redPacket/cancel', {
            redEnvelopesId: item.id
          })
          if (!status) {
            message && this.$Toast(message)
            return
          }
          this.$Toast('撤回成功！')
          this.getRecord()
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.wrap {
  padding: 36rpx 24rpx;
  min-height: 100vh;
  background: #f7f7f7;
  .title {
    padding: 24rpx 0;
    font-size: 34rpx;
    color: #333333;
    .remark {
      margin-top: 16rpx;
      font-size: 28rpx;
      color: #999999;
    }
  }
  .form-content {
    padding: 0 24rpx;
    background: #ffffff;
    border-radius: 12rpx;
  }
  .bottom-box {
    margin-top: 20rpx;
    padding: 24rpx 48rpx;
    background: #fff;
    .btn {
      height: 99rpx;
      line-height: 99rpx;
      background: #f58e18;
      border-radius: 8px;
      font-size: 36rpx;
      color: #ffffff;
      text-align: center;
    }
    .btn-disabled {
      background: #ffbe92;
    }
  }
  .record-title {
    margin: 24rpx 0;
    color: #666;
    .tips {
      margin-left: 20rpx;
      font-size: 24rpx;
      color: red;
    }
  }
  .record-table {
    padding-bottom: 20rpx;
    text-align: center;
    background: #fff;
    border-radius: 12rpx;
    .table-title {
      margin-bottom: 10rpx;
      padding: 24rpx 0;
      font-size: 30rpx;
      border-bottom: 2rpx solid #eee;
    }
    .table-line {
      padding: 24rpx 0;
      font-size: 24rpx;
      color: #666;
    }
    .operate-col {
      padding-left: 10rpx;
      width: 90rpx;
      .operate-btn {
        padding: 6rpx 0;
        color: #fff;
        text-align: center;
        background: #ff7f26;
        border-radius: 4rpx;
      }
      .operate-disabled {
        background: #ccc;
      }
    }
  }
}
</style>
