<template>
  <view class="product-right-layout1 op-flex-1">
    <!-- 四级目录 -->
    <scroll-view scroll-y class="product-right-layout1_scroll" :scroll-top="scrollTop">
      <view v-if="!changeLoading">
        <!-- 不存在五级目录 -->
        <view v-if="!lv5List.length">
          <!-- 定制系列: 平铺展示，独占一行 -->
          <view v-if="customSeries">
            <ProductRightMode1 :loading="loading" :dataList="lv4List" @click="jumpProductList" />
          </view>

          <!-- 一行展示三个 -->
          <view v-else>
            <ProductRightMode5 :loading="loading" :dataList="lv4List" @click="jumpProductList" />
          </view>
        </view>

        <!-- 存在五级目录，展示四级标题、五级目录一行三个 -->
        <ProductRightMode2 v-else-if="lv5List.length" :loading="loading" :dataList="lv4List" @click="jumpProductList" />
      </view>
      <u-loadmore v-else status="loading" loading-text="努力加载中" fontSize="24rpx" color="#666" bgColor="transparent" />
    </scroll-view>
  </view>
</template>
<script>
import { handlePath, getFlexPerchLength } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

import ProductRightMode1 from '../mode1/index.vue'
import ProductRightMode2 from '../mode2/index.vue'
import ProductRightMode5 from '../mode5/index.vue'

export default {
  name: 'ProductRightLayout1',
  // #ifdef MP-WEIXIN
  // 将自定义节点设置成虚拟的，更加接近Vue组件的表现，能更好的使用flex属性
  options: {
    virtualHost: true
  },
  // #endif
  components: {
    ProductRightMode1,
    ProductRightMode2,
    ProductRightMode5
  },
  props: {
    // 加载中
    loading: {
      type: String,
      default: ''
    },
    // 是否定制系列
    customSeries: {
      type: Boolean,
      default: false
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
    },
    // 五级目录的激活项
    lv5Checked: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      changeLoading: true,
      changeLoadingTimer: null,
      scrollTop: 0,
      articleList: []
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
    jumpProductList(item) {
      this.$emit('jumpProductList', item)
    }
  }
}
</script>

<style lang="scss" scoped>
.product-right-layout1 {
  width: 100%;
  height: 100%;
  overflow: hidden;
  &_scroll {
    height: 100%;
    padding: 24rpx 0;
    box-sizing: border-box;
  }
}
</style>
