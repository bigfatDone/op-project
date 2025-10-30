<template>
  <div class="main">
    <div class="card">
      <div class="title">
        <span>超级管理员</span>
        <div class="addBtn" @click="showAddManage = true">
          <u-icon name="plus" size="20" color="#ffffff"></u-icon>
          <span>添加超级管理员</span>
        </div>
      </div>
      <div class="list">
        <div class="item" v-for="(item, index) in list" :key="index">
          <span>{{ item }}</span>
          <span @click="deleteManager(index)">移除</span>
        </div>
      </div>
    </div>
    <div class="footer-wrap">
      <button class="footer-wrap-button" @click="save">确定</button>
    </div>
    <u-popup :show="showAddManage" mode="center" round="12" closeable @close="showAddManage = false">
      <div class="addManageDialog">
        <div class="title">添加经销商管理员</div>
        <div class="input-item">
          <span>手机号</span>
          <div>
            <u-input placeholder="请输入手机号" border="none" v-model="manageInfo.mobile" />
          </div>
        </div>
        <button class="addManageDialog-button" @click="confirmManage">确定</button>
      </div>
    </u-popup>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { checkMobile } from '../static/tools'
export default {
  name: 'SuperManagerList',
  components: {},
  data() {
    return {
      showAddManage: false,
      list: [],
      manageInfo: {
        mobile: ''
      }
    }
  },
  computed: {
    ...mapGetters(['activityDetailInfo']),
    activityDetail() {
      return this.activityDetailInfo
    }
  },
  onLoad() {
    this.list = this.activityDetail.activityAuthorityVo.superManagerUserList
  },
  methods: {
    confirmManage() {
      if (!this.manageInfo.mobile) {
        return this.$Toast('请先输入手机号')
      }
      if (!checkMobile(this.manageInfo.mobile)) {
        return this.$Toast('请输入合法手机号')
      }
      if (this.list.includes(this.manageInfo.mobile)) {
        return this.$Toast('请勿重复添加手机号')
      }
      this.list.push(this.manageInfo.mobile)
      this.showAddManage = false
    },
    deleteManager(index) {
      this.list.splice(index, 1)
    },
    save() {
      if (!this.list) {
        return this.$Toast('请添加超级管理员')
      }
      const activityDetail = JSON.parse(JSON.stringify(this.activityDetail))
      activityDetail.activityAuthorityVo.superManagerUserList = this.list
      this.$store.commit('setActivityDetail', activityDetail)
      uni.navigateBack()
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  background: #f5f5f5;
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24rpx;
  padding-bottom: 146rpx;
}
.card {
  background: #ffffff;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
  padding-bottom: 12rpx;
  .title {
    display: flex;
    justify-content: space-between;
    padding: 24rpx 24rpx 17rpx 24rpx;
    .tips {
      font-size: 24rpx;
      color: #333333;
      font-weight: normal;
    }
    .addBtn {
      width: 232rpx;
      height: 50rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24rpx;
      color: #ffffff;
      background: linear-gradient(90deg, #f9c37e 0%, #f19048 100%);
      border-radius: 8rpx;
      span {
        margin-left: 10rpx;
      }
    }
    > span {
      font-size: 36rpx;
      color: #333333;
      font-weight: bold;
    }
  }
}
.list {
  padding: 0 24rpx;
  .item {
    display: flex;
    justify-content: space-between;
    border: 1px solid #f19048;
    padding: 5rpx 15rpx;
    margin-bottom: 15rpx;
    > span:last-child {
      color: #999999;
    }
  }
}
.footer-wrap {
  background-color: #ffffff;
  width: 100%;
  position: fixed;
  bottom: 0;
  left: 0;
  display: flex;
  height: 146rpx;
  align-items: center;
  justify-content: center;
  z-index: 20;
  &-button {
    width: 339rpx;
    height: 98rpx;
    font-size: 36rpx;
    color: #ffffff;
    background-color: #f19048;
  }
}
.addManageDialog {
  width: 654rpx;
  .title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-top: 73rpx;
    padding-bottom: 48rpx;
  }
  .input-item {
    padding: 0 48rpx;
    margin-bottom: 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    span {
      font-size: 30rpx;
      color: #333333;
    }
    > div {
      width: 420rpx;
      height: 86rpx;
      border-radius: 43rpx;
      border: 1px solid #c2c2c2;
      display: flex;
      align-items: center;
      padding-left: 36rpx;
    }
  }
  &-button {
    width: 238rpx;
    height: 80rpx;
    font-size: 30rpx;
    color: #ffffff;
    background-color: #f19048;
    border-radius: 43rpx;
    margin: 48rpx 208rpx 76rpx 208rpx;
  }
}
</style>
