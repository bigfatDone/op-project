<template>
  <view class="production-gift">
    <image class="gift" :src="giftImage"></image>
    <div class="content">
      <div class="edit" v-if="!isEdit">
        <text class="title">礼包内容：</text>
        <text class="desc">{{ desc }}</text>
      </div>
      <div class="result" v-else>
        <text class="title">礼包内容：</text>
        <div class="area">
          <u--textarea v-model="desc" @blur="giftChange" placeholder="请输入礼包内容" autoHeight count maxlength="200"></u--textarea>
        </div>
      </div>
    </div>
  </view>
</template>

<script>
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-price-package`
const giftImage = `${imageOssPath}/shoppingcar-gift.png`
export default {
  props: {
    isEdit: {
      type: Boolean,
      default: false
    },
    value: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      giftImage,
      desc: ''
    }
  },
  created() {
    console.log('好礼：', this.value)
    try {
      this.desc = JSON.parse(this.value.content).text
    } catch (e) {
      console.log('初始化好礼失败', e)
    }
  },
  methods: {
    async giftChange(e) {
      console.log(e)
      const { status, message } = await this.$http('pricePackage/editPackagePlanInGoodsById', {
        planDetailId: this.value.id,
        content: JSON.stringify({ text: this.desc })
      })
      if (!status) {
        this.$Toast(message || '修改失败')
      } else {
        this.$Toast('修改成功')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.production-gift {
  .gift {
    width: 654rpx;
    height: 215rpx;
  }
  .content {
    font-size: 28rpx;
    font-family: PingFang SC;
    font-weight: 400;
    margin-top: 24rpx;
  }
  .title {
    color: #e08656;
  }
  .desc {
    color: #666;
  }
  .area {
    margin-top: 24rpx;
  }
}
</style>
