<template>
  <!-- 全屋电器 -->
  <div class="safe-padding-bottom">
    <div class="image-panel" @click="imagePanelClick" v-if="!showInnerSpace">
      <sl-image-custom width="100vw" mode="widthFix" :src="handlePath(image, 750)" :showLoading="false"></sl-image-custom>
      <div
        class="hot-area"
        :style="{ left: area.x * 2 + 'rpx', top: area.y * 2 + 'rpx' }"
        v-for="area in hotAreaList"
        :key="area.name"
        @click.stop="hotAreaClick(area)"
      >
        <div class="name" :class="{ active: area.checked, left: !area.aside, right: area.aside }">{{ area.name }}</div>
      </div>
    </div>
    <div class="image-panel" @click="imagePanelClick" v-else>
      <sl-image-custom width="100vw" mode="widthFix" :src="handlePath(alreadyClick.image, 750)"></sl-image-custom>
      <div
        class="hot-area"
        :style="{ left: area.x * 2 + 'rpx', top: area.y * 2 + 'rpx' }"
        v-for="area in alreadyClick.hotAreaList"
        :key="area.name"
        @click.stop="innerHotAreaClick(area)"
      >
        <div class="name" :class="{ active: area.checked, left: !area.aside, right: area.aside }">{{ area.name }}</div>
      </div>

      <div class="back-btn op-p-lg" @click="innerSpaceClear">返回全屋</div>
    </div>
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
</template>
<script>
import { handlePath, btnCollector } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
const imageOssPath = `/MTDS/sale-tool-frontend/images/material`
const image = {
  all: `${imageOssPath}/all.png`,
  chufang: `${imageOssPath}/chufang.jpg`,
  ruhu: `${imageOssPath}/ruhu.jpg`,
  keting: `${imageOssPath}/keting.jpg`,
  canting: `${imageOssPath}/canting.jpg`,
  weiyu: `${imageOssPath}/weiyu.png`,
  woshi: `${imageOssPath}/woshi.jpg`,
  yangtai: `${imageOssPath}/yangtai.jpg`
}
export default {
  data() {
    return {
      image: image.all,
      DEFAULT_NO_DATA_IMAGE,
      showInnerSpace: false,
      hotAreaList: [
        {
          name: '厨房',
          x: 244,
          y: 234,
          ids: '14010101',
          checked: true,
          image: image.chufang,
          hotAreaList: [
            { name: '百货', x: 349, y: 166.75, checked: false, aside: true },
            { name: '电器', x: 167, y: 117.75, checked: false }
          ]
        },
        {
          name: '入户',
          x: 81,
          y: 242,
          ids: '14010102',
          checked: false,
          image: image.ruhu,
          hotAreaList: [
            { name: '百货', x: 175, y: 208.75, checked: false },
            { name: '电器', x: 111, y: 142.75, checked: false }
          ]
        },
        {
          name: '客厅',
          x: 243,
          y: 140,
          ids: '14010103,14010202',
          checked: false,
          image: image.keting,
          hotAreaList: [
            { name: '电器', x: 80, y: 141.75, checked: false },
            { name: '家配', x: 246, y: 167.75, checked: false }
          ]
        },
        {
          name: '餐厅',
          x: 128,
          y: 166,
          ids: '14010104,14010203',
          checked: false,
          image: image.canting,
          hotAreaList: [
            { name: '百货', x: 119, y: 140.75, checked: false },
            { name: '电器', x: 248, y: 117.75, checked: false },
            { name: '家配', x: 152, y: 233.75, checked: false }
          ]
        },
        {
          name: '阳台',
          x: 312,
          y: 122,
          ids: '14010105,14010206',
          checked: false,
          image: image.yangtai,
          hotAreaList: [
            { name: '百货', x: 193, y: 27, checked: false },
            { name: '电器', x: 170, y: 180, checked: false },
            { name: '家配', x: 176, y: 83, checked: false }
          ]
        },
        {
          name: '卫浴',
          x: 121,
          y: 115,
          ids: '14010106',
          checked: false,
          image: image.weiyu,
          hotAreaList: [
            { name: '百货', x: 130, y: 146.75, checked: false },
            { name: '电器', x: 44, y: 37.75, checked: false }
          ]
        },
        {
          name: '卧室',
          x: 233,
          y: 82,
          ids: '14010107,14010204',
          checked: false,
          image: image.woshi,
          hotAreaList: [
            { name: '百货', x: 346, y: 167, checked: false, aside: true },
            { name: '电器', x: 93, y: 67.75, checked: false },
            { name: '家配', x: 152, y: 233.75, checked: false }
          ]
        }
      ], // 热点列表
      dataList: [] // 电器列表
    }
  },
  computed: {
    alreadyClick() {
      return this.hotAreaList.find((x) => x.checked)
    },
    innerAlreadyClick() {
      return this.alreadyClick.hotAreaList.find((x) => x.checked)
    },
    showList() {
      if (this.innerAlreadyClick) {
        return this.dataList.filter((x) => x.name.includes(this.innerAlreadyClick.name))
      } else {
        return this.dataList
      }
    }
  },
  methods: {
    handlePath(path, size = 512, flag = true) {
      return handlePath(path, size, flag)
    },
    biCollectFn(e) {
      btnCollector(`sale-tool-room-machines-click`, e)
    },
    imagePanelClick(e) {
      console.log(e)
    },
    async hotAreaClick(area) {
      this.biCollectFn({ name: area.name })
      this.alreadyClick.checked = false
      area.checked = true
      await this.getListData()
      // this.showInnerSpace = true
      this.goInnerPage()
    },
    goInnerPage() {
      this.$storage.setItem('material-room-machines-space-data', this.dataList)
      this.$jumpTo({
        name: 'material-room-machines-space',
        params: {
          title: this.alreadyClick.name
        }
      })
    },
    innerHotAreaClick(area) {
      this.biCollectFn({ name: this.alreadyClick.name + '-' + area.name })
      if (!this.innerAlreadyClick) {
        area.checked = true
      } else if (this.innerAlreadyClick.name === area.name) {
        this.innerAlreadyClick.checked = false
      } else {
        this.innerAlreadyClick.checked = false
        area.checked = true
      }
    },
    innerSpaceClear() {
      if (this.innerAlreadyClick) {
        this.innerAlreadyClick.checked = false
      }
      this.showInnerSpace = false
    },
    async getListData() {
      this.dataList = []
      const { status, data, message } = await this.$http(
        'material/materialCategoryDetails',
        {
          ids: this.alreadyClick?.ids || ''
        },
        {
          loading: true
        }
      )
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      this.dataList = Array.prototype.concat.apply(
        [],
        data.map((x) =>
          x.children.map((y) => ({
            ...y,
            name: y.name || '家配',
            children: y.children.map((z) => ({
              ...z,
              recommendCategoryId: x.id
            }))
          }))
        )
      )
    },
    jumpToDetailList(item) {
      // console.log('jumpToDetailList', item)
      this.biCollectFn()
      uni.setStorageSync('goodThingsThirdCategory', item)
      this.$jumpTo({
        name: 'material-good-things-list',
        params: {
          // marketClassify: this.marketClassify,
          recommendCategoryId: item.recommendCategoryId, // 猜你喜欢用的id
          categoryId: item.id,
          title: item.name
        }
      })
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
    .name {
      position: absolute;
      top: -22rpx;

      width: 88rpx;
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
      &.active {
        background-color: #4378ff;
      }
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
  .back-btn {
    color: #666;
    text-align: center;
    font-size: 26rpx;
  }
}
.content {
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
