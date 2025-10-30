<template>
  <div class="main">
    <u-tabs class="tabs" :list="tabList" :current="current" @change="tabChange"></u-tabs>
    <div class="content">
      <OpList :list="dataList" :total="total" :loading="loadStatus">
        <div v-for="(item, index) in dataList" :key="index" class="record">
          <div class="price-line u-flex u-row-between">
            <div>{{ item.creator }}</div>
            <div>￥{{ item.applyMoney }}</div>
          </div>
          <div class="status-line u-flex u-row-between">
            <div>{{ item.userMobile }}</div>
            <div
              :class="{
                green: item.applyStatus === 1,
                red: item.applyStatus === 2,
                bule: item.applyStatus === 3
              }"
            >
              {{ item.applyStatusName }}
            </div>
            <!-- 提现中 -->
            <!-- 提现失败 -->
          </div>
          <div class="date-line">
            <div>{{ item.applyTime }}</div>
          </div>
          <div class="info-line">
            <div v-if="item.applyStatus === 1">提现成功，请前往微信零钱查看</div>
            <div v-if="item.applyStatus === 3">提现中，今日提现人数过多，将在24小时内到账</div>
            <div v-if="item.applyStatus === 2">提现失败，已将收益返回至“可提现”金额中，请重新发起提现</div>
          </div>
        </div>
      </OpList>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import OpList from '../../../components/OpList.vue'

export default {
  components: {
    OpList
  },
  data() {
    return {
      total: 0,
      loadStatus: '',
      dataList: [],
      pageNo: 1,
      tabList: [
        { name: '全部' },
        { name: '提现成功', code: 'success', value: 1 },
        { name: '提现中', code: 'underway', value: 3 },
        { name: '提现失败', code: 'failed', value: 2 }
      ],
      current: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo'])
  },
  methods: {
    tabChange({ index }) {
      this.current = index
      this.getList()
    },
    async getList(pageNo = 1) {
      if (this.loadStatus === 'loading') {
        return false
      }
      this.loadStatus = 'loading'
      this.pageNo = pageNo
      const params = {
        pageNo,
        pageSize: 100,
        condition: {
          activityId: this.activityInfo.id,
          orgId: this.activityUser.businessOrgId,
          applyStatus: this.tabList[this.current].value
        }
      }
      const { status, data, message } = await this.$http('activity/promotion/getWithdrawList', params)
      if (!status) {
        this.loadStatus = 'error'
        message && this.$Toast(message)
        return
      }

      this.total = data.total
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loadStatus = 'success'
    }
  },
  onLoad(query) {
    if (query.type) {
      this.tabList.find((item, index) => {
        if (item.code === query.type) {
          this.current = index
          return true
        }
      })
    }
    this.getList()
  }
}
</script>

<style lang="scss" scoped>
.main {
  min-height: 100vh;
  background: #f5f5f5;
  .tabs {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
  }
  .content {
    padding: 110rpx 24rpx 24rpx;
    .record {
      margin-bottom: 24rpx;
      padding: 34rpx 24rpx;
      color: #333;
      background: #ffffff;
      border-radius: 16rpx;
      .price-line {
        padding-bottom: 24rpx;
        font-size: 36rpx;
        font-weight: bold;
      }
      .status-line {
        padding-bottom: 24rpx;
        font-size: 30rpx;
        .green {
          color: #37bb7c;
        }
        .bule {
          color: #6b94ff;
        }
        .red {
          color: #f26a57;
        }
      }
      .date-line {
        padding-bottom: 20rpx;
        font-size: 26rpx;
      }
      .info-line {
        font-size: 24rpx;
      }
      .date-line,
      .info-line {
        color: #666;
      }
    }
  }
}
</style>
