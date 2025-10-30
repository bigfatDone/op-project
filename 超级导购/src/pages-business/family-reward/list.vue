<template>
  <view class="family-reward-list">
    <sl-scroll-page :loading="loading" :list="dataList" :total="total" @reachBottom="reachBottom">
      <view slot="head">
        <view class="op-p-x-lg op-p-t-lg op-flex-xy-center search-content-box">
          <sl-drop-down-select
            title="状态"
            :list="statusList"
            @confirm="statusConfirm"
            v-model="params.auditStatus"
            class="op-flex op-p-r-10 status-box"
            v-if="!isSelect"
            titleSize="28"
            headBgColor="transparent"
          ></sl-drop-down-select>
          <!-- 搜索区域 -->
          <view class="op-flex-1 search-box">
            <sl-search
              v-model="params.searchKeyword"
              class="op-flex-1"
              placeholder="输入客户姓名/手机号搜索"
              padding="0"
              backgroundColor="#FFF"
              @onSearch="onSearch"
              @onClear="onSearch"
              :showAction="false"
              :clearabled="true"
            ></sl-search>
          </view>
        </view>
        <view class="op-flex op-flex-end" v-if="!isSelect && type !== 'proposal'">
          <view class="line-icon op-flex op-flex-y-center" @click="showTips = true">
            <text class="line-icon-text op-m-r-4">积分发放规则</text>
            <u-icon name="info-circle-fill" size="14" color="#ffc148"></u-icon>
          </view>
        </view>
      </view>
      <view slot="content" class="page-content op-p-lg">
        <view class="op-m-b-20 op-flex op-flex-y-center" v-for="(item, index) in dataList" :key="index" @click="jumpToDetail(item)">
          <view class="op-m-r-20 list-item-checkbox op-flex-xy-center" :class="{ active: chooseId === item.id }" v-if="isSelect">
            <u-icon name="checkbox-mark" color="#FFFFFF" v-if="chooseId === item.id"></u-icon>
          </view>

          <view class="op-flex op-flex-1 op-flex-y-center op-bg-fff list-item op-p-lg">
            <view class="avatar">
              <u-image width="110rpx" height="110rpx" mode="aspectFill" shape="circle" :lazyLoad="false" :src="avatarSrc"></u-image>
            </view>
            <view class="des op-flex-1">
              <view class="op-flex op-flex-between op-flex-y-center op-m-b-10">
                <view class="des-weight">{{ item.customerName || '' }}</view>
                <view class="des-weight">{{ item.customerTel || '' }}</view>
                <view class="des-status" :style="{ backgroundColor: statusMapBg[item.auditStatus] }">{{ item.auditStatusText || '' }}</view>
              </view>
              <view class="op-flex op-m-b-10 op-flex-start">
                <view style="margin: 6rpx 2rpx 0 0"><sl-icon name="weizhi1" color="#999" size="12"></sl-icon></view>
                <view>{{ (item.customerRegionText || '') + (item.customerAddress || '') }}</view>
              </view>
              <view>{{ formatDate(item.createDt, 'yyyy-MM-dd HH:mm:ss') || '' }}</view>
            </view>
          </view>
        </view>
      </view>
      <template slot="foot">
        <view v-if="isSelect">
          <!-- 底部操作区占位 -->
          <view class="safe-padding-bottom">
            <view class="op-choose-footer op-p-lg op-flex op-flex-between" v-if="dataList.length">
              <view class="op-choose-footer-btn btn-cancle" @click="handleCancle">取消</view>
              <view class="op-choose-footer-btn btn-confirm" @click="handlePostMessage">确定</view>
            </view>
          </view>
        </view>
      </template>
    </sl-scroll-page>
    <u-popup :show="showTips" mode="center" @close="showTips = false" round="12rpx" zIndex="999999" :safeAreaInsetBottom="false">
      <view class="tips_dialog">
        <!-- <view class="op-m-b-10">1. 商场（组织编码）内自然月累计达3户及以上通过审核的，才能下发积分（3户一起发放）。</view> -->
        <view>
          入户家访80元/户，设计提案PPT40/元/户（可后补），集团终审通过后通过系统下发对应金额的京东福粒，凭MTDS手机号对应发放京东福粒即可跳转京东商城消费。
        </view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { formatDate, asyncdDelay } from '@/utils/tools'
