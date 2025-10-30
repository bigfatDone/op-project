<template>
  <view class="pages-price-package__cupboard-my-program">
    <sl-search v-model="params.searchText" @onSearch="handleSearch"></sl-search>
    <div class="last-update-date-panel op-flex-xy-center op-m-x-lg op-m-b-lg" @click="calendarShow = true">
      <text class="txt op-m-r-base">{{ lastUpdateTxt }}</text>
      <u-icon name="arrow-down" color="#2979ff" size="28rpx"></u-icon>
      <text v-if="params.startLastUpdateDt || params.endLastUpdateDt" class="txt link op-m-l-base" @click.stop="calendarClear">清除</text>
    </div>
    <u-calendar
      mode="range"
      showTitle="选择更新起止时间"
      :monthNum="7"
      :minDate="minDate"
      :maxDate="maxDate"
      :show="calendarShow"
      :allowSameDay="true"
      @confirm="calendarConfirm"
      :closeOnClickOverlay="true"
      @close="calendarShow = false"
    ></u-calendar>

    <sl-scroll-list
      listId="PackagePlanList"
      :list="dataList"
      :total="total"
      @reachBottom="reachBottom"
      :loading="loadStatus"
      ref="opScrollList"
    >
      <view class="package-plan-list op-m-x-lg" v-if="dataList.length" slot="content">
        <view v-for="(item, index) in dataList" :key="index" class="item op-p-lg op-m-b-base op-bg-fff" @click="gotoDetail(item)">
          <div class="op-m-b-sm op-flex op-flex-between">
            <div class="title">{{ item.planName }}</div>
            <div class="shared" v-if="item.shared">已分享</div>
          </div>
          <div class="desc op-flex-y-center" v-if="item.customerId || item.customerName || item.customerTel">
            <div class="icon-panel op-m-r-sm">
              <u-icon name="account-fill" size="28rpx" color="#666"></u-icon>
            </div>
            <text class="value op-m-r-sm">{{ item.customerName || '未填写' }}</text>
            <text class="value">{{ item.customerTel || '未填写' }}</text>
          </div>
          <div class="desc op-flex-y-center">
            <div class="icon-panel op-m-r-sm">
              <u-icon name="clock-fill" size="28rpx" color="#666"></u-icon>
            </div>
            <text class="label op-m-r-sm">更新时间：</text>
            <text class="value">{{ item.lastUpdateDt | formatDate('yyyy-MM-dd HH:mm:ss') }}</text>
          </div>
          <div class="desc op-flex-y-center">
            <div class="icon-panel op-m-r-sm">
              <u-icon name="rmb-circle-fill" size="28rpx" color="#666"></u-icon>
            </div>
            <text class="label op-m-r-sm">预估价：</text>
            <text class="value price">{{ item.price }}</text>
          </div>
          <div class="btns-panel op-m-t-sm op-flex op-flex-end">
            <!-- 目前只限制分享后，后续需要判断套餐是否下架 -->
            <div v-if="!item.shared" class="btn op-m-r-base" @click.stop="editItem(item)">编辑</div>
            <div v-if="!item.customerId" class="btn op-m-r-base" @click.stop="setItemRelation(item)">关联客户</div>
            <div class="btn" @click.stop="deleteItem(item)">删除</div>
          </div>
        </view>
      </view>
    </sl-scroll-list>
    <SubmitPopup ref="SubmitPopup" :placeholderName="nowItem ? aiPackageName[nowItem.packageId] : ''" @save="getDataList()"></SubmitPopup>
  </view>
</template>

<script>
import SubmitPopup from '@/pages-price-package/cupboard/shopping-cart/components/submit-popup'
import { Toast, Confirm } from '@/utils/dialog'
import { formatDate } from '@/utils/tools'

