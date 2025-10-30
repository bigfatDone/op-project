<template>
  <view>
    <view class="default op-flex op-m-x-30">
      <view>
        企业总人数：
        <text class="value">{{ companyPageStatistics.companyPeopleCount || 0 }}</text>
      </view>
      <view>
        ，未注册：
        <text class="value">{{ companyPageStatistics.companyNoAgreePeopleCount || 0 }}</text>
      </view>
    </view>
    <view>
      <sl-search
        v-model="params.searchKeyword"
        clearabled
        placeholder="部门名称/成员名称/手机号"
        @onSearch="onSearch"
        @onClear="onSearch"
      ></sl-search>
    </view>
    <view class="default op-flex op-m-x-30 op-m-b-lg">
      <view>
        累计带单：
        <text class="value">{{ thousandSeparation(companyPageStatistics.totalReportCustomerCount || 0) }}</text>
      </view>
      <view>
        ，累计佣金：
        <text class="value">{{ thousandSeparation(companyPageStatistics.settledTotalAmount || 0, 2) }}</text>
      </view>
    </view>
    <scroll-view scroll-y class="op-height-100" :style="{ height: swiperHeight }">
      <view class="content-item op-m-b-lg" v-for="(item, index) in dataList" :key="index" @click="toMemberInfo(item)">
        <view class="op-flex op-flex-between">
          <view class="op-flex op-flex-y-center">
            <view class="profile-box op-m-r-base">
              <view class="level-box">
                <LevelFlag :level="item.level"></LevelFlag>
              </view>
              <sl-image
                width="110rpx"
                height="110rpx"
                mode="aspectFit"
                radius="55"
                bg-color="#fff"
                :src="item.avatar || defaultHead"
              ></sl-image>
            </view>
            <view class="">
              <view class="name op-flex op-flex-y-center op-m-b-base">
                <view>{{ item.userName }}</view>
              </view>
              <view v-if="item.mobile" class="name op-flex op-flex-y-center op-m-b-base" @click.stop="handlePhoneCall(item.mobile)">
                <view class="name">{{ item.mobile }}</view>
              </view>
              <view class="default op-m-b-base">{{ positionMap[item.position] || '' }}</view>
              <view v-if="item.departmentParentName" class="default">{{ item.departmentParentName }}</view>
            </view>
          </view>
          <view class="statics op-flex op-flex-y-center op-flex-end">
            <view class="op-m-r-lg">
              <view class="value op-flex-x-center op-m-b-base">{{ thousandSeparation(item.totalReportCustomerCount) }}</view>
              <view class="default">累计带单</view>
            </view>
            <view>
              <view class="value op-flex-x-center op-m-b-base">¥ {{ thousandSeparation(item.settledTotalAmount, 2) }}</view>
              <view class="default">累计佣金</view>
            </view>
          </view>
        </view>
      </view>

      <u-empty v-if="!dataList.length" mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
    </scroll-view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { DEFAULT_HEAD } from '@/utils/_var'
import { makePhoneCall } from '@/utils/uniapi'
import { thousandSeparation } from '@/utils/tools'
import LevelFlag from './cooperate/components/LevelFlag.vue'

export default {
  components: {
    LevelFlag
  },
  props: {
    swiperHeight: {
      type: String,
      default: '500px'
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      loading: false,
      positionMap: {
        admin: '负责人',
        finance: '财务',
        salesman: '业务员',
        manager: '经理'
      },
      companyPageStatistics: {
        companyPeopleCount: 0,
        companyNoAgreePeopleCount: 0,
        totalReportCustomerCount: 0,
        settledTotalAmount: 0
      },
      params: {
        pageNo: 1,
        pageSize: 1000,
        companyId: '',
        departmentId: '',
        searchKeyword: '',
        pageSource: 'guideCompanyBrokerPage'
      },
      dataList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    thousandSeparation,
    onSearch() {
      this.getCompanyPageStatics()
      this.getList()
    },
    handlePhoneCall(mobile) {
      if (!mobile) {
        return
      }
      makePhoneCall(mobile)
    },
    toMemberInfo(item) {
      this.$jumpTo({
        name: 'broker-detail',
        params: {
          tagType: 'person',
          belongCompany: '1',
          brokerId: item.id,
          companyId: item.companyId,
          orgId: this?.userInfo?.orgId
        }
      })
    },
    async getCompanyPageStatics() {
      const { status, data, message } = await this.$http('broker/pageStatistics', {
        searchKeyword: this.params.searchKeyword,
        companyId: this.params.companyId
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.companyPageStatistics = data || {}
    },
    async getList() {
      if (!this.params.companyId) {
        return
      }
      await this.getCompanyPageStatics()
      try {
        this.loading = true
        const { status, data, message } = await this.$http('broker/companyBrokerPage', this.params)
        this.loading = false
        if (!status) {
          this.$Toast(message || '数据获取失败')
          return
        }
        const list = data?.records || []
        this.dataList = list
        this.total = data?.total || 0
      } catch (error) {
        this.loading = false
        console.error('数据获取失败', error)
      }
    },
    initStart(query) {
      this.params.companyId = query?.companyId || ''
      this.getList()
    }
  }
}
</script>
<style lang="scss" scoped>
.content-item {
  background: #fff;
  border-radius: 24rpx;
  padding: 24rpx 16rpx;
  .profile-box {
    position: relative;
    .level-box {
      position: absolute;
      top: -24rpx;
      left: 50%;
      z-index: 1;
      transform: translateX(-50%);
    }
  }
  .name {
    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 28rpx;
    color: #333333;
    letter-spacing: 0;
  }
  .statics {
    width: 280rpx;
  }
}
.default {
  font-family: PingFangSC-Regular;
  font-weight: 400;
  font-size: 24rpx;
  color: #666666;
  letter-spacing: 0;
}
.value {
  font-family: PingFangSC-Semibold;
  font-weight: 600;
  font-size: 28rpx;
  color: #d1ab64;
  letter-spacing: 0;
  text-align: center;
}
</style>
