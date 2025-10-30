<template>
  <div class="wrap">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <div class="title">
      C端首页数据指标虚拟值设置：
      <div class="remark">例：C端显示的浏览数为：浏览虚拟基数+真实浏览数</div>
    </div>
    <div class="form-content">
      <MyField
        v-model="formData.browseNumber"
        label="浏览虚拟基数"
        label-width="250"
        placeholder="请输入大于等于0的整数"
        @input="inputData($event, 'browseNumber')"
      ></MyField>
      <MyField
        v-model="formData.signupNumber"
        label="报名虚拟基数"
        label-width="250"
        placeholder="请输入大于等于0的整数"
        @input="inputData($event, 'signupNumber')"
      ></MyField>
      <MyField
        v-model="formData.shareNumber"
        label="分享虚拟基数"
        label-width="250"
        placeholder="请输入大于等于0的整数"
        @input="inputData($event, 'shareNumber')"
      ></MyField>
    </div>

    <template v-if="hasLive">
      <div class="title">直播间虚拟值设置：</div>
      <div class="form-content">
        <MyField
          v-model="formData.liveAppointmentVirtualNum"
          label="预约直播虚拟基数"
          label-width="250"
          placeholder="请输入大于等于0的整数"
          @input="inputData($event, 'liveAppointmentVirtualNum')"
        ></MyField>
        <MyField
          v-model="formData.orderVirtualNum"
          label="订单虚拟基数"
          label-width="250"
          placeholder="请输入大于等于0的整数"
          @input="inputData($event, 'orderVirtualNum')"
        ></MyField>
        <MyField
          v-model="formData.onlineVirtualNum"
          label="在线人数虚拟基数"
          label-width="250"
          placeholder="请输入大于等于0的整数"
          @input="inputData($event, 'onlineVirtualNum')"
        ></MyField>
      </div>
    </template>
    <div class="bottom-box">
      <div class="btn" @click="handleClick">保存</div>
    </div>
    <Debug></Debug>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import MyField from '@/pages-activity/components/MyField.vue'
export default {
  components: { MyField },
  data() {
    return {
      formData: {
        browseNumber: null,
        signupNumber: null,
        shareNumber: null,
        orderVirtualNum: null,
        onlineVirtualNum: null,
        liveAppointmentVirtualNum: null
        // likeVirtualNum: 0,
      }
    }
  },
  computed: {
    ...mapGetters(['liveShowConfig', 'userInfo', 'activityUser', 'activityInfo']),
    hasLive() {
      return !!this.liveShowConfig
    }
  },
  methods: {
    inputData(value, key) {
      value = value.replace(/[^\d]/g, '')
      this.$nextTick(() => {
        this.formData[key] = value
      })
    },
    async getData() {
      const { status, data, message } = await this.$http('activity/getActivityVirtualData', {
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      for (const key in this.formData) {
        this.formData[key] = data[key]
      }
      this.formData.id = data.id
      console.log(this.formData)
    },
    async handleClick() {
      const { status, message } = await this.$http('activity/addOrUpdateVirtualData', {
        id: this.formData.id || null,
        activityId: this.activityInfo.id,
        ...this.formData
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast('保存成功！')
    }
  },
  onLoad() {
    this.getData()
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
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 24rpx 48rpx;
    background: #fff;
    box-shadow: 0rpx -11rpx 4rpx 0rpx rgba(237, 237, 237, 0.5);
    .btn {
      width: 650rpx;
      height: 99rpx;
      line-height: 99rpx;
      background: #f58e18;
      border-radius: 8px;
      font-size: 36rpx;
      color: #ffffff;
      text-align: center;
    }
  }
}
</style>
