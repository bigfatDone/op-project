<template>
  <view class="product-right-layout3 op-flex-1">
    <!-- mode2：传入二维数组数据，一级展示标题，二级数据一行三个布局 -->
    <scroll-view scroll-y class="product-right-layout3_scroll" :scroll-top="scrollTop">
      <view v-if="!changeLoading">
        <!-- 存在五级目录，展示四级标题、五级目录一行三个 -->
        <ProductRightMode2 v-if="lv5List.length" :loading="loading" :dataList="lv4List" @click="jumpProductList" />
        <!-- 存在四级目录 -->
        <!-- 一行展示三个 -->
        <ProductRightMode5 v-else-if="lv4List.length" :loading="loading" :dataList="lv4List" @click="jumpProductList" />
        <u-empty
          v-else-if="loading !== 'loading'"
          mode="list"
          text="暂无数据"
          icon="https://mtdsosscdn.oppein.com/empty/list.png"
        ></u-empty>
      </view>
      <u-loadmore v-else status="loading" loading-text="努力加载中" fontSize="24rpx" color="#666" bgColor="transparent" />
    </scroll-view>
  </view>
</template>
<script>
import { handlePath, getFlexPerchLength } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

import ProductRightMode2 from '../mode2/index.vue'
import ProductRightMode5 from '../mode5/index.vue'

export default {
  name: 'ProductRightlayout3',
  // #ifdef MP-WEIXIN
  // 将自定义节点设置成虚拟的，更加接近Vue组件的表现，能更好的使用flex属性
  options: {
    virtualHost: true
  },
  // #endif
  components: {
    ProductRightMode2,
    ProductRightMode5
  },
  props: {
    // 加载中
    loading: {
      type: String,
      default: ''
    },
    // 一级目录的激活项
    lv1Checked: {
      type: Number,
      default: 0
    },
    // 二级目录的激活项
    lv2Checked: {
      type: Number,
      default: 0
    },
    // 三级目录的激活项
    lv3Checked: {
      type: Number,
      default: 0
    },
    // 四级目录list
    lv4List: {
      type: Array,
      default: () => []
    },
    // 四级目录的激活项
    lv4Checked: {
      type: Number,
      default: 0
    },
    // 五级目录list
    lv5List: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      changeLoading: true,
      changeLoadingTimer: null,
      scrollTop: 0
    }
  },
  computed: {
    lv1234Change() {
      return `${this.lv1Checked}-${this.lv2Checked}-${this.lv3Checked}-${this.lv4Checked}`
    }
  },
  watch: {
    lv1234Change: {
      handler() {
        this.setScrollTop()
        this.customerLoading()
      }
    }
  },
  mounted() {
    this.customerLoading()
  },
  methods: {
    getFlexPerchLength,
    handlePath(path, size = 512, flag = true) {
      return handlePath(path, size, flag)
    },
    // 置顶
    setScrollTop() {
      this.scrollTop = 0 + Math.random()
    },
    customerLoading() {
      this.changeLoading = true
      // 模拟加载过程
      clearTimeout(this.changeLoadingTimer)
      this.changeLoadingTimer = setTimeout(() => {
        this.changeLoading = false
      }, 500)
    },
    jumpProductDetail(item) {
      this.$emit('jumpProductDetail', item)
    },
    jumpProductList(item) {
      this.$emit('jumpProductList', item)
    }
  }
}
</script>

<style lang="scss" scoped>
.product-right-layout3 {
  width: 100%;
  height: 100%;
  overflow: hidden;
  &_scroll {
    height: 100%;
    padding: 24rpx 0;
    box-sizing: border-box;
  }
  .category-box {
    .category-title {
      padding: 24rpx 20rpx 0 20rpx;

      font-size: 28rpx;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: bold;
      color: #333333;
      line-height: 40rpx;
    }
    .category-list {
      padding: 0 12rpx;
      margin-top: 12rpx;
      .category-li {
        width: 33%;
        text-align: center;
        margin-bottom: 20rpx;
        &.hide {
          background-color: transparent;
        }
        .category-item-name {
          width: 156rpx;
          line-height: 42rpx;
          font-size: 24rpx;
          font-weight: 500;
          color: #666;
          text-align: center;
          margin: 16rpx auto 0;
        }
      }
      .category-item {
        width: 156rpx;
        height: 156rpx;
        margin: 0 auto;
        border: 1rpx solid #f5f5f5;
        overflow: hidden;
        border-radius: 6rpx;
      }
    }

    .category-li-tiled {
      margin-top: 24rpx;
      &:first-child {
        margin-top: 0;
      }
      .category-item-name {
        font-weight: 400;
        font-size: 28rpx;
        color: #666666;
        line-height: 42rpx;
        padding-left: 34rpx;
        padding-top: 17rpx;
      }
    }
  }
}
</style>
