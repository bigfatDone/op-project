<template>
  <u-popup
    :show="showScreen"
    :closeOnClickOverlay="true"
    :safeAreaInsetBottom="false"
    @close="closeScreen"
    round="12"
    mode="bottom"
    bgColor="#313131"
  >
    <view class="popup-panel">
      <div style="padding: 0 36rpx">
        <div class="popup-panel-close op-flex-xy-center" @click="closeScreen">
          <u-icon name="close" size="28rpx" color="#9e9e9f"></u-icon>
        </div>
        <div class="popup-panel-title">上传图片</div>
        <div class="op-m-b-lg">
          <sl-u-tabs
            :current="currentIndex"
            :list="tabsList"
            lineColor="#4378ff"
            :activeStyle="{
              fontWeight: '600',
              fontSize: '32rpx',
              backgroundClip: 'text',
              '-webkit-background-clip': 'text',
              color: 'transparent',
              backgroundImage: 'linear-gradient(90deg, #3BD6FF, #5B50FF)'
            }"
            :inactiveStyle="{
              color: 'rgba(255, 255, 255, 0.6)',
              fontWeight: '400',
              fontSize: '32rpx'
            }"
            itemStyle="height: 80rpx;"
            @change="handleTabChange"
          ></sl-u-tabs>
        </div>
        <scroll-view class="style-list" scroll-y>
          <div class="search-area op-flex-xy-center" v-if="currentTab === 'series'">
            <div class="search-icon op-flex-xy-center">
              <u-icon name="search" size="36rpx" color="#888888"></u-icon>
            </div>
            <input
              class="search-input op-flex-1"
              type="text"
              confirm-type="search"
              placeholder="请输入套系名称"
              placeholderClass="search-placeholder"
              v-model="searchText"
            />
          </div>
          <view class="op-flex op-flex-wrap op-flex-between">
            <div class="empty-text" v-if="styleList.length === 0">暂无数据</div>
            <view
              v-for="style in styleList"
              :key="style.code"
              class="style-item"
              :class="{ active: isStyleActive(style.code) }"
              @click="handleStyleSelect(style)"
            >
              <view class="style-item-content">
                <view :class="['style-item-bg']">
                  <view class="style-item-icon op-flex op-flex-xy-center">
                    <sl-icon name="icon-case-xuanze" color="#fff" size="18" bold v-if="isStyleActive(style.code)"></sl-icon>
                  </view>
                </view>
                <sl-image-custom
                  width="100%"
                  height="238rpx"
                  :src="style.ossKey"
                  radius="20rpx"
                  bgColor="transparent"
                  ossProcess="400"
                ></sl-image-custom>
              </view>
              <view class="style-name">{{ style.name }}</view>
            </view>
          </view>
        </scroll-view>
      </div>
      <div class="popup-bottom">
        <view class="submit-btn" @click="handleConfirm">确定</view>
      </div>
    </view>
  </u-popup>
