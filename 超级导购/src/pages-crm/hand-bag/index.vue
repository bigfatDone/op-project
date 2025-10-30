<template>
  <view>
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList">
      <view slot="head">
        <sl-search
          placeholder="搜索项目名称"
          v-model="params.searchText"
          @onSearch="
            () => {
              getDataList()
            }
          "
          showAction
          clearabled
          backgroundColor="#f5f5f5"
          bgColor="#fff"
          class="op-case-search"
          ref="opSearchRef"
        ></sl-search>
      </view>
      <view v-if="dataList.length" slot="content">
        <view v-for="(item, index) in dataList" :key="index" class="install-housekeeper-list" @click="handleSelect(item)">
          <view class="checkbox-item op-flex-xy-center" :class="{ active: item.checked }">
            <u-icon v-if="item.checked" name="checkbox-mark" color="#FFFFFF"></u-icon>
          </view>
          <view class="op-flex-1">
            <view class="title">{{ item.projectName }}</view>
            <view class="cell">
              <text class="cell-title">初次交楼批次</text>
              <text class="cell-content">{{ item.houseFirstNum }}</text>
            </view>
            <view class="cell">
              <text class="cell-title">最近交楼批次</text>
              <text class="cell-content">{{ item.houseLastNum }}</text>
            </view>
            <view class="cell">
              <text class="cell-title">创建时间</text>
              <text class="cell-content">{{ $u.timeFormat(item.createDt, 'yyyy-mm-dd hh:MM:ss') }}</text>
            </view>
          </view>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
export default {
  data() {
    return {
      loading: '',
      params: {
        searchText: '', // 搜索文本
        projectName: '', // 项目名称
        no: '', // 报备号（报备项目号）
        projectStatusList: ['project_filled'], // 项目状态（报备进度）
        projectCompany: '', // 地产公司
        orgNo: '', // 所属商场编码
        beginReportDt: '', // 报备时间-开始
        endReportDt: '', // 报备时间-结束
        orgId: '', // 商场ID
        searchType: 'project_relation', // 查询业务类型
        pageNo: 0,
        pageSize: 10
      },
      total: 0, // 总条数
      dataList: [],
      enabled: true
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    onRefresh() {
      this.getDataList()
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 获取报备项目列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('customer/handbagProjectPage', this.params)
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        const list = (data.records || []).reduce((cur, next) => {
          cur.push({
            ...next,
            checked: false
          })
          return cur
        }, [])
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    },
    // 选择服务号
    async handleSelect(item) {
      this.$set(item, 'checked', !item.checked)
      uni.$emit('handBag', item)
      uni.showLoading()
      setTimeout(() => {
        uni.hideLoading()
        uni.navigateBack()
      }, 500)
    }
  },
  onShow() {
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
@import '../common/style.scss';
.install-housekeeper {
  &-list {
    display: flex;
    align-items: center;
    margin: 0 24rpx 24rpx;
    padding: 24rpx;
    box-sizing: border-box;
    background: #ffffff;
    border-radius: 16rpx;
    .title {
      font-size: 34rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 10rpx;
    }
    .cell {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 24rpx;
      font-weight: 400;
      color: #666;
      margin-top: 6rpx;
    }
  }
}
</style>
