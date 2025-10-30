<template>
  <div class="progress safe-padding-bottom">
    <view class="op-p-lg op-bg-fff" v-if="isLoad && listData.length">
      <u-steps current="0" direction="column" :dot="true" inactiveColor="#ddd" activeColor="#ff8b15">
        <u-steps-item v-for="(item, index) in listData" :key="index">
          <!-- <view v-if="index === 0" slot="icon">
            <u-icon name="checkmark" color="#ff8b15"></u-icon>
          </view> -->
          <view class="content" slot="desc">
            <view class="title op-color-main">{{ item.name }}</view>
            <view @longpress="handleCopy(item.content)">{{ item.content }}</view>
            <view class="">{{ item.operateDt ? $u.timeFormat(item.operateDt, 'yyyy/mm/dd hh:MM:ss') : '' }}</view>
          </view>
        </u-steps-item>
      </u-steps>
    </view>
    <u-empty v-else mode="list" text="暂无相关数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { handleCopy } from '@/utils/uniapi'
// 物流进度
export default {
  data() {
    return {
      isLoad: false,
      id: '',
      listData: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'environmentInfo']),
    hasData() {
      return (
        !!this.listData?.bagItems?.length ||
        !!this.listData?.customissionProductItems?.length ||
        !!this.listData?.standardProductItems?.length
      )
    }
  },
  methods: {
    initStart(id) {
      this.id = id
      this.getData()
      this.isLoad = true
    },
    async getData() {
      const params = {
        productionOrderId: this.id,
        scenarioFlag: 'productionProgressQueryPageWXWorkBench',
        pageNo: 1,
        pageSize: 500
      }
      const { status, data } = await this.$http('orderQuery/productionProgressQueryPage', params)
      if (!status || !data) {
        return false
      }

      this.isLoad = true
      this.listData = data.records ? data.records.reverse() : []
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
.progress {
  box-sizing: border-box;
  padding: 0 24rpx 24rpx;
  height: 100%;
  overflow: scroll;
  .content {
    position: relative;
    top: 2rpx;
    font-size: 24rpx;
  }
  .title {
    font-weight: bold;
  }
}
</style>
