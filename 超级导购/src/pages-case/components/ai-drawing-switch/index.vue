<script>
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/case/icon`

export default {
  name: 'AiDrawingSwitch',
  data() {
    return {
      isVisible: false,
      curType: null,
      typeList: [
        {
          title: '毛坯出图',
          type: 'aiDraw',
          img: `${imageOssPath}/ai-draw.jpg`,
          drawType: 'draw_blank'
        },
        {
          title: 'AI换搭',
          type: 'aiChange',
          img: `${imageOssPath}/ai-change.jpg`,
          drawType: 'ai-replace'
        }
      ],
      imgUrl: null
    }
  },
  computed: {
    buttonStyle() {
      return {
        height: '88rpx',
        width: '299rpx',
        marginTop: '49rpx',
        marginBottom: '56rpx',
        borderRadius: '46rpx',
        fontSize: '32rpx',
        fontWeight: '600rpx'
      }
    }
  },
  created() {
    this.curType = this.typeList[0]
  },
  methods: {
    show(imgUrl) {
      this.isVisible = true
      this.imgUrl = imgUrl
    },
    closePopup() {
      this.isVisible = false
      this.curType = this.typeList[0]
      this.imgUrl = null
      this.$emit('close')
    },
    openPopup() {
      this.$emit('open')
    },
    onNextStep() {
      if (!this.curType) {
        return this.$Toast('请选择')
      }
      const _curType = { ...this.curType }
      if (_curType.drawType === 'ai-replace') {
        this.$jumpTo({
          name: 'ai-drawing-works-replace',
          params: {
            drawType: 'draw_case',
            saveShareType: 'alone_share',
            aiDrawSchemeId: '',
            image: this.imgUrl
          }
        })
        this.closePopup()
      } else {
        this.$jumpTo({
          name: 'ai-drawing-generate',
          params: {
            guidance: 'no',
            title: _curType.title,
            drawType: 'draw_case',
            referencePicture: this.imgUrl
          }
        })
        this.closePopup()
      }
    }
  }
}
</script>

<template>
  <view>
    <u-popup :show="isVisible" mode="center" :safeAreaInsetBottom="false" @open="openPopup" @close="closePopup" round="20" closeable>
      <view class="ai-drawing-switch">
        <view class="switch-title">请选择场景</view>
        <view class="type-switch">
          <view
            v-for="(item, i) in typeList"
            :key="i"
            class="img border"
            :class="[curType.type === item.type ? 'active-border' : '']"
            @click="curType = item"
          >
            <view class="active-check-box" v-if="curType.type === item.type">
              <sl-icon name="case-xuanze" color="#ffffff" />
            </view>
            <image :src="item.img" mode="aspectFill"></image>
          </view>
        </view>
        <u-button type="primary" :custom-style="buttonStyle" @click="onNextStep">下一步</u-button>
      </view>
    </u-popup>
  </view>
</template>

<style scoped lang="scss">
.ai-drawing-switch {
  width: 670rpx;
  height: 919rpx;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 0 24rpx 48rpx;
  box-sizing: border-box;
  .switch-title {
    height: 56rpx;
    font-weight: 500;
    font-size: 32rpx;
    color: #333333;
    letter-spacing: 0;
    text-align: center;
    width: 100%;
    padding: 40rpx 0 36rpx;
  }
  .type-switch {
    display: flex;
    gap: 18rpx;
  }
  .img,
  image {
    width: 296rpx;
    height: 588rpx;
    border-radius: 16rpx;
    position: relative;
  }
  .border {
    border: 6rpx solid transparent;
  }
  .active-border {
    border: 6rpx solid #4378ff !important;
  }
  .active-check-box {
    position: absolute;
    right: -1rpx;
    top: -1rpx;
    width: 54rpx;
    height: 54rpx;
    background: #4378ff;
    border-radius: 0 8px 0 18px;
    z-index: 99;
    display: flex;
    justify-content: center;
    align-items: center;
  }
}
</style>