export default {
  components: {
    SubmitPopup
  },
  filters: {
    formatDate
  },
  data() {
    const now = new Date()
    return {
      minDate: formatDate(new Date(now.getFullYear(), now.getMonth() - 6, now.getDate()), 'yyyy-MM-dd'),
      maxDate: formatDate(now, 'yyyy-MM-dd'),
      calendarShow: false,
      loadStatus: '',
      params: {
        searchText: '',
        startLastUpdateDt: '',
        endLastUpdateDt: '',
        pageNo: 1,
        pageSize: 20
      },
      dataList: [],
      total: 0,
      nowItem: null, // 修改关联客户等信息时的临时存储
      aiPackageName: {
        '7233878387998066180': '13800方案套餐1'
      }
    }
  },
  computed: {
    lastUpdateTxt() {
      if (this.params.startLastUpdateDt || this.params.endLastUpdateDt) {
        return (
          '更新时间：' +
          formatDate(this.params.startLastUpdateDt) +
          '至' +
          (this.params.endLastUpdateDt ? formatDate(this.params.endLastUpdateDt) : '今')
        )
      }
      return '选择更新起止时间'
    }
  },
  methods: {
    // 输入框搜索 change
    handleSearch(val) {
      this.params.searchText = val || ''
      this.loadStatus = 'loadmore'
      this.dataList = []
      this.getDataList()
    },
    // 日期选择确定
    calendarConfirm(e) {
      console.log(e)
      this.params.startLastUpdateDt = new Date(e[0] + ' 00:00:00').getTime()
      this.params.endLastUpdateDt = new Date(e[e.length - 1] + ' 23:59:59').getTime()
      this.calendarShow = false
      this.getDataList()
    },
    calendarClear() {
      this.params.startLastUpdateDt = ''
      this.params.endLastUpdateDt = ''
      this.getDataList()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async getDataList(pageNo = 1) {
      if (this.loadStatus === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      this.loadStatus = 'loading'
      const { status, data } = await this.$http('pricePackage/selectPackagePlanPageOnCurrentUser', this.params)
      if (!status || !data) {
        this.loadStatus = 'error'
        return false
      }
      this.total = data.total
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loadStatus = 'success'
    },
    gotoDetail(item) {
      this.$jumpTo({
        name: 'cupboard-shopping-detail',
        params: {
          id: item.id
        }
      })
    },
    editItem(item) {
      this.$jumpTo({
        name: 'cupboard-package-detail',
        params: {
          id: item.id
        }
      })
    },
    setItemRelation(item) {
      this.nowItem = item
      const params = {
        planId: item.id, // 方案ID
        planName: item.planName, // 方案名
        customerId: item.customerId, // 关联客户ID/潜客ID
        customerType: item.customerType, // 客户/潜客
        customerTel: item.customerTel, // 客户电话
        customerName: item.customerName // 客户姓名
      }
      this.$refs.SubmitPopup.show('save', params)
    },
    deleteItem(item) {
      console.log('deleteItem', item)
      Confirm({
        content: '确认删除当前预算方案？请谨慎操作',
        confirm: async () => {
          const { status, message } = await this.$http('pricePackage/deletedPackagePlan', {
            planId: item.id,
            businessId: item.id,
            businessType: 'plan'
          })
          if (!status) {
            Toast(message || '删除失败')
          } else {
            this.getDataList()
          }
        }
      })
    }
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loadStatus = 'loadmore'
    this.dataList = []
    this.getDataList().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  onLoad() {
    this.$refs.opScrollList.initScroll()
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
.last-update-date-panel {
  background-color: #fff;
  border-radius: 8rpx;
  .txt {
    font-size: 28rpx;
    line-height: 3em;
    &.link {
      color: $u-type-primary;
      text-decoration: underline;
    }
  }
}
.package-plan-list .item {
  border-radius: 8rpx;
  .shared {
    color: $u-type-error;
    font-size: 24rpx;
  }
  .title {
    color: #333;
    font-weight: bold;
    font-size: 32rpx;
    line-height: 1.5em;
  }
  .desc {
    color: #666;
    font-size: 28rpx;
    line-height: 1.5em;

    .price {
      color: $u-type-warning;
    }
  }
  .btns-panel .btn {
    width: 150rpx;
    height: 50rpx;
    border-radius: 25rpx;
    line-height: 50rpx;
    font-size: 24rpx;
    text-align: center;
    background-color: $u-type-primary-light;
    color: $u-type-primary;
  }
}
</style>
