<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-05-30 16:23:06
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-07-03 15:22:53
 * @FilePath: \sale-tool-frontend\src\pages-super-broker\components\RuleInfo.vue
-->
<template>
  <view class="rule-info">
    <view class="rule-info-text">当报备客户满足以下情况时：</view>
    <view class="op-flex-column" v-for="(item, index) in rules" :key="index">
      <view
        v-if="item.settleType === 'gift_reward' && item.giftAttachmentList && item.giftAttachmentList.length > 0"
        class="rule-info-text"
      >
        <view class="op-m-b-base">{{ index + 1 }}、{{ item.settleNodeName }}，{{ item.settleTypeName }}</view>
        <view class="gift-wrap op-flex op-flex-wrap">
          <sl-image-custom
            v-for="(img, imgIndex) in item.giftAttachmentList"
            :key="imgIndex"
            :width="isSmall ? '166rpx' : '200rpx'"
            :height="isSmall ? '166rpx' : '200rpx'"
            mode="aspectFit"
            radius="8rpx"
            bgColor="#fff"
            :isPreview="true"
            :src="img.ossKey"
            :previewImages="item.giftAttachmentList"
          ></sl-image-custom>
        </view>
      </view>
      <template v-else-if="item.isStage">
        <view>{{ index + 1 }}、{{ item.settleNodeName }}，按以下阶梯结算</view>
        <view class="op-m-y-base">
          <stage-info :stageConfigList="item.stageConfigList" :settleType="item.settleType" :isSmall="isSmall" />
        </view>
      </template>
      <view v-else>
        <view class="rule-info-text">
          {{ index + 1 }}、{{ item.settleNodeName }}，{{ item.settleTypeName }}{{ item.settleValue
          }}{{ item.settleType === 'one_price' ? '元' : '%' }}结算；
        </view>
      </view>
      <view v-if="item.description" class="op-font-28 op-color-666 op-m-y-base">说明：{{ item.description }}</view>
    </view>
    <view v-if="remarks" class="op-font-28 op-color-666 op-m-y-base">备注: {{ remarks }}</view>
    <u-line color="#F2F2F2" />
    <view class="rule-info-otherText op-flex op-flex-column op-p-b-lg" v-if="orgInfo">
      <view>如有疑问，可联系报备商场。</view>
      <view v-if="orgInfo.companyInviter" class="op-flex op-flex-row">
        <view class="op-flex op-flex-row">
          联系人
          <view class="op-p-l-sm">{{ orgInfo.companyInviter.inviterName || '暂无' }}</view>
        </view>
        <view class="op-flex op-flex-row op-p-l-50">
          联系电话
          <view class="op-p-l-sm">{{ orgInfo.companyInviter.inviterTel || '暂无' }}</view>
        </view>
      </view>
      <view v-else class="op-flex op-flex-row">
        <view class="op-flex op-flex-row">
          联系人
          <view class="op-p-l-sm">{{ orgInfo.brokerInviter.inviterName || '暂无' }}</view>
        </view>
        <view class="op-flex op-flex-row op-p-l-50">
          联系电话
          <view class="op-p-l-sm">{{ orgInfo.brokerInviter.inviterTel || '暂无' }}</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import StageInfo from '@/pages-super-broker/components/StageInfo.vue'

export default {
  components: {
    StageInfo
  },
  props: {
    rules: {
      type: Array,
      required: true
    },
    remarks: {
      type: String,
      default: ''
    },
    orgInfo: {
      type: Object,
      default: null
    },
    isSmall: {
      type: Boolean,
      default: false
    }
  }
}
</script>

<style lang="scss" scoped>
.rule-info {
  .rule-info-text {
    line-height: 48rpx;
    padding-bottom: 12rpx;
    .gift-wrap {
      gap: 24rpx;
    }
  }

  .rule-info-otherText {
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
    letter-spacing: 0;
    line-height: 48rpx;
    padding-top: 16rpx;
  }
}
</style>
