<template>
  <view class="pages-price-package__cupboard-my-program">
    <sl-search v-model="params.searchText" @onSearch="handleSearch" clearabled></sl-search>
    <div class="last-update-date-panel op-flex-y-center op-flex-between op-m-x-lg op-m-b-lg" @click="calendarShow = true">
      <view class="op-flex-xy-center op-p-l-lg">
        <sl-icon
          label="更新时间"
          labelPos="right"
          labelSize="25rpx"
          labelColor="#333"
          space="5"
          name="shaixuan"
          color="#666"
          size="14"
        ></sl-icon>
      </view>
      <view class="op-flex-xy-center date-content">
        <view class="date-text">{{ params.updateStartDt ? formatDate(params.updateStartDt) : '请选择开始时间' }}</view>
        <view class="op-p-x-20">至</view>
        <view class="date-text">{{ params.updateEndDt ? formatDate(params.updateEndDt) : '请选择结束时间' }}</view>
      </view>
      <view v-if="params.updateStartDt || params.updateEndDt" @click.stop="calendarClear" style="font-size: 24rpx; color: #333">清除</view>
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
            <div class="title">{{ item.name }}</div>
            <div class="shared" v-if="item.shared">已分享</div>
          </div>
          <div class="desc op-flex-y-center" v-if="item.customerId || item.customerName || item.customerTel">
            <div class="icon-panel op-m-r-sm">
              <u-icon name="account" size="28rpx" color="#666"></u-icon>
            </div>
            <text class="value op-m-r-sm">{{ item.customerName || '未填写' }}</text>
            <text class="value">{{ item.customerTel || '未填写' }}</text>
          </div>
          <div class="desc op-flex-y-center">
            <div class="icon-panel op-m-r-sm">
              <u-icon name="clock" size="28rpx" color="#666"></u-icon>
            </div>
            <text class="label op-m-r-sm">更新时间：</text>
            <text class="value">{{ item.lastUpdateDt | formatDate('yyyy-MM-dd HH:mm:ss') }}</text>
          </div>
          <div class="btns-panel op-m-t-sm op-flex op-flex-end">
            <div v-if="!item.shared" class="btn primary op-m-r-base" @click.stop="editPlanName(item)">修改方案名</div>
            <div v-if="!item.customerId" class="btn primary op-m-r-base" @click.stop="setItemRelation(item)">关联客户</div>
            <div class="btn" @click.stop="deleteItem(item)">删除</div>
          </div>
        </view>
      </view>
    </sl-scroll-list>
    <CustomPopup
      ref="customPopupRef"
      :placeholderName="nowItem ? nowItem.name : getPlaceholderName()"
      @save="customPopupConfirm()"
    ></CustomPopup>
  </view>
</template>

<script>
import CustomPopup from '../components/custom-popup'
import { Toast, Confirm } from '@/utils/dialog'
import { formatDate } from '@/utils/tools'

export default {
  components: {
    CustomPopup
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
        updateStartDt: '',
        updateEndDt: '',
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
      if (this.params.updateStartDt || this.params.updateEndDt) {
        return (
          '更新时间：' +
          formatDate(this.params.updateStartDt) +
          '至' +
          (this.params.updateEndDt ? formatDate(this.params.updateEndDt) : '今')
        )
      }
      return '选择更新起止时间'
    }
  },
  methods: {
    formatDate,
    getPlaceholderName() {
      const dateFlag = formatDate(new Date().getTime(), 'yyyy-MM-dd-HH-mm-ss')
      return '套餐方案' + dateFlag.replaceAll('-', '')
    },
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
      this.params.updateStartDt = new Date(e[0] + ' 00:00:00').getTime()
      this.params.updateEndDt = new Date(e[e.length - 1] + ' 23:59:59').getTime()
      this.calendarShow = false
      this.getDataList()
    },
    calendarClear() {
      this.params.updateStartDt = ''
      this.params.updateEndDt = ''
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
      const { status, data } = await this.$http('pricePackage/customPackageList', this.params)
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
        name: 'package-custom-detail',
        params: {
          packageId: this.customPackageId,
          instanceId: item.id
        }
      })
    },
    // customPopup回调
    customPopupConfirm(data) {
      console.log('data', this.$deepClone(data))
      const bussinessType = data?.bussinessType
      if (bussinessType === 'editPlanName') {
        this.editPlanNameSubmit(data)
      } else if (bussinessType === 'saveRelation') {
        this.setItemRelationSubmit(data)
      }
    },
    // 修改方案名称
    editPlanName(item) {
      this.nowItem = item
      const params = {
        planId: item.id, // 方案ID
        planName: item.name, // 方案名
        bussinessType: 'editPlanName'
      }
      this.$refs.customPopupRef.show('edit', params, { customerHide: true })
    },
    // 修改方案名称提交
    async editPlanNameSubmit(data) {
      const { planName, planId } = data
      const { status, message } = await this.$http(
        'pricePackage/customPackageSave',
        {
          name: planName,
          id: planId
        },
        {
          loading: '修改方案名称'
        }
      )
      if (!status) {
        this.$Toast(message || '修改方案名称失败')
        return
      }
      this.$Toast('方案名称修改成功')
      this.getDataList()
    },
    // 关联客户弹窗
    setItemRelation(item) {
      this.nowItem = item
      const params = {
        planId: item.id, // 方案ID
        planName: item.name, // 方案名
        customerId: item.customerId, // 关联客户ID/潜客ID
        customerTel: item.customerTel, // 客户电话
        customerName: item.customerName, // 客户姓名
        bussinessType: 'saveRelation'
      }
      this.$refs.customPopupRef.show('save', params)
    },
    // 关联客户提交
    async setItemRelationSubmit(data) {
      const { customerId, planId: instanceId } = data
      if (!customerId || !instanceId) {
        this.$Toast('客户关联失败')
        return
      }
      const { status, message } = await this.$http(
        'pricePackage/customPackageSaveRelation',
        {
          customerId,
          instanceId
        },
        { loading: true }
      )
      if (!status) {
        this.$Toast(message || '客户关联失败')
        return
      }
      this.$Toast('客户关联成功')
      this.getDataList()
    },
    deleteItem(item) {
      Confirm({
        content: '确认删除当前套餐方案？请谨慎操作',
        confirm: async () => {
          const { status, message } = await this.$http('pricePackage/customPackageDelete', {
            instanceId: item.id
          })
          if (!status) {
            Toast(message || '删除失败')
          } else {
            Toast('删除成功')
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
  .date-content {
    font-weight: 400;
    font-size: 24rpx;
    color: #333333;
  }
  .date-text {
    background: #fff;
    border-radius: 99rpx;
    padding: 16rpx 26rpx;
    color: #999;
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
    &.primary {
      background-color: $u-type-primary;
      color: #fff;
    }
  }
}
</style>
