<template>
  <div class="card">
    <div class="header">
      <u-avatar size="60" :src="item.businessUserAchievementUserInfoVO.wechatImage"></u-avatar>
      <div class="basic-info">
        <div class="first-row" @click="goDetail(item)">
          <div class="op-flex-y-center op-flex-1">
            <span class="name">
              {{ item.businessUserAchievementUserInfoVO.userName || item.businessUserAchievementUserInfoVO.userNickname }}
            </span>
            <CallPhoneNumber
              color="#2EC171"
              font-weight="bold"
              font-size="32rpx"
              :phone="item.businessUserAchievementUserInfoVO.userMobile"
            ></CallPhoneNumber>
            <sl-crm-tel-decrypt
              class="op-m-l-10"
              :tel="item.businessUserAchievementUserInfoVO.userMobile"
              :userAccountId="activityUser.userActivityAccount.id"
              :targetAccountId="item.businessUserAchievementUserInfoVO.userAccountId"
              type="promo"
              @telDecrypt="
                (tel) => {
                  $emit('telDecrypt', tel)
                }
              "
            ></sl-crm-tel-decrypt>
          </div>
          <span class="detail-text" v-if="hasDetailButton">
            详情
            <u-icon name="arrow-right" color="#999999"></u-icon>
          </span>
        </div>
        <template v-if="isOnline">
          <div class="cell">报名时间：{{ item.actionTime }}</div>
          <div class="cell">带单人：{{ item.businessUserAchievementUserInfoVO.belongUserNickname }}</div>
          <div class="cell">带单类型：{{ getBringOrderType(item.belongBrandCategoryUserRemark) }}</div>
          <div class="cell">
            带单人经营品牌：{{ getBrandCategoryNames(item.businessUserAchievementUserInfoVO.belongUserBrandCategoryList) }}
          </div>
        </template>
        <template v-else>
          <div class="cell">归属导购：{{ item.businessUserAchievementUserInfoVO.belongUserNickname }}</div>
          <div class="cell" v-if="item.businessUserAchievementUserInfoVO.belongCustomerUserNickname">
            报名来源：{{ item.businessUserAchievementUserInfoVO.belongCustomerUserNickname }}
          </div>
        </template>
      </div>
    </div>
    <div class="action-info">
      <div class="top">
        <span class="title">意向报名：</span>
        <span class="date">{{ item.actionTime }}</span>
      </div>
      <div class="brand-action" v-for="(value, index) in item.businessUserAchievementUserBrandCategoryTagInfoVOList" :key="index">
        <div class="brand">{{ value.brandName }}{{ value.categoryName }}</div>
        <div class="action-list">
          <span v-if="value.tagNames.length" class="action" v-for="(tag, i) in value.tagNames" :key="i">{{ tag }}</span>
          <span v-if="!value.tagNames.length" class="action gray">空</span>
        </div>
      </div>
      <div class="brand-action no-bg">
        <div class="brand">通用行为</div>
        <div class="action-list">
          <span class="action" v-if="item.commonTagNames.length" v-for="(tag, i) in item.commonTagNames" :key="i">{{ tag }}</span>
          <span v-if="!item.commonTagNames.length" class="action gray">空</span>
        </div>
      </div>
      <div class="remark" v-if="showRemark && item.signupRemark">备注：{{ item.signupRemark }}</div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import CallPhoneNumber from '@/pages-activity/components/CallPhoneNumber'
export default {
  name: 'CustomerCard',
  components: {
    CallPhoneNumber
  },
  props: {
    // 是否线上带单
    isOnline: {
      type: Boolean,
      default: false
    },
    hasDetailButton: {
      type: Boolean,
      default: true
    },
    item: {
      type: Object,
      default: null
    },
    showRemark: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    ...mapGetters(['activityUser']),
    getBrandCategoryNames(brandList) {
      return (brandList) => {
        const brandListArr = brandList.map((item) => `${item.brandName}${item.categoryName}`)
        return brandListArr && brandListArr.length ? brandListArr.join(',') : '暂无'
      }
    },
    getBringOrderType(remark) {
      return (remark) => {
        if (!remark) {
          return '暂无'
        }
        const reg = new RegExp('#action#', 'g')
        return remark.replace(reg, '')
      }
    }
  },
  methods: {
    goDetail(item) {
      this.$emit('clickDetail', item)
    }
  }
}
</script>

<style scoped lang="scss">
.card {
  background: #ffffff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  .header {
    display: flex;
    padding: 39rpx 30rpx 32rpx 30rpx;
    .basic-info {
      margin-left: 25rpx;
      display: flex;
      flex-direction: column;
      flex: 1;
      .first-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        > div:first-child {
          word-break: break-all;
        }
      }
      .detail-text {
        display: flex;
        color: #999999;
        font-size: 24rpx;
        flex-shrink: 0;
      }
      .cell {
        color: #6b6b6b;
        font-size: 25rpx;
        margin-top: 10rpx;
      }
      .name {
        font-size: 32rpx;
        font-weight: bold;
        margin-right: 20rpx;
      }
      .phone {
        color: #2ec171;
        font-weight: bold;
      }
    }
  }
  .action-info {
    margin: 0 23rpx;
    border-top: 1px solid #e5e5e5;
    padding-bottom: 23rpx;
    .top {
      padding-left: 22rpx;
      padding-top: 16rpx;
      padding-bottom: 26rpx;
      display: flex;
      justify-content: space-between;
      .title {
        color: #666666;
        font-size: 27rpx;
        font-weight: 600;
      }
      .date {
        font-size: 24rpx;
        color: #999999;
      }
    }
    .brand-action {
      background: #f9f9f9;
      border-radius: 10rpx;
      margin-bottom: 5rpx;
      display: flex;
      .action-list {
        flex: 1;
        flex-wrap: wrap;
        display: flex;
        .action {
          margin: 9rpx 4rpx;
          font-size: 25rpx;
          color: #ee8b43;
          background: #fdf3e5;
          border-radius: 25rpx;
          padding: 6rpx 22rpx;
        }
        .action.gray {
          color: #6b6b6b;
          background: #dadada;
        }
      }
      .brand {
        padding-top: 16rpx;
        padding-bottom: 16rpx;
        padding-left: 21rpx;
        margin-right: 5rpx;
        font-size: 25rpx;
        color: #6b6b6b;
      }
    }
    .no-bg {
      background: inherit !important;
    }
  }
}
.remark {
  font-size: 23rpx;
  color: #b6a48d;
  padding: 10rpx 21rpx;
}
</style>
