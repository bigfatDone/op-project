<template>
  <view :class="[setting.marginX ? 'op-p-x-lg' : '']" v-if="imageList.length">
    <view class="package-img-list op-p-x-lg">
      <div class="package-title op-p-y-lg" v-if="title" :style="titleStyle">
        {{ title }}
      </div>
      <div class="package-list op-flex op-flex-wrap op-flex-between" :class="[attrs.collapse === '2' ? 'op-p-t-lg' : 'op-p-y-lg']">
        <template v-for="(item, index) in imageList">
          <div
            class="package-list-item op-relative"
            :class="[listModelClass, index + 1 > perch ? 'op-m-t-lg' : '']"
            :key="index"
            v-if="attrs.collapse === '2' && shrink ? index < perch : true"
          >
            <div v-if="!isDetail && attrs.isCheckBox" @click.stop="handleSelect(index)" class="package-custom--add">
              <div class="package-custom--add-bg">
                <sl-icon v-if="selectIds.includes(item.id)" name="jian" color="red" size="16"></sl-icon>
                <sl-icon v-else name="jia" color="#4378FF" size="16"></sl-icon>
              </div>
            </div>
            <div class="content">
              <sl-image-custom
                width="100%"
                mode="widthFix"
                :isPreview="true"
                :previewImages="previewImages"
                :src="handlePath(item.image[0].ossKey || item.image[0].fullPath || DEFAULT_NO_DATA_IMAGE, Math.floor(800 / perch))"
                :radius="perch < 4 ? '16rpx' : '8rpx'"
              ></sl-image-custom>
            </div>
            <div class="title" :class="{ 'op-nowrap': perch > 1 }" v-if="item && item.title">
              {{ item.title }}
            </div>
          </div>
        </template>
        <div
          class="package-list-item hide"
          style="height: 1rpx"
          :class="listModelClass"
          v-for="otherItem in getFlexPerchLength(imageList.length, perch)"
          :key="otherItem"
        />
      </div>
      <view class="op-flex-xy-center op-p-y-lg" @click="handleToggle()" v-if="attrs.collapse === '2'">
        <u-icon
          :label="!shrink ? '收起' : '展开'"
          labelPos="left"
          labelSize="22rpx"
          labelColor="#999"
          space="8rpx"
          :name="!shrink ? 'arrow-up' : 'arrow-down'"
          color="#999"
          size="22rpx"
        ></u-icon>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath, getFlexPerchLength, removeURLParameter, objectToStyle } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
const listModel = {
  1: 'oneCols',
  2: 'towCols',
  3: 'threeCols',
  4: 'fourCols',
  5: 'fiveCols'
}
export default {
  name: 'PackageImgList',
  props: {
    operationType: {
      type: String,
      default: ''
    },
    // 图片选择列表
    select: {
      type: Array,
      default: () => []
    },
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    title: {
      type: String,
      default: ''
    },
    titleTextAlign: {
      type: String,
      default: ''
    },
    titleFontSize: {
      type: String,
      default: ''
    },
    dataList: {
      type: Array,
      default: () => []
    },
    attrs: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      // 是否折叠
      shrink: this.attrs?.collapse === '2',
      isSingle: this.attrs?.optional === 'single'
    }
  },
  computed: {
    titleStyle() {
      return objectToStyle({
        textAlign: this.titleTextAlign || 'left',
        fontSize: Number(this.titleFontSize || 32) + 'rpx'
      })
    },
    perch() {
      return +this.attrs?.listModel || 1
    },
    listModelClass() {
      return listModel[this.perch]
    },
    isDetail() {
      return this.operationType === 'detail'
    },
    // 根据operationType操作类型获取实际图片列表
    imageList() {
      let imageList = this.dataList
      if (this.attrs.isCheckBox && this.isDetail) {
        imageList = this.select
      }
      return (imageList || []).reduce((prev, next) => {
        const ossKey = next && next.image && next.image[0] && (next.image[0].ossKey || next.image[0].fullPath)
        if (next?.id && ossKey) {
          prev.push({
            ...next
          })
        }
        return prev
      }, [])
    },
    previewImages() {
      return this.imageList.reduce((prev, next) => {
        const ossKey = (next && next.image && next.image[0]?.ossKey) || ''
        if (ossKey) {
          prev.push(removeURLParameter(this.handlePath(ossKey)))
        }
        return prev
      }, [])
    },
    // 已选数据ids
    selectIds() {
      return (this.select || []).map((item) => {
        return item.id
      })
    }
  },
  methods: {
    handlePath,
    getFlexPerchLength,
    // 收缩
    handleToggle() {
      this.shrink = !this.shrink
    },
    // 选择图片
    handleSelect(index) {
      const item = this.dataList[index]
      if (this.isSingle) {
        this.select.splice(0, this.select.length)
        this.select.push(item)
      } else {
        const curIndex = this.selectIds.indexOf(item.id)
        if (curIndex > -1) {
          this.select.splice(curIndex, 1)
        } else {
          this.select.push(item)
        }
      }
      this.$emit('input', this.select)
    }
  }
}
</script>

<style lang="scss" scoped>
.package-img-list {
  background-color: #fff;
  border-radius: 16rpx;
}
.package-title {
  font-weight: 500;
  font-size: 32rpx;
  color: #333333;
  border-bottom: 1rpx solid #eee;
}
.package-list {
  border-radius: 16rpx;
  background-color: #fff;
  .package-list-item {
    .content {
      margin-bottom: 16rpx;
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
    &.oneCols {
      width: 100%;
      .content {
        min-height: 200rpx;
      }
    }
    &.towCols {
      width: calc((100% - 16rpx) / 2);
      .content {
        min-height: 120rpx;
      }
    }
    &.threeCols {
      width: calc((100% - 32rpx) / 3);
      .content {
        min-height: 76rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
    &.fourCols {
      width: calc((100% - 48rpx) / 4);
      .content {
        min-height: 56rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
    &.fiveCols {
      width: calc((100% - 64rpx) / 5);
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
