<template>
  <u-popup :show="show" mode="bottom" round="24rpx" @close="show = false">
    <view class="product-tree">
      <scroll-view :scroll-x="true">
        <div class="area-list op-flex">
          <div class="item" :class="{ active: area.checked }" v-for="(area, index) in dataList" :key="area.name" @click="typChange(index)">
            {{ area.name }}
          </div>
        </div>
      </scroll-view>
      <sl-scroll-view ref="ScrollView">
        <div slot="content">
          <div class="content op-m-t-lg" v-for="x in showList" :key="x.id">
            <div class="title op-flex-xy-center">
              <text class="txt">{{ x.name }}</text>
            </div>
            <div class="list">
              <div class="item op-flex-xy-center op-flex-column" v-for="i in x.children" :key="i.id" @click="jumpToDetailList(i)">
                <sl-image-custom
                  width="210rpx"
                  height="210rpx"
                  :src="handlePath(i.icon || DEFAULT_NO_DATA_IMAGE, 720)"
                  :lazyLoad="true"
                  bgColor="#eee"
                  :showLoading="false"
                ></sl-image-custom>
                <text class="txt op-nowrap">{{ i.name }}</text>
              </div>
            </div>
          </div>
        </div>
      </sl-scroll-view>
    </view>
  </u-popup>
</template>
<script>
import { handlePath, btnCollector } from '@/utils/tools'
export default {
  data() {
    return {
      show: false,
      dataList: []
    }
  },
  computed: {
    showList() {
      return this.dataList.length ? this.dataList.find((x) => x.checked).children : []
    }
  },
  methods: {
    open() {
      this.show = true
      if (this.dataList.length === 0) {
        this.getListData()
      }
      this.$nextTick(function () {
        this.$refs.ScrollView.scrollListHeight = 'calc(70vh - 122rpx)'
      })
    },
    handlePath(path, size = 512, flag = true) {
      return handlePath(path, size, flag)
    },
    typChange(index) {
      btnCollector(`sale-tool-kitchen-product-tree-click`, { name: this.dataList[index].name })
      this.dataList.forEach((x, i) => {
        x.checked = i === index
      })
    },
    async getListData() {
      this.dataList = []
      const { status, data, message } = await this.$http('material/materialCategoryDetails', { ids: '140199' }, { loading: true })
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      this.dataList = data[0].children.map((y, i) => ({ ...y, checked: i === 0 }))
    },
    jumpToDetailList(item) {
      btnCollector(`sale-tool-kitchen-product-tree-click`, { name: item.name })
      uni.setStorageSync('goodThingsThirdCategory', item)
      this.$jumpTo({
        name: 'material-kitchen-product-list',
        // name: 'material-good-things-list',
        params: {
          // marketClassify: this.marketClassify,
          recommendCategoryId: item.recommendCategoryId || '140199', // 猜你喜欢用的id
          categoryId: item.id,
          title: item.name
        }
      })
    }
  }
}
</script>
<style scoped lang="scss">
.product-tree {
  height: 70vh;
  position: relative;
}
.area-list {
  padding: 28rpx 36rpx;
  .item {
    padding: 0 36rpx;
    height: 64rpx;
    line-height: 64rpx;
    border-radius: 32rpx;
    font-size: 28rpx;
    font-weight: 400;
    white-space: nowrap;
    margin-right: 21rpx;
    color: #333;
    background-color: #f1f3f5;
    &.active {
      color: #fff;
      background: #4378ff;
    }
  }
}
.content {
  // padding: 36rpx 0;
  .title {
    position: relative;
    .txt {
      height: 50rpx;
      line-height: 50rpx;
      font-size: 36rpx;
      background: linear-gradient(180deg, #f1f3f5 0%, #4378ff 100%);
      background-size: 100% 16rpx;
      background-repeat: no-repeat;
      background-position: bottom;
      border-radius: 1rpx;
    }
  }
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
