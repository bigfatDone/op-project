<template>
  <view>
    <view class="file-info" @click="handleFileView">
      <span class="iconfont icon-file-pdf"></span>
      <span class="file-name">{{ fileName }}</span>
      <span class="file-tips">（点击预览合同信息）</span>
    </view>
    <view class="btn-box">
      <view class="op-m-b-20">
        <u-checkbox :checked="checked" label="本人确认预览的合同内容无误。" @change="checked = !checked"></u-checkbox>
      </view>
      <view class="op-flex-x-center">
        <view class="op-flex-1 op-m-r-lg">
          <u-button size="small" @click="cancel">取消</u-button>
        </view>
        <view class="op-flex-1">
          <u-button type="primary" size="small" @click="confirmSubmit">确认发起</u-button>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { getFileviewPath, removeURLParameter } from '@/utils/tools'

export default {
  data() {
    return {
      query: {},
      checked: false
    }
  },
  computed: {
    fileName() {
      if (this.query.contractUrl) {
        return removeURLParameter(this.query.contractUrl).split('/').pop()
      }
      return ''
    }
  },
  methods: {
    async handleFileView() {
      const pageUrl = this.query.contractUrl
      let previewUrl = await this.getFullPdfSrc(pageUrl)
      if (previewUrl) {
        previewUrl = getFileviewPath({ url: previewUrl })
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(previewUrl)
          }
        })
        return
      }
    },
    cancel() {
      this.$back()
    },
    async confirmSubmit() {
      if (!this.checked) {
        return this.$Toast('请确认是否无误')
      }
      this.$showLoading('发起中...')
      const { status, message } = await this.$http('econtract/mtdsStartEContractFlow', {
        serviceFormId: this.query.serviceFormId,
        econtractNo: this.query.econtractNo
      })
      this.$hideLoading()
      if (!status) {
        return
      }
      this.$Toast(message)
      uni.$emit('refresh-contract-sign')
      this.$back()
    },
    async getFullPdfSrc(ossKey) {
      if (!ossKey) {
        return
      }
      const { status, data } = await this.$http('econtract/getPrivateSignedUrl', {
        ossKey
      })
      if (!status) {
        return
      }
      return data
    }
  },
  async onLoad(query) {
    query.contractUrl = decodeURIComponent(query.contractUrl)
    this.query = query
  }
}
</script>
<style lang="scss" scoped>
.file-info {
  padding: 30rpx 20rpx;
  .file-name {
    margin-left: 6rpx;
    margin-right: 10rpx;
    color: $u-type-primary;
  }
  .file-tips {
    font-size: 24rpx;
  }
}
.btn-box {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24rpx;
  background: #fff;
}
</style>
