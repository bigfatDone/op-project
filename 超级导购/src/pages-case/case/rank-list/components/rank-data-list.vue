<template>
  <view class="content-box">
    <view class="op-bg-fff op-m-20 content-box-fff" v-for="(item, itemIndex) in dataList" :key="item.id">
      <view class="content-box-swiper op-m-b-20">
        <view class="content-box-swiper_rank">
          <view class="rank_title">
            <p class="op-font-sm">TOP</p>
            <p class="rank">{{ itemIndex < 9 ? '0' + (itemIndex + 1) : itemIndex + 1 }}</p>
          </view>
          <sl-image-custom
            :src="itemIndex <= 3 ? imageConfig[itemIndex + 1] : imageConfig[4]"
            mode="widthFix"
            width="100%"
          ></sl-image-custom>
        </view>

        <swiper
          :current="item.currentIndex"
          :style="{ height: 210 + 'px' }"
          @change="(e) => changeSwiper(e.detail.current, item, itemIndex)"
        >
          <swiper-item v-for="(swiper, index) in item.swiper" :key="index">
            <view @tap.stop="goToDetail(item)">
              <sl-image-custom :src="swiper" width="100%" :height="210"></sl-image-custom>
              <!-- <sl-image-custom :src="handlePath(swiper, 1024)" width="100%" :height="210"></sl-image-custom> -->
            </view>
          </swiper-item>
        </swiper>
        <view class="content-box-swiper_index op-font-sm">{{ `${item.currentIndex + 1}/${item.list.length}` }}</view>
      </view>
      <view class="image-box">
        <view class="image-list">
          <scroll-view style="white-space: nowrap" :scroll-left="item.scrollLeft" scroll-x scroll-with-animation>
            <view class="op-flex">
              <view v-for="(listItem, index) in item.list" :key="index" @tap.stop="changeSwiper(index, item, itemIndex)">
                <view class="op-bg-fff image" :class="{ 'active-image': item.currentIndex === index }">
                  <!-- <sl-image-custom :src="handlePath(listItem, 240)" width="120rpx" height="120rpx"></sl-image-custom> -->
                  <sl-image-custom :src="listItem" width="120rpx" height="120rpx"></sl-image-custom>
                </view>
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
      <view class="op-p-20" @click.stop="goToDetail(item)">
        <view class="op-p-t-40 op-p-b-10">
          <u-text :text="item.title" bold></u-text>
        </view>
        <view class="op-p-b-20">
          <view
            class="text"
            :class="{
              ellipsis: item.description && item.description.length > ((systemInfo.screenWidth - 60) / 14) * 2,
              exceed: item.description && item.description.length > (systemInfo.screenWidth - 60) / 14
            }"
          >
            <label class="btn" for="exp" @click.stop="goToDetail(item)"></label>
            <view>{{ item.description || '' }}</view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
export default {
  props: {
    dataList: {
      type: Array,
      default: () => []
    },
    imageConfig: {
      type: Object,
      default: () => {
        return {}
      }
    },
    handlePath: {
      type: Function,
      default: () => {}
    }
  },
  computed: {
    ...mapGetters(['systemInfo'])
  },
  methods: {
    // 轮播图
    changeSwiper(index, item, itemIndex) {
      this.$emit('onChangeSwiper', {
        index,
        item,
        itemIndex
      })
    },
    async goToDetail(item) {
      this.$jumpTo({
        name: 'case-info',
        params: {
          caseId: item.id,
          businessType: item.type
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.content-box {
  overflow: hidden;
  &-fff {
    border-radius: 20rpx;
    overflow: hidden;
  }
  &-swiper {
    position: relative;
    &_rank {
      position: absolute;
      text-align: center;
      z-index: 1;
      left: 30rpx;
      width: 86rpx;
      color: white;
      .rank_title {
        width: 100%;
        position: absolute;
        z-index: 1;
      }
      .rank {
        font-weight: 600;
        font-family: FZZDHJW--GB1-0, FZZDHJW--GB1;
      }
    }
    &_index {
      position: absolute;
      background: #00000063;
      padding: 4rpx 20rpx;
      border-radius: 40rpx;
      right: 14rpx;
      bottom: 80rpx;
      color: white;
    }
  }
  .image-box {
    width: calc(100% - 10rpx);
    position: relative;
    margin: 0 auto;

    .image-list {
      width: 100%;
      overflow: auto;
      position: absolute;
      top: -40px;
    }
    .image {
      width: 120rpx;
      height: 120rpx;
      box-sizing: border-box;
      margin: 0 10rpx;
      border-radius: 10rpx;
      overflow: hidden;
    }
    .active-image {
      border: 6rpx solid transparent;
      border-image: linear-gradient(180deg, rgba(255, 251, 244, 1), rgba(234, 205, 164, 1)) 6 6;
      clip-path: inset(0 round 5px);
    }
  }
  .text {
    overflow: hidden;
    line-height: 44rpx;
    max-height: 88rpx;
    font-size: 14px;

    &.exceed::before {
      content: '';
      float: right;
      width: 0;
      margin-bottom: 44rpx;
      max-height: 88rpx;
    }
    &.ellipsis {
      .btn::before {
        content: '...';
        font-size: 16px;
        position: absolute;
        left: -10rpx;
        color: #333;
        transform: translateX(-100%);
      }
    }
    .btn {
      position: relative;
      color: #333;
      float: right;
      clear: both;
      cursor: pointer;
      background: linear-gradient(180deg, #ece7de 0%, #eac99b 100%);
      text-align: center;
      margin-left: 30rpx;
      font-size: 24rpx;
      border-radius: 40rpx;
      padding: 0 24rpx;
    }

    .btn::after {
      content: '更多详情';
    }
  }
}
</style>
