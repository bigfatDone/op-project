<template>
  <view class="op-p-lg">
    <scroll-view id="scrollContent" class="scroll-content">
      <view v-for="(item, index) in attachmentList" :key="index" class="op-bg-fff op-m-b-lg item">
        <view class="op-flex">
          <view class="icon-box op-flex-xy-center op-m-r-base">
            <image class="icon" :src="getIconUrl(item)" mode="widthFix"></image>
          </view>
          <view class="op-flex-1 op-flex-y op-flex-between">
            <view class="name">{{ item.name }}</view>
            <view class="op-flex op-flex-end" @click="copyFn(item)">
              <u-button
                type="primary"
                shape="circle"
                size="small"
                text="复制链接"
                :custom-style="{
                  margin: 'unset',
                  width: '184rpx',
                  height: '68rpx'
                }"
              ></u-button>
            </view>
          </view>
        </view>
      </view>
      <u-empty v-if="!attachmentList.length" mode="list" :text="loading ? '加载中...' : '暂无相关附件'" :icon="emptyImg"></u-empty>
    </scroll-view>
  </view>
</template>
<script>
import { Toast } from '@/utils/dialog'
import { handlePath } from '@/utils/tools'
import { EMPTY_LIST_IMG } from '@/utils/_var'

const ICON_IMG = {
  default: 'default.png',
  'doc,docx': 'doc.png',
  'xls,xlsx,xlsm,xltx,xltm': 'excel.png',
  gif: 'gif.png',
  'jpg,jpeg': 'jpg.png',
  mp4: 'mp4.png',
  pdf: 'pdf.png',
  ppt: 'ppt.png',
  zip: 'zip.png'
}
export default {
  data() {
    return {
      emptyImg: EMPTY_LIST_IMG,
      loading: false,
      attachmentList: []
    }
  },
  async onLoad(query) {
    if (!query?.articleId && !query?.fameWallId) {
      return Toast('获取附件失败')
    }
    if (query?.articleId) {
      if (query?.businessType === 'mcs') {
        this.getMcsDetail(query)
      } else {
        this.getDetail(query)
      }
    }
    query?.fameWallId && this.getFameWallInfo(query)
  },
  methods: {
    getIconUrl(item) {
      const suffix = item.name.includes('.') ? item.name.split('.')[1].toLocaleLowerCase() : 'default'
      const key = Object.keys(ICON_IMG).find((key) => key.includes(suffix)) || 'default'
      const img = ICON_IMG[key]
      return handlePath(`MTDS/sale-tool-frontend/images/common/file/${img}`)
    },
    copyFn(item) {
      if (item.fullPath) {
        this.$copyText(item.fullPath)
      } else {
        this.$copyText(handlePath(item.ossKey))
      }
    },
    async getFameWallInfo(query) {
      this.loading = true
      const { status, data, message } = await this.$http('HonorWall/honorWallSelectInfo', {
        id: query.fameWallId
      })
      if (!status) {
        Toast(message || '获取附件失败')
        this.loading = false
        return
      }
      this.attachmentList = data?.attachmentList || []
      this.loading = false
    },
    async getMcsDetail(query) {
      this.loading = true
      const { status, data, message } = await this.$http('business/selectArticleInfo', {
        id: query.articleId
      })
      if (!status) {
        Toast(message || '获取附件失败')
        this.loading = false
        return
      }
      this.attachmentList = data?.attachmentList || []
      this.loading = false
    },
    async getDetail(query) {
      this.loading = true
      const { status, data, message } = await this.$http('material/materialArticleDetail', {
        articleId: query.articleId,
        categoryId: query?.categoryId || ''
      })
      if (!status) {
        Toast(message || '获取附件失败')
        this.loading = false
        return
      }
      this.attachmentList = data?.raw?.attachmentList || []
      this.loading = false
    }
  }
}
</script>
<style lang="scss" scoped>
.item {
  padding: 32rpx 24rpx 32rpx 32rpx;
  border-radius: 16rpx;
  position: relative;
  .icon-box {
    margin-right: 36rpx;
    width: 160rpx;
    height: 160rpx;
    background: #fafcff;
    border: 2rpx solid #eaeaea;
    border-radius: 12rpx;
    .icon {
      width: 100rpx;
    }
  }
  .name {
    margin-top: 16rpx;
    margin-bottom: 24rpx;
    color: #333;
    word-wrap: break-word;
    word-break: break-all;
  }
}
</style>
