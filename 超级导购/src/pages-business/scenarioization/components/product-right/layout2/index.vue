<template>
  <view class="product-right-layout2 op-flex-1">
    <scroll-view scroll-y class="product-right-layout2_scroll" :scroll-top="scrollTop">
      <!-- layout2：四级目录为右侧顶部Tabs组件  -->
      <view class="op-bg-fff op-p-x-lg op-p-t-base">
        <u-scroll-list :indicator="false">
          <view class="layout2-scrollx_content op-flex">
            <view
              class="layout2-scrollx_item"
              v-for="(item, index) in lv4List"
              :key="item.id"
              :class="{ active: index === lv4Checked }"
              @click="lv4ListClick(index)"
            >
              {{ item.name }}
            </view>
          </view>
        </u-scroll-list>
      </view>
      <view v-if="!changeLoading">
        <!-- 存在六级目录，展示五级标题、六级目录一行三个 -->
        <ProductRightMode2 v-if="lv6List.length" :loading="loading" :dataList="lv5List" @click="jumpProductList" />

        <view v-else-if="lv5List.length">
          <view v-for="(lv5Item, lv5Index) in lv5List" :key="lv5Index">
            <!-- 存在六级目录，一行展示三个 -->
            <ProductRightMode3
              v-if="lv5Item.children.length === 0"
              :title="lv5Item.name"
              :catalogId="lv5Item.id"
              @click="jumpProductDetail"
            />
          </view>
        </view>

        <!-- 不存在六级目录，平铺展示，独占一行 -->
        <ProductRightMode4 v-else-if="!lv5List.length" :loading="loading" :catalogId="lv4Info.id" @click="jumpProductDetail" />
      </view>
      <u-loadmore v-else status="loading" loading-text="努力加载中" fontSize="24rpx" color="#666" bgColor="transparent" />
    </scroll-view>
  </view>
</template>
<script>
import { handlePath, getFlexPerchLength } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

import ProductRightMode2 from '../mode2/index.vue'
import ProductRightMode3 from '../mode3/index.vue'
import ProductRightMode4 from '../mode4/index.vue'

export default {
  name: 'ProductRightLayout1',
  // #ifdef MP-WEIXIN
  // 将自定义节点设置成虚拟的，更加接近Vue组件的表现，能更好的使用flex属性
  options: {
    virtualHost: true
  },
  // #endif
  components: {
    ProductRightMode2,
    ProductRightMode3,
    ProductRightMode4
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
    lv4Info: {
      type: Object,
      default: () => ({})
    },
    // 五级目录list
    lv5List: {
      type: Array,
      default: () => []
    },
    // 五级目录的激活项
    lv5Info: {
      type: Object,
      default: () => ({})
    },
    // 六级目录list
    lv6List: {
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
    this.lv4ListClick(this.lv4Checked)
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
    // 选择第四级目录
    lv4ListClick(index) {
      this.$emit('lv4ListClick', index)
      if (this.lv5Info?.id) {
        this.initContent(this.lv5Info)
      }
    },
    // 初始化右边内容，判断布局方式
    async initContent(curLv4Info) {
      if (this.isGridLayout) {
        if (!curLv4Info.children || curLv4Info.children.length === 0) {
          this.gridData = []
          return
        }
        this.gridData = await Promise.all(
          curLv4Info.children.map(async (item) => {
            return {
              name: item.name,
              children: await this.getArticle(item.id)
            }
          })
        )
        return
      }

      if (this.isGridLayoutByCategory) {
        if (!curLv4Info.children || curLv4Info.children.length === 0) {
          return
        }
        this.gridData = curLv4Info.children
        return
      }

      this.article = await this.getArticle(curLv4Info.id)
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
.product-right-layout2 {
  width: 100%;
  height: 100%;
  overflow: hidden;
  box-sizing: border-box;
  &_scroll {
    height: 100%;
    padding: 24rpx 0;
    box-sizing: border-box;
  }
  .layout2-scrollx_content {
    margin-left: 24rpx;
    .layout2-scrollx_item {
      padding: 0 25rpx;
      border: 1rpx solid #b4b4b4;
      height: 50rpx;
      line-height: 50rpx;
      word-break: keep-all;
      word-wrap: none;
      color: #868686;
      text-align: center;
      font-size: 24rpx;
      font-weight: 400;
      border-radius: 50rpx;
      margin-left: 12rpx;
      &:first-child {
        margin-left: 0;
      }
      &.active {
        background-color: #4378ff;
        color: #fff;
        border-color: #4378ff;
      }
    }
  }
}
</style>
