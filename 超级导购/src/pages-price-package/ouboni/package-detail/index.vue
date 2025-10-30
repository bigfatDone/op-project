<template>
  <view class="package-detail">
    <view class="package-detail-btnlist">
      <view class="btn" :style="{ backgroundColor: item.bgcolor }" v-for="(item, index) in btnList" :key="index" @click="btnHandle(item)">
        <sl-icon name="jia" color="#fff" size="15" :label="item.text" labelColor="#fff" labelSize="28rpx"></sl-icon>
      </view>
    </view>
    <sl-image-custom
      v-for="item in detailImageList"
      :key="item.ossKey"
      :lazyLoad="true"
      :isPreview="true"
      :showError="false"
      :showLoading="false"
      :src="item.url"
      bgColor="transparent"
      width="100%"
      mode="widthFix"
    ></sl-image-custom>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
export default {
  components: {},
  data() {
    return {
      detailImageList: [],
      packageId: '',
      btnList: [
        { text: '加入套餐对比', type: 'add', bgcolor: '#b36825' }
        // { text: '查看套餐对比', type: 'view', bgcolor: '#9C202C' }
      ],
      type: 'add' // 可选值 edit 区分是添加还是修改，添加为前进页面，修改是后退页面
    }
  },
  methods: {
    btnHandle(item) {
      if (item.type === 'add') {
        uni.$emit('checkPackage', { id: this.packageId, jump: false })
        this.$Toast('套餐添加成功')
      } else {
        uni.$emit('checkPackage', { id: this.packageId, jump: true })
        this.type === 'edit' && uni.navigateBack()
      }
    },
    addQuotation() {},
    viewQuotation() {}
  },
  onLoad(query) {
    this.packageId = query?.packageId
    this.type = query?.type
    this.detailImageList = uni.getStorageSync('detailImageList').map((item) => {
      item.url = handlePath(item.ossKey)
      return item
    })
  }
}
</script>

<style lang="scss" scoped>
.package-detail {
  position: relative;
  .package-detail-btnlist {
    position: fixed;
    right: 0;
    top: 10rpx;
    z-index: 1;
    padding-top: 20rpx;
    .btn {
      width: 244rpx;
      height: 60rpx;
      border-radius: 30rpx 0rpx 0rpx 30rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}
</style>
