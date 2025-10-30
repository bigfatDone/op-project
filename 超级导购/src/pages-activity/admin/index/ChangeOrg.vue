<template>
  <div v-if="imgReady" class="wrap">
    <div class="user-info u-flex">
      <div class="u-m-r-26">
        <u-avatar :src="user.avatar || ''" size="120"></u-avatar>
      </div>
      <div class="u-flex-1">
        <div class="u-relative u-m-b-10">
          <span class="u-m-r-20 u-font-18">{{ (user.mtdsUser ? user.mtdsName : user.name) || '暂无' }}</span>
          <span class="u-font-16">{{ user.mobile || '暂无' }}</span>
        </div>
        <div class="u-font-14 u-flex">
          {{ user.businessOrgName || '暂无' }}
          <div class="role">
            <img :src="imgList[0]" class="role-icon" mode="widthFix" />
            {{ roleName }}
          </div>
        </div>
        <div class="u-flex u-row-between">
          <div class="u-font-14"
            >商场编码：{{ user.businessOrgNo || '暂无' }}</div
          >
        </div>
      </div>
    </div>
    <div class="tips-msg">您有多个mtds商场账号参与了{{activity.name}}活动，点击下方账号可切换到对应商场后台，进行客户信息查看及系统收款提现等操作。</div>
    <div class="list">
      <div class="card" v-for="(item, index) in list" :key="index" @click="changeOrg(item)">
        <div class="cell">
          <div class="label">组织编码</div>
          <div class="value">{{item.orgNo}}</div>
        </div>
        <div class="cell">
          <div class="label">账号</div>
          <div class="value">{{item.account || item.mobile}}</div>
        </div>
        <div class="cell">
          <div class="label">姓名</div>
          <div class="value">{{item.name}}</div>
        </div>
        <div class="cell">
          <div class="label">岗位</div>
          <div class="value">{{item.positionName}}</div>
        </div>
        <div class="change-btn">切换商场</div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/services/apis/index'
export default {
  computed: {
    user() {
      return this.$basic.user
    },
    activity() {
      return this.$basic.activity
    },
    roleName() {
      let name = this.$promotionTools.roleName[this.user.dataAuthorityRole]
      if (this.user.otherAuthorityRole === 'LIVE_MANAGER') {
        name = `${name}、直播小助理`
      }
      return name
    },
  },
  data() {
    return {
      imgList: ['huangguan.png'],
      imgReady: false,
      list: [],
    }
  },
  created() {
    this.$fission.setImgAddress('promotionTools/brand/', this.imgList)
    this.imgReady = true
    this.getList()
  },
  methods: {
    async getList() {
      const [err, res] = await this.$basic.axiosApiTo({
        url: api.brand.getActivityUserAccountList,
        params: {
          userAccountId: this.user.userAccountId
        },
      })
      if (!err) {
        this.list = res.data
      }
    },
    async changeOrg(item) {
      const [err, res] = await this.$basic.axiosApiTo({
        url: api.brand.switchAccount,
        params: {
          userAccountId: item.id
        },
      }, true)
      if (err) return this.$tools.errToast(err)
      if (!res || !res.data) return this.$tools.errToast('切换失败')
      const oldUserId = this.user.user.id
      this.user.user.id = res.data.userId
      const userInfo = await this.$basic.fetchUserBasicInfo(res.data.activityId)
      if (!userInfo) {
        this.user.user.id = oldUserId
        return this.$tools.errToast(err)
      }
      uni.navigateBack()
    },
  },
}
</script>

<style lang="scss" scoped>
.wrap {
  min-height: 100vh;
  background: #F2F3F5;
  .user-info {
    padding: 30rpx;
    background: #fff;
  }
  .role {
    position: relative;
    margin-left: 30rpx;
    padding: 0rpx 14rpx 0rpx 32rpx;
    background: linear-gradient(90deg, #FDEBBA, #E4BC8A);
    border-radius: 30rpx;
    font-size: 20rpx;
    color: #521B00;
    &-icon {
      position: absolute;
      left: -8px;
      bottom: 0px;
      width: 40rpx;
      height: 36rpx;
    }
  }
}
.tips-msg {
  padding: 20rpx;
}
.list{
  padding: 0 34rpx;
  overflow: auto;
  .card{
    padding: 49rpx 47rpx 32rpx 47rpx;
    border-radius: 30rpx;
    background: #ffffff;
    margin-bottom: 20rpx;
    .cell{
      display: flex;
      height: 63rpx;
      border-radius: 32rpx;
      background: #F1F1F1;
      align-items: center;
      margin-bottom: 11rpx;
      .label{
        width: 152rpx;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        margin-right: 27rpx;
        font-size: 28rpx;
      }
      .value{
        color: #5C5C5C;
        font-size: 31rpx;
      }
    }
    .change-btn{
      margin-top: 30rpx;
      width: 601rpx;
      height: 92rpx;
      background: linear-gradient(180deg,  #FF6F4E,#EA3E43);
      box-shadow: 0px 3px 15px 0px rgba(214,34,39,0.4900);
      border-radius: 52rpx;
      text-align: center;
      line-height: 92rpx;
      color: #ffffff;
      font-size: 36rpx;
      font-weight: bold;
    }
  }
}
</style>
