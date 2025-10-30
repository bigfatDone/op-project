<template>
  <view class="defined-config-card">
    <view class="op-bg-fff">
      <view class="op-flex op-flex-y-center op-m-b-lg">
        <sl-image width="48rpx" height="48rpx" src="/SPIAMP001/images/customer/kehu.png"></sl-image>
        <view class="form-section-title op-m-l-base">客户信息</view>
      </view>
      <view class="form-section">
        <u-form :model="params" :labelStyle="{ fontSize: '28rpx' }" labelPosition="left" :labelWidth="120">
          <view v-for="(item, index) in formList" :key="index">
            <u-form-item :label="item.label" borderBottom :required="!['所在地区', '详细地址'].includes(item.label)">
              <u-input
                v-model="params[item.value]"
                disabledColor="#fff"
                :placeholder="item.placeholder"
                border="none"
                disabled
                v-if="item.unit"
              >
                <view slot="suffix">{{ item.unit }}</view>
              </u-input>

              <u-input
                v-model="params[item.value]"
                disabledColor="#fff"
                :placeholder="item.placeholder"
                border="none"
                disabled
                :suffixIcon="['date', 'pick'].includes(item.type) ? 'arrow-right' : ''"
                v-else
              ></u-input>
            </u-form-item>
          </view>
          <sl-cell
            title="附件（限5张）"
            titleSize="30rpx"
            titleWidth="200rpx"
            padding="24rpx 0rpx"
            borderIndent="0 24rpx 0 36rpx"
            :border="false"
          ></sl-cell>
          <view style="border-bottom: 2rpx solid #e5e7ea">
            <sl-upload v-model="localFormData.attachmentList" :maxCount="5" disabled></sl-upload>
          </view>
          <u-form-item label="备注" borderBottom>
            <u-textarea v-model="params.remark" border="none" disabled maxlength="500" count />
          </u-form-item>
          <sl-cell title="语音备注" borderIndent="0" padding="20rpx 0" titleSize="28rpx" titleWidth="130rpx" :border="true">
            <view>
              <u-input v-model="params.invoiceAttachmentList" disabledColor="#fff" placeholder="请输入" border="none" disabled></u-input>
            </view>
          </sl-cell>
        </u-form>
      </view>
    </view>
  </view>
</template>
<script>
export default {
  name: 'DefinedConfigCard',
  props: {
    formList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      params: {
        remark: '',
        invoiceAttachmentList: ''
      }
    }
  },
  methods: {}
}
</script>
<style lang="scss" scoped>
.defined-config-card {
  width: 600rpx;
  padding: 80rpx 40rpx 40rpx;
  max-height: 70vh;
  overflow-y: auto;
  .form-section-title {
    font-size: 34rpx;
    font-weight: 600;
  }
  .form-section {
    padding: 0 16rpx;
  }
}
</style>
