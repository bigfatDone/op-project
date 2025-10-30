<template>
  <div class="module-wrap" v-if="customerStatistic">
    <ContentCard title="客户明细" linkText="查看详情" @clickLink="jump(1)">
      <div class="op-m-t-lg op-flex" slot="body">
        <div class="data-item op-flex-1" @click="jump(0)">
          <div class="data-num">{{ customerStatistic.browseCount }}</div>
          <div class="data-name">活动访客</div>
        </div>
        <div class="data-item op-flex-1" @click="jump(1)">
          <div class="data-num">{{ customerStatistic.singUpCount }}</div>
          <div class="data-name">我的客户</div>
        </div>
        <!--        <div class="data-item op-flex-1" @click="jump(2)">-->
        <!--          <div class="data-num">0</div>-->
        <!--          <div class="data-name">推荐官客户</div>-->
        <!--        </div>-->
        <div class="data-item op-flex-1" @click="jump(3)">
          <div class="data-num">{{ customerStatistic.takeGuestsCount }}</div>
          <div class="data-name">线上带单</div>
        </div>
      </div>
    </ContentCard>
  </div>
</template>

<script>
import ContentCard from './ContentCard'
import { mapGetters } from 'vuex'

export default {
  components: {
    ContentCard
  },
  data() {
    return {
      customerStatistic: null
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo'])
  },
  methods: {
    async initData() {
      this.customerStatistic = null
      const { status, data, message } = await this.$http('activity/getStatistics', {
        userAccountId: this.activityUser.userActivityAccount.id,
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.customerStatistic = data
    },
    jump(currentTab) {
      this.$jumpTo({
        name: 'activity-admin-customerList',
        params: { currentTab }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.module-wrap {
  margin-bottom: 30rpx;
}
.data-item {
  text-align: center;
  .data-num {
    margin: 0 auto 17rpx;
    width: 87rpx;
    height: 87rpx;
    line-height: 87rpx;
    background: linear-gradient(-90deg, #f2e7da, #fbf4ea);
    box-shadow: 0px 3px 11px 0px rgba(178, 155, 124, 0.35);
    border-radius: 50%;
    font-size: 32rpx;
    color: #937650;
  }
  .data-name {
    font-size: 25rpx;
    color: #6a6a6a;
  }
}
</style>
