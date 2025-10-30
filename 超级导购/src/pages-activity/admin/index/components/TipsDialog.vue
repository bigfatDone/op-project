<template>
  <u-popup :show="show" mode="center" round="30rpx" :safeAreaInsetBottom="false">
    <div class="orange-dialog op-p-lg">
      <!-- <div class="close">
        <u-icon name="close" color="#999999" size="28" @click="closeDialog"></u-icon>
      </div> -->
      <div class="title op-p-lg">温馨提示</div>
      <div class="message op-p-lg">
        {{ message }}
      </div>
      <div class="qrcode" v-if="showQrcode">
        <img class="scan-bg" :src="scanBg" />
        <img class="qrcode-img" :src="qrcodeName" />
        <div class="qrcode-message">{{ qrcode === 'groupQrcode.png' ? '截图扫码进群咨询' : '截图扫码查看操作指引' }}</div>
      </div>
      <div class="footer-btn">
        <CustomButton
          width="544rpx"
          height="98rpx"
          margin="12rpx 0"
          font-size="34rpx"
          border="1px solid #F58E18"
          background="#FFFFFF"
          text-color="#F58E18"
          radius="49rpx"
          @onClick="goActivityList"
        >
          查看历史活动
        </CustomButton>
      </div>
      <div class="activityName" v-if="activityName">活动名称：{{ activityName }}</div>
      <!-- <div class="activityName">
        活动ID：{{ activityId }}
        <span class="copy" @click="copy">复制</span>
      </div> -->
    </div>
  </u-popup>
</template>

<script>
import { mapGetters } from 'vuex'
import CustomButton from '@/pages-activity/components/CustomButton.vue'
import { handlePath } from '@/utils/tools'
import { toBrandIndex } from '@/pages-activity/static'
export default {
  name: 'TipsDialog',
  components: {
    CustomButton
  },
  props: {
    activityId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      activityInfoSimple: null,
      scanBg: handlePath('oppeinAI/32lovehome/promotionTools/brand/scan-bg.png')
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityErrorDialogMessage']),
    show() {
      return !!this.activityErrorDialogMessage
    },
    message() {
      return this.activityErrorDialogMessage || ''
    },
    qrcode() {
      if (this.message.includes('品牌品类信息不在活动范围内')) {
        return 'qrcode.png'
      } else if (this.message.includes('已失效')) {
        return 'accountRestart.png'
      } else {
        return ''
        // return 'qrcode.png'
      }
    },
    showQrcode() {
      return !!this.qrcode
    },
    qrcodeName() {
      return handlePath(`oppeinAI/32lovehome/promotionTools/brand/${this.qrcode || 'qrcode.png'}`)
    },
    activityName() {
      return this.activityInfoSimple?.name || ''
    }
  },
  watch: {
    message(e) {
      if (e) {
        this.getSimpleActivityInfo()
      }
    }
  },
  methods: {
    // 获取活动简单信息，在activityInfo为空时调用
    async getSimpleActivityInfo() {
      const { status, data, message } = await this.$http('activity/getSimpleActivityInfo', {
        activityId: this.activityId
      })
      if (status) {
        this.activityInfoSimple = data
      } else {
        message && this.$Toast(message)
      }
    },
    goActivityList() {
      toBrandIndex('redirectTo')
      // this.$jumpTo({ name: 'activity-list', type: 'redirectTo' })
    }
  }
}
</script>

<style scoped lang="scss">
.block {
  height: 171rpx;
}
.orange-dialog {
  width: 640rpx;
  // background: #ffffff;
  padding-bottom: 40rpx;
  .close {
    padding-top: 30rpx;
    padding-right: 29rpx;
    text-align: right;
  }
  .title {
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    text-align: center;
  }
  .message {
    font-size: 30rpx;
    color: #333333;
    word-break: break-all;
  }
  .footer-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .qrcode {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-bottom: 44rpx;
    position: relative;
    padding-top: 247rpx;
    .scan-bg {
      position: absolute;
      width: 260rpx;
      height: 223rpx;
      top: 0;
      z-index: 1;
    }
    .qrcode-img {
      width: 240rpx;
      height: 203rpx;
      position: absolute;
      top: 7rpx;
      z-index: 2;
    }
    .qrcode-message {
      color: #999999;
      font-size: 30rpx;
    }
  }
}
.activityName {
  font-size: 24rpx;
  text-align: center;
}
.copy {
  color: red;
  border: 1px solid red;
  margin-left: 10rpx;
  padding: 0 6rpx;
  border-radius: 6rpx;
}
</style>
