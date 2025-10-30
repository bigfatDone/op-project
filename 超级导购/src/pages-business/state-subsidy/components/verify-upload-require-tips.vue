<script>
export default {
  name: 'VerifyUploadRequireTips'
}
</script>

<template>
  <view class="tips-container">
    <view class="tips-title">核验资料上传要求</view>
    <view class="tips-desc">
      <p style="margin-bottom: 20rpx">
        1、产品类别、数量一致性：
        送货单、安装验收单以及上传的实物图数量必须与国补支付所填的产品类别和数量一致；（例如：国补支付时选了衣柜2套，那传图时必须传至少2张不同衣柜的图片）
      </p>
      <p style="margin-bottom: 20rpx">
        2、实物图规范： 所有国补订单都必须上传各自实物图，不允许出现一图多用，图片雷同（出现极其相似的产品，都必须传不同角度的图）。
      </p>
      <p>3、地址信息规范：</p>
      <br />
      <p>①送货单、安装验收单不带客户地址，模板已更新（之前已签字的带有客户地址的，全部作废重签）。</p>
      <p>②产品实物图上不能出现客户地址，图片不要带水印。</p>
      <p style="margin-bottom: 20rpx">③合同清单上不允许出现客户地址，请商场自查，若有请全部重传。</p>
      <view class="tips-warning">特别提醒：严禁作假骗补，一经发现将取消国补资格并承担相应处罚！</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.tips-container {
  background-color: #ffffff;
  border-radius: 12rpx;
  padding: 24rpx;
  box-sizing: border-box;
  margin-bottom: 24rpx;
  p {
    margin-bottom: 6rpx;
  }
}
.tips-title {
  font-size: 32rpx;
  color: #333;
  font-weight: bold;
  margin-bottom: 20rpx;
  line-height: 45rpx;
}
.tips-desc {
  color: #ff853f;
  font-size: 24rpx;
}
.tips-warning {
  color: red;
  font-size: 24rpx;
  font-weight: bold;
}
</style>
