<template>
  <view class="op-cooperate-item" v-if="item">
    <view class="cooperate-content op-flex-column" @click="jumpInfo(item)">
      <view class="cooperate-data op-flex op-flex-row">
        <view class="cooperate-avatar">
          <view class="level-box"><LevelFlag :level="item.level"></LevelFlag></view>
          <img class="cooperate-avatar-img" :src="handlePath(item.avatar) || defaultHead" />
        </view>
        <view class="cooperate-describe op-flex-1">
          <view class="op-flex op-flex-y-center op-p-b-10">
            <view class="op-flex-1 op-flex">
              <view class="cooperate-describe-name">{{ item.userName || '昵称' }}</view>
              <view class="cooperate-describe-phone cooperate-describe-text op-flex" @click.stop="handlePhoneCall(item.mobile)">
                <view class="customer-phone-icon op-flex-xy-center">
                  <u-icon name="phone-fill" color="#FFF" size="10"></u-icon>
                </view>
                {{ item.mobile || '暂无手机号' }}
              </view>
            </view>
            <view class="cooperate-status op-flex op-flex-wrap op-flex-end op-p-r-10" :class="{ cancel: item.status === 'canceled' }">
              {{ item.statusName }}
              <view v-if="item.daysDiff > 0">(已合作{{ item.daysDiff }}天)</view>
            </view>
          </view>

          <view class="op-flex op-flex-between">
            <view>
              <view class="cooperate-describe-text op-flex op-flex-row">
                渠道归属人
                <view class="op-m-l-sm">{{ item.orgInviterName || '暂无' }}</view>
              </view>
              <view class="cooperate-describe-text op-flex op-flex-row">
                合作时间
                <view class="op-m-l-sm">{{ formatDate(item.cooperationTime, 'yyyy-MM-dd') || '暂无' }}</view>
              </view>
            </view>
            <view class="cooperate-statistics op-flex-row">
              <view class="cooperate-statistics-order op-flex op-flex-column">
                <view class="number">{{ item.introductOrderCount || 0 }}</view>
                <view class="">累计带单</view>
              </view>
              <view class="cooperate-statistics-money op-flex op-flex-column">
                <view class="number">¥{{ item.commissionAmountTotal || 0 }}</view>
                <view class="">累计佣金</view>
              </view>
            </view>
          </view>

          <!-- <view class="cooperate-describe-text op-flex op-flex-row" v-if="item.daysDiff > 0">已合作{{ item.daysDiff }}天</view> -->
        </view>
        <!-- <view class="cooperate-statistics op-flex op-flex-column op-right" v-if="item.status">
            <view class="cooperate-status op-p-b-30" :class="{ cancel: item.status === 'canceled' }">
              {{ item.statusName }}
            </view>
            <view class="op-flex-row">
              <view class="cooperate-statistics-order op-flex op-flex-column">
                <view class="number">{{ item.introductOrderCount || 0 }}</view>
                <view class="">累计带单</view>
              </view>
              <view class="cooperate-statistics-money op-flex op-flex-column">
                <view class="number">¥{{ item.commissionAmountTotal || 0 }}</view>
                <view class="">累计佣金</view>
              </view>
            </view>
          </view> -->
      </view>
      <view class="cooperate-button op-flex-xy-center op-flex-between op-m-t-30" v-if="!isSelect">
        <template v-if="footerMenuList.length">
          <view
            v-for="(bitem, bindex) in footerMenuList"
            class="cooperate-button-item"
            :style="{ width: `calc(100% / ${footerMenuList.length} - 16rpx)` }"
            @click.stop="operate(bitem, item)"
            :key="bindex"
          >
            {{ bitem.name }}
          </view>
        </template>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { formatDate, asyncdDelay, handlePath } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'
import { DEFAULT_HEAD } from '@/utils/_var'
import { makePhoneCall } from '@/utils/uniapi'
import LevelFlag from './LevelFlag.vue'

