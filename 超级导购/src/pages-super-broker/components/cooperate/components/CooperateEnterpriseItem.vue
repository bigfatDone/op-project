<template>
  <view v-if="item" class="op-cooperate-item">
    <view class="cooperate-content op-flex-column op-p-y-lg">
      <view class="location op-flex op-flex-between op-p-b-lg op-p-x-lg">
        <view class="op-flex-y-center">
          <!-- <sl-icon
            :label="filterLocation('')"
            size="24rpx"
            color="#666666"
            labelPos="right"
            labelSize="28rpx"
            labelColor="#666"
            space="8"
            name="weizhi"
          ></sl-icon> -->
        </view>
        <view class="status op-flex-y-center" :class="item.status || ''">
          {{ statusMap[item.status || ''] }}
        </view>
      </view>
      <view class="cooperate-data op-m-y-lg op-p-x-lg">
        <view class="op-flex op-flex-row op-flex-between">
          <view class="op-flex">
            <view class="cooperate-avatar op-flex op-m-r-base">
              <img class="cooperate-avatar-img" :src="item.avatar || defaultLogo" />
            </view>
            <view class="cooperate-describe op-flex op-flex-column op-p-x-10 op-p-y-20">
              <text class="cooperate-describe-name">{{ item.companyName || '' }}</text>
              <view v-if="item.daysDiff > 0" class="cooperate-describe-text op-flex op-flex-row op-m-t-sm">
                已合作
                <view class="month-text op-p-x-sm">{{ item.daysDiff || '' }}</view>
                天
              </view>
              <view class="cooperate-describe-text op-flex op-flex-row op-m-t-sm">
                合作时间
                <view v-if="item.cooperationTime" class="phone-text op-m-l-10">{{ formatDate(item.cooperationTime, 'yyyy-MM-dd') }}</view>
                <view v-else class="op-color-999 op-m-l-base">暂无</view>
              </view>
              <view class="cooperate-describe-text op-flex op-flex-row op-m-t-sm" v-if="item.orgInviter">
                邀约人
                <view class="op-color-999 op-m-l-base">{{ item.orgInviter }}</view>
              </view>
            </view>
          </view>
          <view class="op-flex-column op-flex-xy-center">
            <view class="cooperate-statistics op-flex">
              <view class="cooperate-statistics-order op-flex-1 op-flex-column">
                <view class="number op-m-b-base">{{ item.totalReportCustomerCount || 0 }}</view>
                <view class="desc">累计带单</view>
              </view>
              <view class="cooperate-statistics-money op-flex-1 op-flex-column">
                <view class="number op-m-b-base">¥ {{ thousandSeparation(item.settledTotalAmount, 2) }}</view>
                <view class="desc">累计佣金</view>
              </view>
            </view>
            <view class="cooperate-statistics op-flex op-m-t-base">
              <view class="cooperate-statistics-order op-flex-1 op-flex-column">
                <view class="number op-m-b-base">{{ item.companyPeopleCount || 0 }}</view>
                <view class="desc">企业人数</view>
              </view>
              <view class="cooperate-statistics-money op-flex-1 op-flex-column">
                <view class="number op-m-b-base">{{ item.companyNoAgreePeopleCount || 0 }}</view>
                <view class="desc">未注册</view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="cooperate-button op-flex-xy-center op-p-x-base op-m-t-base">
        <view
          v-for="(btn, btnIndex) in footerMenuList"
          class="cooperate-button-item op-flex-1"
          :class="{ disabled: !btn.isHaveAuth, 'op-m-r-lg': btnIndex !== footerMenuList.length - 1 }"
          @click="operate(btn, item)"
          :key="btnIndex"
        >
          {{ btn.name }}
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate, thousandSeparation } from '@/utils/tools'
import { COMPANY_LOGO } from '@/utils/_var'
import { Confirm } from '@/utils/dialog'
import { makePhoneCall } from '@/utils/uniapi'
export default {
  props: {
    // 当前客户信息
    item: {
      type: Object,
      default: null
    },
    btnPermission: {
      type: Array,
      default: () => []
    },
    channelMode: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      defaultLogo: COMPANY_LOGO,
      buttonList: [
        {
          name: '查看详情',
          title: '查看详情',
          type: 'detail',
          permission: '',
          isHaveAuth: true,
          url: 'broker-detail',
          params: {
            id: ''
          }
        },
        {
          name: '设置佣金',
          title: '设置佣金',
          type: 'set_commission',
          permission: 'permission_broker_set_commission',
          isHaveAuth: true,
          url: 'cooperate-set-commission',
          params: {
            id: ''
          }
        },
        {
          name: '取消合作',
          title: '取消合作',
          type: 'cancel_cooperation',
          permission: 'permission_broker_cancel_cooperation',
          isHaveAuth: true,
          url: '',
          params: {
            id: ''
          }
        }
      ],
      statusMap: {
        cooperating: '合作中',
        cooperate_confirming: '申请合作待确认',
        canceled: '合作取消',
        cancel_confirming: '待确认取消合作'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    makePhoneCall,
    footerMenuList() {
      let list = []
      if (this.item.status === 'cooperating') {
        list = ['detail', 'set_commission', 'cancel_cooperation']
      } else {
        list = ['detail', 'set_commission']
      }

      let filterList = this.buttonList.filter((e) => list.includes(e.type))

      // 根据权限过滤按钮
      const btnPermission = this.btnPermission.map((e) => e.permission)
      filterList = filterList.filter((e) => !e.permission || btnPermission.includes(e.permission))
      return filterList
    }
  },
  mounted() {},
  methods: {
    ...mapActions(['getListMenuByAccount']),
    formatDate: formatDate,
    thousandSeparation: thousandSeparation,
    filterLocation(str) {
      if (!str) {
        return '中国'
      }
      const list = str.split('.')
      return list.length >= 3 ? list[2] : list.length >= 2 ? list[1] : list[0]
    },
    async operate(btn, item) {
      const params = {
        tagType: 'company',
        orgId: item.orgId,
        companyId: item.companyId,
        channelMode: this.channelMode
      }
      if (btn.type === 'cancel_cooperation') {
        Confirm({
          title: '温馨提示',
          content: '确认取消合作，合作企业/工作室将收到取消合作消息，合作企业/工作室确认后，取消生效，请谨慎操作！',
          confirm: async () => {
            const { status, message } = await this.$http('broker/cancelCooperation', {
              orgId: item.orgId,
              companyId: item.companyId
            })
            if (!status) {
              this.$Toast(message)
            }
            setTimeout(() => {
              this.$emit('update')
            }, 500)
          }
        })
        return
      }
      if (btn.type === 'detail') {
        params.belongCompany = '1'
      }
      this.$storage.setItem('BROKER_COMPANY_INFO', item)
      btn.url &&
        this.$jumpTo({
          name: btn.url,
          params: params
        })
    }
  }
}
</script>
<style lang="scss" scoped>
.op-cooperate-item {
  border-radius: 16rpx;
  background: #ffffff;
  overflow: hidden;
  position: relative;

  .location {
    border-bottom: 1rpx solid #eaeaea;
    .status {
      font-family: PingFangSC-Regular;
      font-size: 24rpx;
      font-weight: 400;
      text-align: right;
      letter-spacing: 0;
    }
    .cooperating {
      color: #11c787;
    }
    .cooperate_confirming {
      color: #ff880f;
    }
    .canceled,
    .cancel_confirming {
      color: #999999;
    }
  }

  .cooperate-content {
    /* padding: 24rpx; */
    .cooperate-head {
      padding: 20rpx 0;
      .address-text {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
      }
    }
    .cooperate-data {
      flex: 1;
      .cooperate-avatar {
        padding-top: 6rpx;
        .cooperate-avatar-img {
          width: 90rpx;
          height: 90rpx;
          background: #fff;
          border-radius: 8rpx;
        }
      }
      .cooperate-describe {
        padding-left: 14rpx;
        padding-top: 8rpx;
        .cooperate-describe-name {
          font-weight: 600;
          font-size: 34rpx;
          color: #333333;
          line-height: 1.5;
          position: relative;
          z-index: 1;
          &::after {
            content: '';
            position: absolute;
            width: 102rpx;
            height: 22rpx;
            background: linear-gradient(90deg, #d0ddff 0%, #ffffff 100%);
            border-radius: 11px;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: -1;
          }
        }
        .cooperate-describe-text {
          font-weight: 400;
          font-size: 24rpx;
          color: #666666;
          padding-top: 8rpx;
        }
      }
      .cooperate-statistics {
        width: 280rpx;
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
        padding-top: 8rpx;
        .cooperate-statistics-order {
          text-align: center;
          padding-right: 24rpx;
        }
        .cooperate-statistics-money {
          text-align: center;
        }
        .number {
          font-weight: 600;
          font-size: 28rpx;
          color: #d1ab64;
        }
        .desc {
          font-family: PingFangSC-Regular;
          font-weight: 400;
          font-size: 24rpx;
          color: #666666;
          letter-spacing: 0;
        }
      }
    }
  }
}

.cooperate-button {
  height: 64rpx;
  color: #4367ff;
  font-size: 26rpx;
  font-weight: 400;
  .cooperate-button-item {
    text-align: center;
    line-height: 64rpx;
    border: 1rpx solid #e5f0fd;
    background-color: #f6faff;
    border-radius: 32rpx;
  }
  .disabled {
    color: #96a7b5;
  }
  .marginX {
    margin: 0 16rpx;
  }
}
</style>
