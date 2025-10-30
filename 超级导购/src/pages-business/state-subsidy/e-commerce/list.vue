<template>
  <div>
    <sl-scroll-page :loading="loading" :list="dataList" :total="total" @reachBottom="reachBottom">
      <template slot="head">
        <sl-search v-model="searchKeyword" clearabled placeholder="客户手机号码/客户姓名" @onSearch="onSearch()"></sl-search>
      </template>
      <template slot="content" v-if="dataList.length">
        <div class="list safe-padding-bottom op-p-x-lg op-p-b-lg">
          <div class="list-item" v-for="item in dataList" :key="item.id">
            <div class="cell">
              <div class="label">客户：</div>
              <div class="value">{{ item.customerName }}</div>
            </div>
            <view class="cell-line"></view>
            <div class="cell">
              <div class="label">手机号：</div>
              <div class="value">{{ item.customerTel }}</div>
            </div>
            <view class="cell-line"></view>
            <div class="cell">
              <div class="label">金额合计为：</div>
              <div class="value total">￥{{ getAmountThousands(item.totalAmount) }}</div>
            </div>
            <view class="cell-line"></view>
            <div class="cell">
              <div class="label">状态：</div>
              <div class="value">{{ getDictNameByValue('ROOT_MTDS_subsidy_order_status', item.status) }}</div>
            </div>
            <view class="cell-line"></view>
            <div class="cell">
              <div class="label">资料审核状态：</div>
              <div class="value">{{ item.purchaseOrderStatusName || '' }}</div>
            </div>
            <view class="cell-line"></view>
            <view class="op-flex op-flex-end">
              <div class="detail-btn op-m-r-lg" v-if="item.updateEnable" @click="handleUpdate(item)">重新登记</div>
              <div
                class="detail-btn op-m-r-lg"
                v-if="
                  checkPermission('remakeContract') &&
                  item.econtractSignStatus === 'sign_invalid' &&
                  (item.status === 'pay_success' || item.status === 'pay_todo')
                "
                @click="handleShare(item, 'resign')"
              >
                重签合同
              </div>
              <div
                class="detail-btn detail-btn-refund op-m-r-lg"
                v-if="checkPermission('invalidContract') && item.econtractInvalidEnable"
                @click="handleShare(item, 'cancellation')"
              >
                作废合同
              </div>
              <div class="detail-btn op-m-r-lg" @click="handleShare(item)" v-if="item.purchaseOrderStatusName === '总部审核通过'">
                转发给客户
              </div>
              <div class="detail-btn" @click="handleDetail(item)">查看明细</div>
            </view>
          </div>
          <view v-if="!dataList.length" class="op-p-lg detail__tips">暂无数据</view>
        </div>
      </template>
    </sl-scroll-page>
  </div>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { getAmountThousands, formatDate, isNumber } from '@/utils/tools'
import { stateSubsidyShare } from '../../static/stateSubsidy'
import { Alert } from '@/utils/dialog'

export default {
  data() {
    return {
      loading: 'nomore',
      searchKeyword: '',
      total: 0,
      dataList: [],
      params: {
        customerId: '',
        customerName: '',
        customerTel: '',
        orgId: '',
        isEcommerce: 1,
        pageNo: 1,
        pageSize: 20
      }
    }
  },
  computed: {
    ...mapGetters(['workPermissionsMapList', 'getDictNameByValue'])
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    checkPermission(p) {
      return !!this.workPermissionsMapList['sale-tool-frontend/subsidyActivities/' + p]
    },
    formatDate,
    getAmountThousands,
    // 获取补贴单列表
    async getSubsidyOrderList(pageNo = 1) {
      this.params.customerTel = ''
      this.params.customerName = ''
      if (this.searchKeyword) {
        if (isNumber(+this.searchKeyword) && this.searchKeyword.length === 11) {
          this.params.customerTel = this.searchKeyword
        } else {
          this.params.customerName = this.searchKeyword
        }
      }
      pageNo === 1 && (this.dataList = [])
      this.params.pageNo = pageNo

      this.loading = 'loading'
      const { status, data, message } = await this.$http('stateSubsidy/selectSubsidyOrderMarketPage', this.params)

      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '补贴单列表获取失败，请稍候重试')
        return
      }

      this.total = data.total
      this.loading = 'success'
      const list = data?.records || []
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
    },
    onSearch() {
      this.getSubsidyOrderList()
    },
    reachBottom() {
      if (this.total > this.dataList.length) {
        this.getSubsidyOrderList(this.params.pageNo + 1)
      }
    },
    handleDetail(item) {
      this.$jumpTo({ name: 'gb-ec-detail', params: { subsidyOrderId: item.id } })
    },
    /**
     * 处理分享事件
     * @param {Object} item - 被分享的项目，包含项目的信息
     * @param {string} type - 分享的类型，为空字符串时使用默认类型
     *  - type： cancellation 合同作废
     */
    handleShare(item, type = '') {
      if (type !== 'cancellation' && item?.customerInvalidStatus === 0) {
        Alert('当前客户为失效客户，请联系导购重新建档，重新发起签约支付链接')
        return
      }
      stateSubsidyShare({ subsidyOrderId: item.id, businessType: type }, true)
    },
    handleUpdate(item) {
      console.log(item, 111)

      this.$jumpTo({
        name: 'gb-ec',
        params: {
          id: item.id
        }
      })
    }
  },
  async onLoad() {
    await this.selectDictMapByCon({
      dictTypeList: ['ROOT_MTDS_subsidy_order_status', 'ROOT_MTDS_econtract_sign_status']
    })
    this.getSubsidyOrderList()
  }
}
</script>
<style>
page {
  background-color: #899ef6;
}
</style>
<style lang="scss" scoped>
.list {
  .detail__tips {
    padding: 100rpx 0;
    margin: 24rpx 24rpx 0;
    background: #ffffff;
    border-radius: 24rpx;
    font-size: 28rpx;
    color: #333;
    text-align: center;
  }
  .list-item {
    background: #fff;
    padding: 20rpx 24rpx;
    margin-bottom: 24rpx;
    border-radius: 16rpx;
    .cell {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16rpx 0;
      .label,
      .value {
        color: #333;
        font-size: 28rpx;
        font-weight: 400;
        &.total {
          color: #ff630a;
          font-weight: 600;
        }
      }
    }
    .cell-line {
      height: 1rpx;
      background: #f1f3f5;
    }
    .detail-btn {
      padding: 12rpx 24rpx;
      background: #4378ff;
      border-radius: 33rpx;
      font-weight: 400;
      font-size: 28rpx;
      color: #ffffff;
      text-align: center;
      margin-top: 20rpx;
    }
    .detail-btn-refund {
      background-color: #ff630a;
    }
  }
}
</style>
