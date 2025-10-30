<template>
  <view class="op-list-item" v-if="value" @click="selectConfirm">
    <view class="op-flex">
      <view class="op-list-item-group op-flex-xy-center" style="width: 80rpx; margin-bottom: 0">
        <view class="op-list-item-checkbox op-flex-xy-center" :class="{ active: value.checked }">
          <u-icon v-if="value.checked" name="checkbox-mark" color="#FFFFFF"></u-icon>
        </view>
      </view>

      <view class="op-flex-xy-center">
        <sl-image width="90rpx" height="90rpx" shape="circle" :lazy-load="true" :src="value.avatarUrl || defaultHead"></sl-image>
      </view>
      <view class="op-flex-1 op-m-l-20">
        <view class="op-list-item-group op-flex op-flex-wrap">
          <view class="op-list-item-name">{{ value.nickName || '未设置' }}</view>
          <span
            class="op-list-item-expand"
            :class="
              value.platform === 'mp-weixin' || value.platform === 'sn-weixin'
                ? 'wechat-color'
                : value.platform === 'mp-cp' || value.platform === 'app-cp'
                ? 'wxwork-color'
                : 'other-color'
            "
          >
            @{{ platform[value.platform] }}
          </span>
        </view>
        <view class="op-list-item-group">
          <span class="op-list-item-label">备注名：</span>
          <span class="op-list-item-value">{{ value.remark || '未设置' }}</span>
        </view>
        <view class="op-flex op-flex-between">
          <view class="op-list-item-group">
            <span class="op-list-item-label">创建时间：</span>
            <span class="op-list-item-value">{{ formatDate(value.createDt, 'yyyy-MM-dd') }}</span>
          </view>
          <view class="op-list-item-group">
            <span class="op-list-item-label">导购：</span>
            <span class="op-list-item-value" v-text="value.salesman"></span>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { formatDate } from '@/utils/tools'
import { DEFAULT_HEAD } from '@/utils/_var'
export default {
  props: {
    value: {
      type: Object,
      default: null
    },
    index: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      weixinChatType: 'CP_EXTERNAL_CONTACT_FROM_WX,CP_EXTERNAL_CONTACT_FROM_CP',
      defaultHead: DEFAULT_HEAD,
      platform: {
        mtds: 'MTDS客户',
        'mp-weixin': '微信', //微信小程序
        'sn-weixin': '微信', //微信公众号
        'app-cp': '企业微信', //企业微信应用
        'mp-cp': '企业微信', //企业微信小程序
        'cp-external': '企业微信外部联系人',
        'mp-alipay': '支付宝小程序',
        'sn-alipay': '支付宝服务号',
        'mp-qq': 'QQ小程序',
        'mp-toutiao': '头条（抖音）小程序',
        'mp-baidu': '百度小程序',
        'sn-weibo': '微博服务号',
        h5: 'H5网页',
        'app-plus': 'APP',
        'face-id': '人脸识别',
        'crm-customer': '服务号'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo'])
  },
  mounted() {},
  methods: {
    formatDate: formatDate,
    // 选择数据
    selectConfirm() {
      const newValue = this.$deepClone(this.value)
      newValue.checked = !this.value.checked
      this.$emit('input', newValue)
    }
  }
}
</script>
<style lang="scss" scoped>
.op-list-item {
  box-shadow: 0px 0 6rpx 0px rgba(0, 0, 0, 0.1);
  padding: 24rpx;
  background-color: #fff;
  margin-bottom: 24rpx;
  &-group {
    border-radius: 3px;
    overflow: hidden;
    margin-bottom: 24rpx;
  }
  &-checkbox {
    width: 36rpx;
    height: 36rpx;
    background-color: transparent;
    border: 1px solid #c8c9cc;
    border-radius: 100%;
    &.active {
      background-color: #4367ff;
      border-color: #4367ff;
    }
  }
  &-label,
  &-value {
    color: #999;
    font-weight: 400;
    font-size: 24rpx;
  }
  &-label {
    font-size: 26rpx;
    color: #333333;
  }
  &-name {
    font-size: 30rpx;
    font-weight: 500;
  }
  &-expand {
    font-size: 24rpx;
    font-weight: 400;
    margin-left: 10rpx;
  }
  &-btn {
    margin-left: 24rpx;
    &:first-child {
      margin-left: 0;
    }
  }
  .wechat-color {
    color: #37b967;
  }
  .wxwork-color {
    color: #4477bc;
  }
  .other-color {
    color: #ff8846;
  }
}
</style>
