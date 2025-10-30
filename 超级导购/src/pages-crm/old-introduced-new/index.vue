<template>
  <view>
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList">
      <view slot="head">
        <sl-search
          placeholder="搜索完整手机号"
          v-model="params.customerTel"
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
              <text class="cell-title">电话</text>
              <text class="cell-content">{{ item.tel }}</text>
            </view>
            <view class="cell">
              <text class="cell-title">门店</text>
              <text class="cell-content">{{ item.shopName }}</text>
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
        customerName: '',
        customerTel: '',
        searchType: 'customerSelect',
        pageSize: 100,
        pageNo: 1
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
        const { status, data, message } = await this.$http('customer/oldIntroduceCustomerList', this.params)
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        const list = (data || []).reduce((cur, next) => {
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
      uni.$emit('oldIntroducedNew', item)
      uni.showLoading()
      setTimeout(() => {
        uni.hideLoading()
        uni.navigateBack()
      }, 500)
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../common/style.scss';
</style>
