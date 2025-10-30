<template>
  <view>
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList">
      <view slot="head">
        <view class="op-flex op-flex-xy-center">
          <view class="op-flex-1">
            <sl-search
              placeholder="请输入第三方推荐人姓名/手机号"
              v-model="params.searchText"
              @onSearch="
                () => {
                  getDataList()
                }
              "
              @onClear="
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
          <view class="op-flex op-flex-xy-center op-color-main add" @tap="gotoPage">
            <!-- <i class="add-icon">+</i> -->
            <u-icon name="plus" color="#4367FF" size="15" :bold="true"></u-icon>
            <span class="add-text">新建</span>
          </view>
        </view>
      </view>
      <view v-if="dataList.length" slot="content">
        <view v-for="(item, index) in dataList" :key="index" class="customer-common-list" @click="handleSelect(item, index)">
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
              <text class="cell-title">地址</text>
              <text class="cell-content">{{ item.regionName || '未填写' }}</text>
            </view>
            <view class="cell">
              <text class="cell-title">公司</text>
              <text class="cell-content">{{ item.companyName || '未填写' }}</text>
            </view>
            <view class="cell">
              <text class="cell-title">创建时间</text>
              <text class="cell-content">{{ $u.timeFormat(item.createDt, 'yyyy-mm-dd hh:MM:ss') }}</text>
            </view>
          </view>
        </view>
      </view>
      <view slot="foot">
        <view class="op-flex op-flex-xy-center op-p-lg">
          <u-button type="primary" @click="handleConfirm" shape="circle">确定</u-button>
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
        name: '',
        creator: '',
        searchText: '',
        auditResult: '',
        sord: 'desc',
        searchType: 'customerSelect',
        pageSize: 10,
        pageNo: 1
      },
      total: 0, // 总条数
      dataList: [],
      enabled: true,
      selectObj: null,
      beforeIndex: null
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo'])
  },
  methods: {
    gotoPage() {
      this.$jumpTo({
        name: 'third-party-recommend-add',
        params: {}
      })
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
        const { status, data, message } = await this.$http('customer/thirdRefererList', this.params)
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
    async handleSelect(item, index) {
      if (this.beforeIndex !== null && this.beforeIndex !== index) {
        this.dataList[this.beforeIndex].checked = false
      }
      this.$set(item, 'checked', !item.checked)
      this.selectObj = item.checked ? item : null
      this.beforeIndex = index
    },
    handleConfirm() {
      if (this.selectObj?.id) {
        uni.$emit('thirdPartyRecommend', this.selectObj)
        uni.showLoading()
        setTimeout(() => {
          uni.hideLoading()
          uni.navigateBack()
        }, 1000)
      } else {
        this.$Toast('请选择第三方推荐人！')
      }
    }
  },
  onLoad() {
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
@import '../common/style.scss';
.add {
  height: 68rpx;
  line-height: 68rpx;
  margin-right: 24rpx;
  background: #fff;
  border-radius: 50rpx;
  padding: 0 16rpx;
  &-icon {
    font-size: 50rpx;
    line-height: 54rpx;
  }
  &-text {
    padding-left: 6rpx;
    font-size: 30rpx;
  }
}
.safe-ios {
  padding-bottom: constant(safe-area-inset-bottom); /* 兼容 iOS < 11.2 */
  padding-bottom: env(safe-area-inset-bottom); /* 兼容 iOS >= 11.2 */
}
.title {
  font-weight: 600 !important;
}
</style>
