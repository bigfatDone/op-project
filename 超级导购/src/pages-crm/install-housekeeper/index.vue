<template>
  <view class="pages__install-housekeeper">
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList">
      <view v-if="dataList.length" class="content" slot="content">
        <view v-for="(item, index) in dataList" :key="index" class="customer-common-list" @click="handleSelect(item)">
          <view class="checkbox-item op-flex-xy-center" :class="{ active: item.checked }">
            <u-icon v-if="item.checked" name="checkbox-mark" color="#FFFFFF"></u-icon>
          </view>
          <view class="op-flex-1">
            <view class="title">{{ item.name }}</view>
            <view class="cell">
              <text class="cell-title">创建人</text>
              <text class="cell-content">{{ item.creator }}</text>
            </view>
            <view class="cell">
              <text class="cell-title">姓名</text>
              <text class="cell-content">{{ item.customerName }}</text>
            </view>
            <view class="cell">
              <text class="cell-title">电话</text>
              <text class="cell-content">{{ item.customerPhone }}</text>
            </view>
          </view>
        </view>
      </view>
      <view slot="foot">
        <view class="submit-box op-p-lg">
          <view class="submit-button" @click="handleCreate">新增</view>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>
<script>
import env from '@/utils/env'
import { objectToQuery } from '@/utils/tools'
import { mapGetters } from 'vuex'
export default {
  data() {
    return {
      loading: '',
      decorateCompanyName: '',
      params: {
        customerPhoneEq: '', // 客户联系电话
        pageNo: 1,
        pageSize: 100
      },
      urlParams: {
        phone: '',
        name: '',
        address: '',
        region: '',
        fromType: 'sale-mp'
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
        const { status, data, message } = await this.$http('customer/pageUnboundList', this.params)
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
    async handleSelect(item) {
      this.$set(item, 'checked', true)
      uni.$emit('zgjProjectDecorate', item)
      uni.showLoading()
      setTimeout(() => {
        uni.hideLoading()
        uni.navigateBack()
      }, 500)
    },
    handleCreate() {
      console.log(`${env.mdecorationUrl}/mtds-project-add${objectToQuery(this.urlParams)}`)
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${env.mdecorationUrl}/mtds-project-add?${objectToQuery(this.urlParams)}`),
          title: '新增项目',
          opCollectId: 'sale-tool-page-h5-add-project'
        }
      })
    }
  },
  onShow() {
    this.getDataList()
  },
  onLoad(query) {
    this.params.customerPhoneEq = query.phone || ''
    this.urlParams.phone = query.phone
    this.urlParams.name = query.name
    this.urlParams.address = query.address
    this.urlParams.region = query.region
  }
}
</script>

<style lang="scss" scoped>
@import '../common/style.scss';
.pages__install-housekeeper {
  .content {
    padding-top: 24rpx;
  }
}
</style>