import { DEFAULT_HEAD } from '@/utils/_var'
import { mapGetters } from 'vuex'
export default {
  data() {
    return {
      params: {
        searchKeyword: '',
        pageNo: 1,
        pageSize: 20,
        auditStatus: ''
      },
      loading: '',
      dataList: [],
      showTips: false,
      avatarSrc: DEFAULT_HEAD,
      statusMapBg: {
        draft: '#b0b0b0',
        auditing: '#ffc148',
        init_pass: '#08822c',
        init_no_pass: '#ec646c',
        end_pass: '#08822c',
        end_no_pass: '#ec646c',
        // 兼容提案
        no_pass: '#ec646c',
        pass: '#08822c'
      },
      isSelect: false,
      chooseId: '',
      // 默认家访 proposal提案
      type: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    statusList() {
      if (this.type === 'proposal') {
        return [
          { label: '全部', value: '', checked: false },
          { label: '草稿', value: 'draft', checked: false },
          { label: '待审核', value: 'auditing', checked: false },
          { label: '审核通过', value: 'pass', checked: false },
          { label: '审核不通过', value: 'no_pass', checked: false }
        ]
      } else {
        return [
          { label: '全部', value: '', checked: false },
          { label: '草稿', value: 'draft', checked: false },
          { label: '待审核', value: 'auditing', checked: false },
          { label: '初审通过', value: 'init_pass', checked: false },
          { label: '初审不通过', value: 'init_no_pass', checked: false },
          { label: '终审通过', value: 'end_pass', checked: false },
          { label: '终审不通过', value: 'end_no_pass', checked: false }
        ]
      }
    }
  },
  methods: {
    formatDate,
    onSearch() {
      this.getRecords()
    },
    statusConfirm() {
      this.getRecords()
    },
    handleCancle() {
      uni.navigateBack({
        delta: 1
      })
    },
    // 点击确认发送消息
    async handlePostMessage() {
      const selectDataList = this.dataList.filter((d) => d.id === this.chooseId)
      if (!selectDataList.length) {
        this.$Toast('请选择数据')
        return
      }

      this.postMessageWxMp(selectDataList)

      await asyncdDelay(100)

      uni.navigateBack({
        delta: 1
      })
    },
    // 小程序下的通信
    postMessageWxMp(selectDataList) {
      uni.$emit('on-selector-family-reward', {
        selectDataList
      })
    },
    jumpToDetail(item) {
      if (this.isSelect) {
        this.chooseId = item.id
        return
      }
      let routerName = 'family-reward-index'
      if (this.type === 'proposal') {
        routerName = 'family-reward-proposal'
      }
      this.$jumpTo({
        name: routerName,
        params: {
          auditStatus: item.auditStatus,
          id: item.id
        }
      })
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getRecords(this.params.pageNo + 1)
      }
    },
    async getRecords(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      const { status, message, data } = await this.$http(
        `business/${this.type === 'proposal' ? 'proposalSelectPage' : 'homeVisitsSelectPage'}`,
        this.params
      )
      if (!status) {
        this.loading = 'error'
        return this.$Toast(message)
      }

      this.total = data.total
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loading = 'success'
    }
  },
  onLoad(query) {
    // 是否选择
    this.isSelect = !!(query?.isSelect === 'yes')
    // 默认家访 proposal提案
    this.type = query?.type || ''
    // 提案入口 选择商场家访记录
    if (this.isSelect) {
      this.params.auditStatusList = ['init_pass', 'end_pass', 'end_no_pass']
      this.params.orgId = this.userInfo.orgId
    } else if (this.type !== 'proposal') {
      // 家访记录 查我的记录
      this.params.creatorId = this.userInfo.id
    }
  },
  onShow() {
    this.getRecords()
  }
}
</script>
<style lang="scss" scoped>
.search-box {
  background: #fff;
  border-radius: 999rpx;
  box-sizing: content-box;
  overflow: hidden;
}

.line-icon {
  padding: 20rpx 20rpx 0;
  font-size: 22rpx;
  color: #ffc148;
  background: rgba(238, 255, 249, 0.2);
  .line-icon-text {
    margin-left: 8rpx;
  }
}
.page-content {
  color: #999;
  font-weight: 400;
  font-size: 24rpx;
  .list-item {
    box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.1);
    border-radius: 12rpx;
  }
  .avatar {
    margin-right: 20rpx;
  }
  .des-weight {
    font-size: 26rpx;
    font-weight: 600;
    color: #333;
  }
  .des-status {
    font-size: 22rpx;
    color: #fff;
    padding: 4rpx 14rpx;
    background-color: #08822c;
    margin-left: 40rpx;
    border-radius: 6rpx;
    white-space: nowrap;
  }
}
.tips_dialog {
  width: 600rpx;
  padding: 40rpx;
  font-size: 28rpx;
  color: #666666;
}

.list-item-checkbox {
  width: 36rpx;
  height: 36rpx;
  background-color: transparent;
  border: 1px solid #c8c9cc;
  border-radius: 100%;
  &.active {
    background-color: #4367ff;
    border-color: #4367ff;
  }
}
.op-choose-footer {
  text-align: center;
  &-btn {
    height: 66rpx;
    line-height: 66rpx;
    font-size: 25rpx;
    font-weight: 400;
    border-radius: 5rpx;
    width: 48%;
  }
  .btn-confirm {
    border-color: #4367ff;
    background-color: #4367ff;
    color: #ffffff;
  }
  .btn-cancle {
    border-color: #ffffff;
    background-color: #ffffff;
    color: #333333;
  }
}
</style>
