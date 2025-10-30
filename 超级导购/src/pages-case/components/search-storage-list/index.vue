<template>
  <view>
    <view class="storage-head" v-if="storageList.length">
      <view class="title">历史搜索</view>
      <view @click="clearStorage"><u-icon name="trash" color="#a2a2a2" size="20"></u-icon></view>
    </view>
    <view class="storage-ul" id="storageUl">
      <view class="storage-li" v-for="(item, index) in storageList" :key="index">
        <view class="storage-tag op-nowrap">
          <text class="storage-text" @click="selectStorage(item)" v-if="item.searchType === 'keywords'">{{ item.value }}</text>
          <text class="storage-text" @click="selectStorage(item)" v-else-if="item.searchType === 'tag'">{{ item.value.name }}</text>
        </view>
      </view>
      <view class="storage-li" id="storageLi" @click="handleStorageToggle" v-if="showToggle">
        <view class="storage-tag op-flex-x">
          <u-icon :name="showAll ? 'arrow-up-fill' : 'arrow-down-fill'" color="#bfbfbf" size="13"></u-icon>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
/**
 * swiper 指示器小程序、H5表现不统一 故添加一个简单组件
 * swiper 指示器自定义简单组件
 */
import { deepClone } from '@/utils/tools'
export default {
  props: {
    storageKey: {
      type: String,
      default: ''
    },
    // 是否只搜索文字
    list: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      storageToggle: false,
      showToggle: true,
      showAll: false,
      showStorageLength: 6,
      storageList: [],
      storageListBack: [],
      storageLiHeight: 0
    }
  },
  mounted() {},
  methods: {
    initData() {
      this.storageList = []
      this.$nextTick(() => {
        this.getStorageUlHeight()
      })
    },
    async getStorageUlHeight() {
      let storageLiHeight = 0
      if (this.storageLiHeight) {
        storageLiHeight = this.storageLiHeight
      } else {
        const storageLi = await this.$u.getRect('#storageLi')
        this.storageLiHeight = storageLiHeight = storageLi.height
      }
      let run = true
      let n = 0
      while (run) {
        if (this.storageList.length === this.list.length) {
          run = false
        } else {
          this.storageList.push(this.list[n])
          const storageUl = await this.$u.getRect('#storageUl')
          if (storageUl.height / storageLiHeight < 3) {
            n++
          } else if (storageUl.height / storageLiHeight === 3) {
            this.storageList.pop()
            run = false
            this.showToggle = true
          } else {
            run = false
          }
        }
      }
      const storageUl = await this.$u.getRect('#storageUl')
      if (this.storageList && storageUl.height / storageLiHeight <= 2) {
        this.showToggle = false
      }
    },
    selectStorage(item) {
      this.$emit('select', item)
    },
    handleStorageToggle() {
      this.showAll = !this.showAll
      if (this.showAll) {
        this.storageListBack = deepClone(this.storageList)
        this.storageList = deepClone(this.list)
      } else {
        this.storageList = deepClone(this.storageListBack)
      }
    },
    clearStorage(i = -1) {
      if (i > -1) {
        const keyword = deepClone(this.storageList)
        keyword.splice(i, 1)
        uni.setStorageSync(this.storageKey, keyword)
        this.$emit('clear', keyword)
      } else {
        uni.removeStorageSync(this.storageKey)
        this.storageList = []
        this.showToggle = false
        this.$emit('clear', [])
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.storage-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 40rpx 36rpx 0;
  .title {
    font-size: 34rpx;
    font-weight: 500;
    color: #333333;
  }
}
.storage-ul {
  padding: 0 0 0 36rpx;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  .storage-li {
    max-width: 100%;
    box-sizing: border-box;
    padding-right: 30rpx;
    padding-top: 30rpx;
    .storage-tag {
      max-width: calc(100% - 24rpx);
      padding: 0 24rpx;
      height: 48rpx;
      line-height: 48rpx;
      text-align: center;
      background: #f7f7f7;
      border-radius: 50rpx;
      font-size: 26rpx;
      font-weight: 400;
      color: #6b6b6b;
    }
  }
  .storage-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12rpx 0;
    text-align: center;
    color: #999;
    font-size: 30rpx;
    font-weight: 400;
  }
}
</style>