</template>
<script>
export default {
  props: {
    aiDrawConfi: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      showScreen: false,
      tabsList: [
        {
          name: '风格(最多可选2个风格)',
          value: 'style'
        },
        {
          name: '套系',
          value: 'series'
        }
      ],
      currentIndex: 1,
      currentTab: 'style',
      searchText: '',
      params: {
        decorationStyleList: [],
        series: ''
      }
    }
  },
  computed: {
    styleList() {
      if (this.currentTab === 'style') {
        return this.aiDrawConfi.effectList || []
      } else {
        if (this.searchText) {
          return this.aiDrawConfi.seriesList.filter((item) => item.name.includes(this.searchText))
        }
        return this.aiDrawConfi.seriesList || []
      }
    }
  },
  methods: {
    // 判断风格是否激活
    isStyleActive(styleCode) {
      return this.currentTab === 'style' ? this.params.decorationStyleList.includes(styleCode) : this.params.series === styleCode
    },
    handleStyleSelect(styleInfo) {
      const { code } = styleInfo

      if (this.currentTab === 'style') {
        this.handleStyleTabSelect(code)
      } else {
        this.handleSeriesTabSelect(code)
      }
    },
    // 处理风格标签页选择
    handleStyleTabSelect(styleCode) {
      const { decorationStyleList } = this.params
      const MAX_STYLE_COUNT = 2

      if (decorationStyleList.includes(styleCode)) {
        // 取消选择
        this.params.decorationStyleList = decorationStyleList.filter((code) => code !== styleCode)
      } else {
        // 添加选择，保持最多2个
        this.params.decorationStyleList = [styleCode, ...decorationStyleList].slice(0, MAX_STYLE_COUNT)
      }
    },
    // 处理套系标签页选择
    handleSeriesTabSelect(seriesCode) {
      const { series } = this.params

      // 如果已选中则取消，否则选中
      this.params.series = series === seriesCode ? '' : seriesCode
    },
    handleConfirm() {
      // 风格 套系必选一个
      if (this.currentTab === 'style' && this.params.decorationStyleList.length === 0) {
        this.$Toast('请选择风格')
        return
      }
      if (this.currentTab === 'series' && !this.params.series) {
        this.$Toast('请选择套系')
        return
      }
      this.$emit('confirmStyle', this.params)
      this.closeScreen()
    },
    show(params) {
      this.params = {
        ...this.params,
        ...params
      }
      this.showScreen = true
      this.$nextTick(() => {
        this.currentIndex = 0
      })
    },
    closeScreen() {
      this.showScreen = false
    },
    handleTabChange(item) {
      this.currentTab = item.value
      this.params.decorationStyleList = []
      this.params.series = ''
      this.searchText = ''
    }
  }
}
</script>
<style lang="scss" scoped>
.popup-panel {
  background-color: #181818;
  border-radius: 36rpx 36rpx 0 0;
  position: relative;
  font-family: PingFangSC-Regular;
  font-weight: 400;
  .popup-panel-title {
    color: #ffffff;
    line-height: 100rpx;
    font-size: 30rpx;
    text-align: center;
  }
  .popup-panel-close {
    position: absolute;
    right: 30rpx;
    top: 24rpx;
    height: 44rpx;
    width: 44rpx;
  }
  .popup-bottom {
    height: 193rpx;
    padding: 29rpx 24rpx 0;
    box-sizing: border-box;
  }
}

.style-list {
  height: 984rpx;
  .style-item {
    width: 324rpx;
    position: relative;
    &.active {
      .style-item-content {
        border: 2rpx solid #5a05ff;
      }
      .style-item-icon {
        background-image: conic-gradient(from 1.5708rad at 50% 50%, #349eff 25%, #5a05ff 100%);
      }
    }
    .style-item-content {
      width: 100%;
      position: relative;

      box-sizing: border-box;
      border-radius: 10px;
      border: 2rpx solid transparent;
    }
    .style-name {
      font-weight: 400;
      font-size: 28rpx;
      color: #ffffff;
      text-align: center;
      margin: 24rpx 0;
    }
  }
}
.search-area {
  margin: 0 24rpx 24rpx;
  height: 70rpx;
  border-radius: 35rpx;
  background-color: #ffffff26;
  color: #888888;
  .search-icon {
    width: 58rpx;
  }
  /deep/ .search-placeholder {
    color: #888888;
    font-size: 24rpx;
  }
  .search-input {
    background-color: transparent;
    border: 0 none;
  }
}

.style-item-bg {
  position: absolute;
  top: 12rpx;
  right: 12rpx;
  z-index: 99;
}

.style-item-icon {
  width: 51rpx;
  height: 51rpx;
  opacity: 0.79;
  background: #000000b3;
  border: 1rpx solid #ffffff;
  border-radius: 90rpx;
}

.submit-btn {
  line-height: 88rpx;
  border-radius: 44rpx;
  font-size: 32rpx;
  text-align: center;
  color: #fff;
  background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
  &.disabled {
    background-image: linear-gradient(90deg, #3bdeff80 0%, #7235ff80 100%);
  }
}
.empty-text {
  text-align: center;
  color: #999;
  font-size: 28rpx;
  margin-top: 100rpx;
  width: 100%;
}
</style>
