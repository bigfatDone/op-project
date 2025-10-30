<template>
  <view class="tecentQuestionnaireBox">
    <view class="tecentQuestionnaireFixedBox">
      <view class="tips">即将打开“腾讯问卷”小程序</view>
      <view class="btnBox">
        <view class="closeBth">取消</view>
        <view class="confirmBtn" @click="toTecentQuestionnaire()">允许</view>
      </view>
    </view>
  </view>
</template>
<script>
import env from '@/utils/env'
import { mapGetters } from 'vuex'

export default {
  computed: {
    ...mapGetters(['userInfo'])
  },
  data() {
    return {
      mpType: '',
      openMiniProgramOptions: {}
    }
  },
  methods: {
    toTecentQuestionnaire() {
      if (this.mpType === 'half') {
        uni.openEmbeddedMiniProgram(this.openMiniProgramOptions)
      } else {
        uni.navigateToMiniProgram(this.openMiniProgramOptions)
      }
    }
  },
  onLoad(query) {
    const { _mpAppid, _sid, _hash, _mpType, _subAppCode } = query
    if (!_sid || !_hash) {
      this.$Toast('暂未配置需求收集问卷')
      return
    }
    this.mpType = _mpType
    const _mpPage = `pages/survey/index?sid=${_sid}&hash=${_hash}&navigateBackMiniProgram=true?mtdsUserId=${this.userInfo.id}&opSourceCode=${_subAppCode}`
    this.openMiniProgramOptions = {
      appId: _mpAppid,
      path: _mpPage,
      envVersion: env.envVersion,
      extraData: {},
      success: () => {},
      fail: (error) => {
        console.error(`${_mpType} error`, error)
        this.$Toast('小程序打开失败')
      }
    }
    this.toTecentQuestionnaire()
  }
}
</script>
<style lang="scss" scoped>
.tecentQuestionnaireBox {
  background-color: rgba(0, 0, 0, 0.7);
  width: 100vw;
  height: 100vh;
  .tecentQuestionnaireFixedBox {
    position: fixed;
    top: 45%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 80vw;
    background-color: #fff;
    border-radius: 16px;
    font-weight: bold;
    .tips {
      text-align: center;
      padding: 35px 0 46px 0;
      line-height: 20px;
      border-bottom: 1px solid #e5e7eb;
    }
    .btnBox {
      display: flex;
      .closeBth,
      .confirmBtn {
        flex: 1;
        text-align: center;
        line-height: 48px;
      }
      .confirmBtn {
        color: #576b95;
      }
    }
  }
}
</style>