export default {
  components: {
    LevelFlag
  },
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
    isSelect: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      buttonList: [
        {
          name: '查看详情',
          title: '查看详情',
          type: 'detail',
          permission: '',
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
          url: '',
          params: {
            id: ''
          }
        }
      ]
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    footerMenuList() {
      let list = []
      if (this.item.status === 'canceled' || this.item.status === 'cancel_confirming') {
        list = ['detail', 'set_commission']
      } else {
        list = ['detail', 'set_commission', 'cancel_cooperation']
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
    formatDate: formatDate,
    handlePath,
    handlePhoneCall(mobile) {
      if (this.isSelect) {
        return
      }
      makePhoneCall(mobile)
    },

    async jumpInfo(item) {
      if (this.isSelect) {
        return
      }
      this.$jumpTo({
        name: 'broker-detail',
        params: {
          cooperateId: this.item.id,
          brokerId: this.item.brokerId
        }
      })
    },
    async operate(bitem) {
      // （查看详情/设置佣金/取消合作）点击时触发
      // 触发订阅 新合伙人加入提醒  合伙人退出提醒 佣金规则修改提醒
      uni.requestSubscribeMessage({
        tmplIds: [
          'pg8V-UgbS6txosrfTfSybfNi_5P-JrO0sCJQpWtbOi8',
          '6NokPAO5cWGMO-2y2yQzQ6W-pAdjdTruyRs1xoCCdnY',
          'T3JfacNg8hzznbpAsB8K-YwOncIzYaeDNgJ9Fg377WU'
        ]
      })
      const params = {
        channelMode: this.item.channelMode,
        cooperateId: this.item.id,
        brokerId: this.item.brokerId,
        orgId: this?.userInfo?.orgId
      }
      if (bitem.type === 'cancel_cooperation') {
        Confirm({
          title: '温馨提示',
          content: '确认取消合作，中介将收到取消合作消息，中介确认后，取消生效，你将无法获得该中介报备客户，请谨慎操作！',
          confirm: async () => {
            this.handleCancelCooperation(params)
          }
        })
        return
      }
      this.$jumpTo({
        name: bitem.url,
        params: params
      })
    },

    // 取消合作
    async handleCancelCooperation(params) {
      const { status, message } = await this.$http('broker/cancelCooperation', params)
      if (!status) {
        this.$Toast(message || '操作失败')
        return
      }
      this.$Toast('取消成功！')
      await asyncdDelay(500)
      this.$emit('change')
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

  .cooperate-content {
    padding: 24rpx;
    .cooperate-head {
      padding: 20rpx 0;
      .address-text {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
      }
    }
    .cooperate-data {
      .cooperate-avatar {
        position: relative;
        padding-top: 6rpx;
        .level-box {
          position: absolute;
          top: -22rpx;
          left: 0;
        }
        .cooperate-avatar-img {
          width: 90rpx;
          height: 90rpx;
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
          max-width: 180rpx;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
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
        .cooperate-describe-phone {
          position: relative;
          z-index: 10;
        }
        .cooperate-describe-text {
          font-weight: 400;
          font-size: 24rpx;
          color: #666666;
          padding-top: 8rpx;
        }
        .customer-phone-icon {
          margin: 0 6rpx 0 12rpx;
          width: 30rpx;
          height: 30rpx;
          background-color: #06c285;
          border-radius: 30rpx;
          transform: rotateY(180deg);
        }
      }
      .cooperate-status {
        font-weight: 400;
        font-size: 24rpx;
        color: #4367ff;
        letter-spacing: 0;
        text-align: right;
      }
      .cancel {
        color: #999999;
      }
      .cooperate-statistics {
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
          padding-bottom: 8rpx;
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
    width: calc(100% / 3 - 16rpx);
    text-align: center;
    line-height: 64rpx;
    border: 1rpx solid #e5f0fd;
    background-color: #f6faff;
    border-radius: 32rpx;
  }
  .disabled {
    color: #96a7b5;
  }
}
</style>
