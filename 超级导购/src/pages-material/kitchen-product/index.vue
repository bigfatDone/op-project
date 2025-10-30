<template>
  <!-- 全屋电器 -->
  <div class="safe-padding-bottom">
    <sl-navbar searchType="PRODUCT"></sl-navbar>
    <div class="image-panel" @click="imagePanelClick">
      <sl-image-custom width="100vw" mode="widthFix" :src="handlePath(image, 750)" :showLoading="false"></sl-image-custom>
      <div
        class="hot-area"
        :style="{ left: area.x * 2 + 'rpx', top: area.y * 2 + 'rpx' }"
        v-for="area in hotAreaList"
        :key="area.name"
        @click.stop="goInnerPage(area)"
      >
        <div class="name" :class="{ left: !area.aside, right: area.aside }">{{ area.name }}</div>
      </div>
    </div>

    <div class="content op-m-t-lg">
      <div class="list">
        <div class="item op-flex-xy-center op-flex-column" v-for="i in dataList" :key="i.id" @click="goInnerPage(i)">
          <div class="picture-panel op-flex-xy-center op-bg-fff">
            <sl-image-custom
              width="120rpx"
              height="120rpx"
              :src="handlePath(i.icon || DEFAULT_NO_DATA_IMAGE, 210)"
              :lazyLoad="true"
              bgColor="transparent"
              :showLoading="false"
            ></sl-image-custom>
          </div>
          <text class="txt op-nowrap">{{ i.name }}</text>
        </div>
        <div class="item op-flex-xy-center op-flex-column" @click="openOtherTree">
          <div class="picture-panel op-flex-xy-center op-bg-fff">
            <sl-image-custom
              width="120rpx"
              height="120rpx"
              :src="handlePath(iconQuanBu, 210)"
              :lazyLoad="true"
              bgColor="transparent"
              :showLoading="false"
            ></sl-image-custom>
          </div>
          <text class="txt op-nowrap">查看全部</text>
        </div>
      </div>
    </div>
    <div style="height: 100rpx"></div>
    <ProductTree ref="ProductTree"></ProductTree>
  </div>
</template>
<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import ProductTree from './components/product-tree.vue'

export default {
  components: {
    ProductTree
  },
  data() {
    return {
      image: '/MTDS/sale-tool-frontend/images/material/kitchen-product/chufang.jpg',
      iconQuanBu: '/MTDS/sale-tool-frontend/images/material/kitchen-product/icon-quanbu.png',
      DEFAULT_NO_DATA_IMAGE,
      hotAreaList: [
        { name: '小家电区', x: 21, y: 171 },
        { name: '西厨烘焙区', x: 95, y: 140 },
        { name: '用餐区', x: 125, y: 210 },
        { name: '酒水吧区', x: 200, y: 150 },
        { name: '备餐区', x: 170, y: 91, aside: true },
        { name: '净洗区', x: 231, y: 112, aside: true },
        { name: '储藏区', x: 340, y: 51, aside: true },
        { name: '烹饪区', x: 136, y: 115, aside: true }
      ], // 热点列表
      dataList: [] // 电器列表
    }
  },
  methods: {
    handlePath(path, size = 512, flag = true) {
      return handlePath(path, size, flag)
    },
    imagePanelClick(e) {
      console.log(e.detail)
    },
    goInnerPage(item) {
      this.$storage.setItem('material-kitchen-product-space-data', this.dataList)
      this.$jumpTo({
        name: 'material-kitchen-product-space',
        params: {
          title: item.name
        }
      })
    },
    async getListData() {
      this.dataList = []
      const { status, data, message } = await this.$http('material/kitchengadgetcategory', {}, { loading: true })
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      this.dataList = data.children
      this.hotAreaList.forEach((x) => {
        const find = data.children.find((y) => x.name === y.name)
        x.id = find ? find.id : ''
      })
    },
    openOtherTree() {
      this.$refs.ProductTree.open()
    },
    productTreeSelected(e) {
      console.log('productTreeSelected', e)
    }
  },
  onLoad() {
    this.getListData()
  }
}
</script>

<style scoped lang="scss">
.image-panel {
  position: relative;
  .hot-area {
    position: absolute;
    background-color: transparent;
    .name {
      position: absolute;
      top: -22rpx;
      height: 44rpx;
      background-color: rgba(0, 0, 0, 0.4);
      border-radius: 8rpx;
      text-align: center;
      line-height: 44rpx;
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #ffffff;
      text-shadow: 0px 2px 4px rgba(0, 0, 0, 0.5);
      word-break: keep-all;
      padding: 0 12rpx;
      &.left {
        left: 28rpx;
      }
      &.right {
        right: 28rpx;
      }
    }
    &::before {
      content: '';
      display: block;
      width: 20rpx;
      height: 20rpx;
      background: #ffffff;
      // border: 10rpx solid rgba(0, 0, 0, 0.2);
      box-shadow: 0 0 0 10rpx rgba(0, 0, 0, 0.2);
      border-radius: 50%;
      position: absolute;
      left: -10rpx;
      top: -10rpx;
    }
  }
}
.content {
  background-color: #f1f3f5;
  .list {
    padding-left: 36rpx;
    &::after {
      content: '';
      display: block;
      clear: both;
    }
  }
  .item {
    float: left;
    margin-top: 36rpx;
    margin-right: 24rpx;
    .picture-panel {
      width: 210rpx;
      height: 210rpx;
      border-radius: 12rpx;
    }
    .txt {
      width: 210rpx;
      text-align: center;
      margin-top: 20rpx;
      height: 42rpx;
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #666666;
      line-height: 42rpx;
    }
  }
}
</style>
