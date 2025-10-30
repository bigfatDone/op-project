<template>
  <view class="standardInfo safe-padding-bottom">
    <template v-if="listData.length">
      <view class="item" v-for="(item, index) in listData" :key="index">
        <view class="op-flex op-flex-between headline op-m-b-sm">
          <view @longpress="handleCopy(item.name || '')">{{ item.name || '' }}</view>
          <view v-if="item.quantity !== null" class="main-color">x{{ item.quantity }}</view>
        </view>
        <view class="desc" @longpress="handleCopy(item.code ? 'K3编码：' + item.code : '')">K3编码：{{ item.code || '' }}</view>
        <view class="desc" @longpress="handleCopy(item.model ? '产品型号：' + item.model : '')">产品型号：{{ item.model || '' }}</view>
      </view>
    </template>
    <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
  </view>
</template>
<script>
import { handleCopy } from '@/utils/uniapi'
// 标准品
export default {
  data() {
    return {
      listData: [],
      id: ''
    }
  },
  methods: {
    initStart(id) {
      this.id = id
      this.getData()
    },
    async getData() {
      if (!this.id) {
        return this.$Toast('订单id不能为空')
      }

      const params = {
        orderId: this.id
      }

      const { status, data } = await this.$http('orderQuery/productQueryPage', params)
      if (!status || !data) {
        return false
      }

      this.listData = data || []
      console.log(this.listData)
    },
    handleCopy(txt) {
      if (txt) {
        handleCopy(txt)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.main-color {
  color: $u-primary;
}
.standardInfo {
  box-sizing: border-box;
  padding: 0 24rpx 24rpx;
  height: 100%;
  overflow: scroll;

  .item {
    margin-bottom: 24rpx;
    padding: 24rpx;
    background: #fff;
    border-radius: 12rpx;
  }
  .headline {
    font-weight: 600;
    font-size: 30rpx;
  }
  .desc {
    font-size: 24rpx;
    line-height: 2em;
  }
}
</style>
