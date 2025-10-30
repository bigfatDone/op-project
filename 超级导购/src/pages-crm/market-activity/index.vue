<template>
  <view>
    <view class="customer-tabs">
      <u-transition :show="recordStatus">
        <view class="mask"></view>
      </u-transition>
      <view class="op-flex-1">
        <text class="tab" :class="{ active: !!tabsCurrent }" @click="changeTabs('1')">集团活动</text>
      </view>
      <view class="op-flex-1">
        <text class="tab" :class="{ active: !tabsCurrent }" @click="changeTabs('')">商场活动</text>
      </view>
    </view>
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" :topHeight="50" ref="opScrollList">
      <view slot="head">
        <sl-search
          placeholder="请输入活动名称"
          v-model="params.name"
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
        <view v-for="(item, index) in dataList" :key="index" class="customer-common-list" @click="handleSelect(item)">
          <view class="checkbox-item op-flex-xy-center" :class="{ active: item.checked }">
            <u-icon v-if="item.checked" name="checkbox-mark" color="#FFFFFF"></u-icon>
          </view>
          <view class="op-flex-1">
            <view class="title">{{ item.name }}</view>
            <view class="cell">
              <text class="cell-title">活动状态</text>
              <text class="cell-content">{{ item.status === 'valid' ? '有效' : '无效' }}</text>
            </view>
            <view class="cell">
              <text class="cell-title">开始时间</text>
              <text class="cell-content">{{ timeFormat(item.startDt) }}</text>
            </view>
            <view class="cell">
              <text class="cell-title">结束时间</text>
              <text class="cell-content">{{ timeFormat(item.endDt) }}</text>
            </view>
          </view>
        </view>
      </view>
      <view slot="foot">
        <view class="submit-box">
          <view class="submit-button" @click="handleCreate">确定</view>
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
      decorateCompanyName: '',
      tabsCurrent: '1',
      params: {
        orgId: '1',
        name: '', // 营销活动名称
        status: '', // 营销活动状态
        startDtS: '', // 营销活动开始时间的起始时间
        startDtE: '', // 营销活动开始时间的结束时间
        endDtS: '', // 营销活动截至时间的起始时间
        endDtE: '', // 营销活动截至时间的结束时间
        pageSize: 20,
        pageNo: 1,
        sord: 'asc'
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
    changeTabs(val) {
      this.tabsCurrent = val
      this.params.orgId = val
      this.getDataList(1)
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
        const { status, data, message } = await this.$http('customer/findValidActivity', this.params)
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
    },
    timeFormat(data, fmt = 'yyyy-mm-dd hh:MM:ss') {
      if (!data) {
        return ''
      }
      return this.$u.timeFormat(data, fmt)
    },
    handleCreate() {
      const selectList = this.dataList.filter((item) => {
        return item.checked
      })
      if (!selectList.length) {
        this.$Toast('请选择营销活动')
        return
      }
      uni.$emit('marketActivity', selectList)
      uni.showLoading()
      setTimeout(() => {
        uni.hideLoading()
        uni.navigateBack()
      }, 500)
    }
  },
  onShow() {
    this.getDataList()
  },
  onLoad(query) {}
}
</script>

<style lang="scss" scoped>
@import '../common/style.scss';
</style>
