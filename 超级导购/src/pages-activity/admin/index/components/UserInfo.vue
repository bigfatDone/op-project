<template>
  <view class="op-flex module-wrap">
    <view class="op-m-r-lg" @click="toPersonalInfo">
      <u-avatar :src="handlePath(activityUser.avatar)" :default-url="defaultHead" size="120rpx"></u-avatar>
      <!-- <div class="text-center op-font-24">编辑</div> -->
    </view>
    <view class="op-flex-1">
      <view class="op-m-b-10">
        <span class="op-m-r-base op-font-18">{{ (activityUser.mtdsUser ? activityUser.mtdsName : activityUser.name) || '暂无' }}</span>
        <span class="op-font-32">{{ activityUser.mobile || '暂无' }}</span>
      </view>
      <view class="op-font-28 op-flex op-flex-items-center">
        {{ activityUser.businessOrgName || '暂无' }}
        <div v-if="roleName" class="role">
          <image :src="imgList[0]" class="role-icon" mode="widthFix" />
          {{ roleName }}
        </div>
        <!-- <img :src="imgList[0]" class="org-icon" mode="widthFix" /> -->
      </view>
      <div class="op-flex op-flex-between">
        <view class="op-font-28">商场编码：{{ activityUser.businessOrgNo || '暂无' }}</view>
        <u-button
          v-if="isAdmin"
          shape="circle"
          size="mini"
          :hair-line="false"
          :custom-style="{
            background: '#F19048',
            color: '#fff',
            border: 0,
            width: 'auto',
            'font-size': '24rpx'
          }"
          @click="toAddOrgManagerPage"
        >
          添加经管
        </u-button>
        <!-- <div v-if="activityUser.hasMultipleAccount" class="op-flex" @click="changeOrg">
          切换商场
          <div class="arrow-right-box">
            <u-icon name="arrow-right" color="#3C3C3C" size="28"></u-icon>
          </div>
        </div> -->
      </div>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
import { DEFAULT_HEAD } from '@/utils/_var'

const roleName = {
  SUPER_MANAGER: '超管',
  DATA_MANAGER: '数据管理员',
  admin: 'admin',
  ORG_MANAGER: '经销商管理员',
  DIANZHANG: '店长',
  DAOGOU: '员工',
  OTHER: '其他'
}
export default {
  data() {
    return {
      imgList: [handlePath('oppeinAI/32lovehome/promotionTools/brand/huangguan.png', 200, true)],
      defaultHead: DEFAULT_HEAD
    }
  },
  computed: {
    ...mapGetters(['activityUser']),
    roleName() {
      let name = roleName[this.activityUser.dataAuthorityRole] || ''
      if (this.activityUser.otherAuthorityRole === 'LIVE_MANAGER') {
        name = `${name}、直播小助理`
      }
      return name
    },
    isAdmin() {
      return ['SUPER_MANAGER'].includes(this.activityUser.dataAuthorityRole)
    }
  },
  methods: {
    handlePath,
    toPersonalInfo() {
      uni.navigateTo({
        url: '/pages/promotionTools/brand/mine/PersonalInfo'
      })
    },
    changeOrg() {
      uni.navigateTo({
        url: '/pages/promotionTools/brand/mine/ChangeOrg'
      })
    },
    toAddOrgManagerPage() {
      this.$jumpTo({ name: 'activity-admin-addOrgManager' })
    }
  }
}
</script>

<style lang="scss" scoped>
.module-wrap {
  margin-bottom: 30rpx;
  color: #fff;
  background: rgba(0, 0, 0, 0);
  .text-center {
    text-align: center;
  }
  .arrow-right-box {
    margin-left: 10rpx;
    padding-left: 8rpx;
    width: 44rpx;
    height: 44rpx;
    line-height: 44rpx;
    border-radius: 50%;
    text-align: center;
    background: #f8dab0;
  }
}
.org-icon {
  width: 85rpx;
  margin-left: 20rpx;
}
.role {
  position: relative;
  margin-left: 30rpx;
  padding: 0rpx 14rpx 0rpx 32rpx;
  background: linear-gradient(90deg, #fdebba, #e4bc8a);
  border-radius: 30rpx;
  font-size: 20rpx;
  color: #521b00;
  &-icon {
    position: absolute;
    left: -8px;
    bottom: 0px;
    width: 40rpx;
    height: 36rpx;
  }
}
</style>
