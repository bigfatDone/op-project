<template>
  <view :class="[styles.marginX ? 'op-p-x-lg' : '']" v-if="dataList.length">
    <view class="f-category-menu">
      <div
        class="f-category-menu-list op-p-lg op-flex op-flex-wrap op-flex-between"
        :style="{ 'border-radius': styles.radius ? '16rpx' : '' }"
      >
        <div
          class="f-category-menu-list-item op-relative"
          :class="listModelClass"
          v-for="(item, index) in dataList"
          :key="index"
          :style="{ 'margin-top': index + 1 > perch ? '24rpx' : '0' }"
          @click="jumpToCategoryList(index)"
        >
          <div class="content">
            <sl-image-custom
              width="100%"
              mode="widthFix"
              :isPreview="false"
              :previewImages="previewImages"
              :src="
                handlePath(
                  (item.image[0] && item.image[0].fullPath) || (item.image[0] && item.image[0].ossKey) || DEFAULT_NO_DATA_IMAGE,
                  Math.floor(800 / perch)
                )
              "
              :radius="perch < 4 ? '16rpx' : '8rpx'"
            ></sl-image-custom>
          </div>
          <div class="title op-m-t-base" :class="{ 'op-nowrap': perch > 1 }" v-if="setting.showTitle && item && item.title">
            {{ item.title }}
          </div>
        </div>
        <div
          class="f-category-menu-list-item hide"
          :class="listModelClass"
          v-for="otherItem in getFlexPerchLength(dataList.length, perch)"
          :key="otherItem"
        />
      </div>
    </view>
  </view>
</template>

<script>
import { handlePath, getFlexPerchLength, removeURLParameter } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
const listModel = {
  1: 'cols1',
  2: 'cols2',
  3: 'cols3',
  4: 'cols4',
  5: 'cols5',
  6: 'cols6',
  7: 'cols7',
  8: 'cols8'
}
export default {
  name: 'DiscoveryMenu',
  props: {
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    dataList: {
      type: Array,
      default: () => []
    },
    styles: {
      type: Object,
      default: () => {
        return {}
      }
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
      return listModel[this.perch]
    }
  },
  methods: {
    handlePath,
    getFlexPerchLength,
    jumpToCategoryList(index) {
      const categoryData = this.dataList[index] || {}
      const categoryId = categoryData?.jump?.categoryId
      if (!categoryId) {
        const image = categoryData?.image || []
        const ossKey = image[0]?.ossKey || ''
        if (ossKey) {
          const curCoverImg = removeURLParameter(this.handlePath(ossKey))
          uni.previewImage({
            current: curCoverImg,
            urls: [curCoverImg]
          })
        }
        return
      }
      this.$jumpTo({
        url: '/pages-material/good-things/list',
        params: {
          categoryId,
          marketClassify: this.selectBrand ? this.selectBrand.split('_').pop() || '' : '',
          title: categoryData?.title || '',
          brand: this.selectBrand,
          mtdsUserId: this.mtdsUserId
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.f-category-menu-list {
  background: #fff;
  .f-category-menu-list-item {
    .content {
      width: 100%;
    }
    .title {
      font-weight: 400;
      font-size: 28rpx;
      color: #333333;
      line-height: 1;
      text-align: center;
    }
    &.hide {
      border: none;
      background-color: transparent;
    }
    &.cols1 {
      width: 100%;
      .content {
        min-height: 200rpx;
      }
    }
    &.cols2 {
      width: calc((100% - 24rpx) / 2);
      .content {
        min-height: 120rpx;
      }
    }
    &.cols3 {
      width: calc((100% - 28rpx) / 3);
      .content {
        min-height: 76rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
    &.cols4 {
      width: calc((100% - 48rpx) / 4);
      .content {
        min-height: 56rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
    &.cols5 {
      width: calc((100% - 64rpx) / 5);
      .content {
        min-height: 42rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
    &.cols6 {
      width: calc((100% - 70rpx) / 6);
      .content {
        min-height: 42rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
    &.cols7 {
      width: calc((100% - 96rpx) / 7);
      .content {
        min-height: 42rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
    &.cols8 {
      width: calc((100% - 112rpx) / 8);
      .content {
        min-height: 42rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
  }
}
</style>
