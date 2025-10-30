<template>
  <view :class="[styles.marginX ? 'op-p-x-lg' : '']" v-if="dataList.length">
    <view class="package-img-list">
      <div class="package-list op-flex op-flex-wrap op-flex-between">
        <div
          class="package-list-item op-relative"
          :class="listModelClass"
          v-for="(item, index) in renderDataList"
          :key="index"
          :style="{ 'margin-top': index + 1 > perch ? '24rpx' : '0', 'border-radius': styles.radius ? '16rpx' : '0' }"
          @click="handleSwiperClick(index)"
        >
          <div class="content">
            <sl-image-custom
              width="100%"
              mode="widthFix"
              :isPreview="false"
              :src="
                handlePath(
                  (item.image.length && (item.image[0].fullPath || item.image[0].ossKey)) || DEFAULT_NO_DATA_IMAGE,
                  Math.floor(1024 / perch)
                )
              "
              :radius="styles.radius ? '16rpx' : '0'"
            ></sl-image-custom>
          </div>
          <div
            class="title op-flex-xy-center"
            :class="[perch > 1 && 'op-nowrap', setting.model, !setting.model && 'style1']"
            v-if="setting.showTitle && item && item.title"
          >
            {{ item.title }}
          </div>
        </div>
        <div
          class="package-list-item hide"
          :class="listModelClass"
          v-for="otherItem in getFlexPerchLength(renderDataList.length, perch)"
          :key="otherItem"
        />
      </div>
    </view>
  </view>
</template>

<script>
import { handlePath, getFlexPerchLength, jumpToFindPage } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

export default {
  name: 'DiscoveryImgList',
  props: {
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    styles: {
      type: Object,
      default: () => {
        return {}
      }
    },
    dataList: {
      type: Array,
      default: () => []
    },
    selectBrand: {
      type: String,
      default: ''
    },
    mtdsUserId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE
    }
  },
  computed: {
    perch() {
      return +this.setting?.listModel || 1
    },
    listModelClass() {
      return `cols${this.perch}`
    },
    renderDataList() {
      const _dataList = this.dataList || []
      return _dataList.reduce((prev, next) => {
        if (next.image.length) {
          prev.push(next)
        }
        return prev
      }, [])
    }
  },
  methods: {
    handlePath,
    getFlexPerchLength,
    handleSwiperClick(index) {
      const curItem = this.dataList[index] || {}
      jumpToFindPage(curItem, { selectBrand: this.selectBrand, mtdsUserId: this.mtdsUserId })
    }
  }
}
</script>

<style lang="scss" scoped>
.package-list {
  .package-list-item {
    overflow: hidden;
    .content {
      width: 100%;
    }
    .title {
      &.style1 {
        background: #fff;
        font-weight: 400;
        font-size: 28rpx;
        height: 56rpx;
        line-height: 56rpx;
        color: #333333;
        line-height: 1;
        text-align: center;
      }
      &.style2 {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 80rpx;
        font-weight: 600;
        font-size: 28rpx;
        color: #ffffff;
        text-align: center;
        background: rgba($color: #000000, $alpha: 0.3);
        backdrop-filter: blur(15rpx);
      }
    }
    &.hide {
      border: none;
      background-color: transparent;
    }
    &.cols1 {
      width: 100%;
    }
    &.cols2 {
      width: calc((100% - 24rpx) / 2);
    }
    &.cols3 {
      width: calc((100% - 28rpx) / 3);
      .title {
        font-size: 24rpx;
      }
    }
    &.cols4 {
      width: calc((100% - 48rpx) / 4);
      .title {
        font-size: 24rpx;
      }
    }
    &.cols5 {
      width: calc((100% - 64rpx) / 5);
      .title {
        font-size: 24rpx;
      }
    }
    &.cols6 {
      width: calc((100% - 70rpx) / 6);
      .title {
        font-size: 24rpx;
      }
    }
    &.cols7 {
      width: calc((100% - 96rpx) / 7);
      .title {
        font-size: 24rpx;
      }
    }
    &.cols8 {
      width: calc((100% - 112rpx) / 8);
      .title {
        font-size: 24rpx;
      }
    }
  }
}
</style>
