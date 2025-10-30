<template>
  <view class="case-landscape-popup">
    <u-popup :show="visible" mode="center" round="12" closeable @close="visible = false">
      <view class="addManageDialog">
        <view class="title">{{ title }}</view>
        <view class="content">
          <span>小区名称</span>
          <view class="content-input">
            <u-input placeholder="请输入" border="none" v-model="params.name" />
          </view>
        </view>
        <view class="content-btn op-flex">
          <view class="op-flex-1 op-m-r-lg">
            <u-button
              type="primary"
              size="small"
              shape="circle"
              :plain="true"
              :hairline="true"
              @click="
                () => {
                  visible = false
                }
              "
            >
              取消
            </u-button>
          </view>
          <view class="op-flex-1">
            <u-button type="primary" size="small" shape="circle" @click="submit">确定</u-button>
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import env from '@/utils/env'
import { request } from '@/services'
export default {
  props: {},
  data() {
    return {
      loading: false,
      visible: false,
      title: '',
      params: {
        id: null,
        name: ''
      }
    }
  },
  methods: {
    show() {
      this.visible = true
    },
    // 关闭弹窗
    close() {
      this.visible = false
    },
    open(data) {
      this.visible = true
      this.title = data.title
      this.params.name = ''
      if (data?.type && data?.type === 'edit') {
        this.params.id = data?.id
        this.params.name = data?.name
      }
    },
    // 搜索初始化
    async submit() {
      this.loading = true
      const { data, status, message } = await request('business/saveCommunity', this.params)
      this.loading = false
      if (!status) {
        this.$Toast(message)
        return
      }
      this.$emit('change')
      this.close()
    }
  }
}
</script>

<style lang="scss" scoped>
.case-landscape-popup {
  .addManageDialog {
    width: 654rpx;
    .title {
      text-align: center;
      font-size: 36rpx;
      color: #333333;
      font-weight: bold;
      padding-top: 73rpx;
      padding-bottom: 48rpx;
    }
    .content {
      padding: 0 48rpx;
      margin-bottom: 50rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      span {
        font-size: 30rpx;
        color: #333333;
      }
      .content-input {
        width: 400rpx;
        height: 70rpx;
        border-radius: 14rpx;
        border: 1px solid #c2c2c2;
        display: flex;
        align-items: center;
        padding-left: 30rpx;
        margin-left: 10rpx;
      }
    }
  }
}
.content-btn {
  padding: 35rpx 50rpx;
}
</style>
