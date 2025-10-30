<template>
  <!-- 送货安装 -->
  <div class="deliver-install">
    <div v-for="(item, index) in serviceOrderList" :key="index" class="order-item op-m-b-lg op-p-l-lg">
      <div class="order-item-title op-flex op-p-y-lg">
        <div>
          <text class="op-brand" :class="'op-' + item.brand"><text class="op-category" :class="'op-' + item.category"></text></text>
        </div>
        <div class="order-item-status op-m-l-base">
          {{ item.workflowNodeStatusText }}
        </div>
      </div>
      <div class="op-p-y-lg op-flex">
        <div class="op-flex-1">{{ item.no }}</div>
        <div class="order-item-detail" @click="toDetail(item)">查看详情</div>
      </div>
    </div>
  </div>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
export default {
  data() {
    return {}
  },
  computed: {
    ...mapGetters(['customerInfo']),
    serviceOrderList() {
      return this.customerInfo ? this.customerInfo.serviceOrderList : []
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async init() {},
    toDetail(item) {
      this.$jumpTo({
        name: 'deliverInstallDetail',
        params: {
          serviceOrderId: item.id || '',
          mainContractNo: item.mainContractNo || ''
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.deliver-install {
  height: 100%;
  background: #f1f3f5;
  .order-item {
    background: #fff;
    &-title {
      border-bottom: 2rpx solid #f8f9fb;
    }
    &-status {
      font-size: 28rpx;
    }
    &-detail {
      padding-right: 20rpx;
      font-size: 28rpx;
      color: #6393a9;
    }
  }
}
</style>
