<template>
  <!-- 滚动列表模块 -->
  <sl-scroll-page
    :list="dataList"
    :total="total"
    @reachBottom="reachBottom"
    :loading="loading"
    ref="opScrollList"
    :customStyle="scrollStyle"
  >
    <view class="op-case-content" slot="content">
      <view class="op-case-content-box">
        <u-checkbox-group v-model="checkedIdList" placement="column">
          <view class="service-list op-m-b-20" v-for="(item, index) in dataList" :key="index">
            <view class="service-list-checkbox">
              <u-checkbox activeColor="#4cd964" labelColor="white" :iconSize="22" :size="22" shape="circle" :name="item.id"></u-checkbox>
            </view>
            <view class="service-list-item">
              <Item :item="item" isChecked></Item>
            </view>
          </view>
        </u-checkbox-group>
      </view>
    </view>
    <view slot="foot" class="safe-bottom op-p-x-20">
      <u-button type="primary" shape="circle" @click="handleSubmit">确定</u-button>
    </view>
  </sl-scroll-page>
</template>
<script>
import { mapGetters } from 'vuex'
import { formatDate } from '@/utils/tools'
import Item from '@/pages-e-commerce/verification/components/item.vue'

export default {
  components: { Item },
  data() {
    return {
      loading: '',
      scrollStyle: {
        margin: '24rpx 24rpx 0',
        backgroundColor: '#f1f3f5',
        borderRadius: '12rpx'
      },
      total: 0,
      dataList: [{ id: 1 }],
      searchKeyword: '',
      params: {
        orderId: '',
        searchKeyword: '',
        pageSize: 10,
        pageNo: 1
      },
      checkOrderVal: '',
      checkedIdList: [],
      orderId: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo'])
  },
  methods: {
    formatDate: formatDate,

    // 重置搜索参数
    resetParams() {
      this.params = {
        orderId: this.orderId,
        searchKeyword: this.searchKeyword,
        pageSize: 10,
        pageNo: 1
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 输入框搜索 change
    onSearch() {
      this.loadStatus = 'loadmore'
      this.params.searchKeyword = this.searchKeyword
      this.getDataList()
    },
    // 初始化加载
    async initStart() {
      this.dataList = []
      await this.resetParams()
      await this.getDataList()
      this.$refs.opScrollList.initScroll()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      const { status, data, message } = await this.$http('customer/getECommercePage', this.params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'error'
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }

      this.loading = 'success'
      const list = data.records || []
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
    },
    // 下拉刷新触发对应组件的刷新事件
    pullDownRefresh() {
      this.dataList = []
      this.getDataList().finally(() => {
        uni.stopPullDownRefresh()
      })
    },
    handleSubmit() {
      const list = this.dataList.filter((e) => this.checkedIdList.includes(e.id))
      if (list.length === 0) {
        uni.showToast({ title: '请选择拍付订单', icon: 'none' })
        return
      }
      uni.$emit('chooseECommerceVerification', list)
      uni.navigateBack()
    }
  },
  onLoad(query) {
    this.loading = ''
    this.checkedIdList = query?.checkedIdList.split(',')
    this.orderId = query?.orderId
    this.initStart()
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.op-case-search {
  &-icon {
    font-size: 50rpx;
    font-weight: bold;
    color: #4367ff;
  }
}
.grid-box {
  background: #ffffff;
  border-radius: 16rpx;
  margin: 0 24rpx;
  padding: 32rpx 0 16rpx;
  position: relative;
  .grid-item {
    font-size: 26rpx;
    margin-bottom: 16rpx;
    span {
      vertical-align: top;
      display: inline-block;
      padding: 8rpx 20rpx;
      color: #666666;
    }
  }
  .grid-active {
    span {
      color: #ffffff;
      background: #4367ff;
      border-radius: 27rpx;
    }
  }
}
.op-case-content-box {
  overflow: hidden;
}
.op-choose-footer {
  padding: 25rpx;
  text-align: center;
  &-btn {
    color: #ffffff;
    border-color: #4367ff;
    background-color: #4367ff;
    height: 70rpx;
    line-height: 70rpx;
    font-size: 25rpx;
    font-weight: 400;
    border-radius: 5rpx;
  }
}
.search-box {
  background: #f1f3f5;
  border: 2rpx solid #c4d5ff;
  border-radius: 999rpx;
  box-sizing: content-box;
  overflow: hidden;
}
.search-btn {
  line-height: 1;
  padding: 20rpx 30rpx;
  background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
  border-radius: 999rpx;
  border: 4rpx solid #c4d5ff;
  font-size: 28rpx;
  font-weight: 400;
  color: #ffffff;
  text-align: center;
}
.card {
  // margin: 20rpx;
  border-radius: 20rpx;
  font-size: 28rpx;
  &-title {
    padding: 10rpx 0 20rpx 0;
    border-bottom: 1rpx solid #eee;
  }
  &-brand {
    border-radius: 8rpx;
    border: 1rpx solid #628efd;
    color: #628efd;
    font-size: 28rpx;
    width: 140rpx;
    text-align: center;
  }
  &-category {
    border-radius: 8rpx;
    border: 1rpx solid #f59a23;
    color: #f59a23;
    font-size: 28rpx;
    width: 140rpx;
    text-align: center;
  }
  &-status {
    color: #628efd;
  }
}
.service-list {
  background: #fff;
  border-radius: 12rpx;
  display: flex;
  &-checkbox {
    display: flex;
    width: 48rpx;
    padding-left: 10rpx;
    padding-top: 24rpx;
  }
  &-item {
    flex: 1;
  }
}
</style>
