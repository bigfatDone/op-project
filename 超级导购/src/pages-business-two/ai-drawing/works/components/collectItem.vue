<template>
  <view class="case-item" @click="hanaleItem(item)">
    <view style="overflow: hidden">
      <sl-image-custom
        :width="width"
        :height="height"
        :mode="mode"
        :radius="imgRadius"
        :src="coverImageUrl"
        isPreview
        isOriginImage
      ></sl-image-custom>
    </view>
    <view class="op-flex op-flex-y-center op-flex-between btn-box">
      <view>
        <view><u-icon name="trash" color="#9E9E9E" size="20" @click="collect(item)"></u-icon></view>
      </view>
      <view class="op-flex-1 op-flex op-flex-y-center op-flex-end">
        <view class="op-flex op-flex-y-center" @click="handleAiEdit(item)">
          <sl-image-custom width="30rpx" height="30rpx" :src="aiEditIcon" bgColor="transparent"></sl-image-custom>
          <view class="op-m-l-10">AI编辑</view>
        </view>
        <view class="op-flex op-flex-y-center op-m-l-lg" @click="handleAiShare(item)">
          <u-icon name="share-square" color="#9E9E9E" size="20"></u-icon>
          <view class="op-m-l-10">分享</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import { handlePath } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/beautify`
export default {
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    imgRadius: {
      type: Number,
      default: 8
    },
    mode: {
      type: String,
      default: 'aspectFill'
    },
    // 宽度，单位任意
    width: {
      type: [String, Number],
      default: '100%'
    },
    // 高度，单位任意
    height: {
      type: [String, Number],
      default: '254rpx'
    }
  },
  data() {
    return {
      aiEditIcon: `${imageOssPath}/ai-edit.png`
    }
  },
  computed: {
    // 封面图
    coverImageUrl() {
      const { ossKey } = this.item?.attachments[0] || {}
      if (!ossKey) {
        return DEFAULT_NO_DATA_IMAGE
      }
      return handlePath(ossKey)
    }
  },
  methods: {
    hanaleItem(item) {
      this.$emit('clickItem', item)
    },
    async collect(item) {
      Confirm({
        title: '温馨提示',
        content: '确认删除该收藏？',
        confirmText: '确认',
        confirm: async () => {
          if (item.id) {
            // 取消收藏
            const { status, message } = await this.$http('business/cancelCollect', { id: item.id }, { loading: true })
            if (!status) {
              this.$Toast(message || '取消收藏失败')
              return
            }
            this.$Toast('取消收藏成功')
          }
          this.$emit('refreshData')
        }
      })
    },
    handleAiEdit(item) {
      this.$jumpTo({
        name: 'ai-drawing-works-beautify',
        params: {
          image: item.attachments?.[0]?.ossKey,
          prototypeImage: item.prototypeAttachments?.[0]?.ossKey,
          aiDrawSchemeId: item.drawId,
          itemId: item.businessId,
          saveShareType: 'collect_item_share'
        }
      })
    },
    handleAiShare(item) {
      this.$emit('aiShareConfrim', item)
    }
  }
}
</script>

<style lang="scss" scoped>
.case-item {
  margin-bottom: 24rpx;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 16rpx;
  overflow: hidden;
  .btn-box {
    font-weight: 400;
    font-size: 24rpx;
    color: #ffffff;
    padding: 18rpx;
  }
}
</style>
