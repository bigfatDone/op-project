<template>
  <!-- 需求变更 -->
  <view class="plan-alteration__table">
    <sl-scroll-list
      ref="scrollList"
      :customStyle="{ height: '100%' }"
      :list="dataList"
      :total="total"
      :loading="loading"
      @reachBottom="reachBottom"
    >
      <template slot="content" v-if="dataList.length">
        <view class="custom-table op-p-lg">
          <view class="custom-thead op-flex-y-center">
            <view class="custom-th op-text-center" style="width: 68rpx">序号</view>
            <view class="custom-th" style="width: 120rpx">空间</view>
            <view class="custom-th" style="width: 230rpx">需求内容</view>
            <view class="custom-th" style="width: 140rpx">是否实现</view>
            <view class="custom-th" style="width: 100rpx">详情</view>
          </view>
          <view class="op-flex-y-center custom-tbody" v-if="loading && loading !== 'loading' && !dataList.length">
            <view class="custom-td">暂无数据</view>
          </view>
          <view class="op-flex-y-center custom-tbody" v-for="(item, index) in dataList" :key="item.id">
            <view class="custom-td op-text-center" style="width: 68rpx">{{ index + 1 }}</view>
            <view class="custom-td op-nowrap" style="width: 120rpx">
              {{ item.showSpaceLabel && item.showSpaceLabel.length > 4 ? item.showSpaceLabel.slice(0, 4) : item.showSpaceLabel }}
            </view>
            <view class="custom-td op-nowrap" style="width: 230rpx">
              {{ item.remark && item.remark.length > 8 ? item.remark.slice(0, 8) : item.remark }}
            </view>
            <view class="custom-td" style="width: 140rpx">
              <view class="op-flex" v-if="item.realize === null">
                <view class="op-flex-xy-center">
                  <view style="color: #4378ff" @click="realizeChange(true, item)">是</view>
                  <view class="op-m-l-40" style="color: #4378ff" @click="realizeChange(false, item)">否</view>
                </view>
              </view>
              <view v-else>{{ item.realize ? '是' : '否' }}</view>
            </view>
            <view class="custom-td" style="width: 100rpx; color: #4378ff" @click="toDetail(item)">查看</view>
          </view>
        </view>
      </template>
    </sl-scroll-list>
  </view>
</template>

<script>
export default {
  data() {
    return {
      params: {
        serviceId: '',
        brand: '',
        category: '',
        source: '',
        spaceCode: '',
        pageNo: 1,
        pageSize: 10
      },
      dataList: [],
      total: 0,
      loading: ''
    }
  },
  methods: {
    async realizeChange(val, item) {
      const { status, message } = await this.$http('standardProcess/updateDemandChange', { id: item.id, realize: val })
      if (!status) {
        this.$Toast(message)
      }
      this.getList()
    },
    toDetail(item) {
      this.$storage.setItem('DEMAND_CHANGE_ITEM', item)
      this.$jumpTo({ name: 'plan-taskalteration-detail', params: {} })
    },
    async getList(pageNo = 1) {
      pageNo === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('standardProcess/getPlanAlteration', {
          ...this.params
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        if (!data.records.length) {
          this.dataList = []
        } else {
          const records = data.records.map((item) => {
            const spaceList = item.demandRecordDetailList || []
            return {
              ...item,
              showAll: false,
              spaceStr: spaceList.map(({ twoSpaceName }) => twoSpaceName).join('/'),
              showSpaceLabel: spaceList.map(({ twoSpaceName }) => twoSpaceName).join(',')
            }
          })
          if (pageNo === 1) {
            this.dataList = records
          } else {
            this.dataList = this.dataList.concat(records)
          }
        }
        this.total = data.total

        const detail = this.$storage.getItem('DEMAND_CHANGE_ITEM') || {}
        detail?.id &&
          this.dataList.forEach((item) => {
            if (detail && detail.id === item.id) {
              this.$storage.setItem('DEMAND_CHANGE_ITEM', item)
              uni.$emit('refresh_demand_detail')
            }
          })
      } catch (error) {
        throw new Error(error)
      }
    },
    reachBottom() {
      this.getList(this.params.pageNo + 1)
    }
  },
  onLoad(query) {
    this.params.serviceId = query.serviceId
    this.getList()
  }
}
</script>
<style lang="scss" scoped>
.plan-alteration__table {
  height: 100vh;
  overflow: hidden;
  .custom-thead {
    border-radius: 16rpx 16rpx 0 0;
    background: #fafafa;
    font-weight: 600;
    font-size: 24rpx;
    color: #111;
    line-height: 44rpx;
    border: 1rpx solid #f0f0f0;
  }
  .custom-th {
    padding: 24rpx 18rpx;
  }
  .custom-tbody {
    background: #fff;
    border-left: 1rpx solid #f0f0f0;
    border-right: 1rpx solid #f0f0f0;
  }
  .custom-td {
    padding: 24rpx 18rpx;
    font-weight: 400;
    font-size: 24rpx;
    color: #222;
    border-bottom: 1rpx solid #f0f0f0;
  }
}
</style>
