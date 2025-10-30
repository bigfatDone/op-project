<template>
  <view class="op-my-account-container">
    <template v-if="accountList.length">
      <view class="account-item" :key="index" v-for="(item, index) in accountList" :class="{ active: isCurrentAccount(item.id) }">
        <view class="account-group">
          <view class="op-clear account-head">
            <text class="account-title">帐号：{{ item.no }}{{ isCurrentAccount(item.id) ? '(当前帐号)' : '' }}</text>
            <view class="op-right op-m-r-20" v-if="!isCurrentAccount(item.id)">
              <u-button
                @click="switchAccount(item.id)"
                text="切换帐号"
                size="mini"
                shape="circle"
                color="linear-gradient(to right, #4378FF 0%, #2F80ED 100%)"
              ></u-button>
            </view>
          </view>
          <u-cell-group>
            <u-cell>
              <view class="cell-title" slot="title">所属组织</view>
              <view class="cell-value" slot="value">
                {{ item.orgName }}
                <span class="op-font-20" v-if="item.orgNo">({{ item.orgNo }})</span>
              </view>
            </u-cell>
            <u-cell>
              <view class="cell-title" slot="title">姓名</view>
              <view class="cell-value" slot="value">{{ item.name }}</view>
            </u-cell>
            <u-cell>
              <view class="cell-title" slot="title">岗位</view>
              <view class="cell-value" slot="value">{{ item.positionName }}</view>
            </u-cell>
          </u-cell-group>
        </view>
      </view>
    </template>
    <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>

    <view class="op-p-x-20" v-if="zhdlRole">
      <u-button type="primary" text="使用账号登录" shape="circle" @click="$jumpTo({ name: 'my-account-login' })"></u-button>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { Toast, Confirm } from '@/utils/dialog'
import { mapActions } from 'vuex'
import { judgeRole } from '@/utils/tools'

export default {
  data() {
    return {
      accountList: [],
      query: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 是否存在账号登录权限
    zhdlRole() {
      return judgeRole('SALE-TOOL-GROUP-ZHDL')
    }
  },
  onLoad(query) {
    this.query = query
    this.getAccountList()
  },
  methods: {
    ...mapActions(['userInfoInit']),
    // 获取主用户下的所有账号
    async getAccountList() {
      try {
        const { status, data } = await this.$http('common/queryAccountPosition', {}, { loading: '获取账号列表' })
        if (!status) {
          return
        }
        const accountList = data || []
        accountList.forEach((item, index) => {
          if (this.isCurrentAccount(item.id)) {
            accountList.unshift(accountList.splice(index, 1)[0])
          }
        })
        this.accountList = accountList
      } catch (error) {
        console.error('getAccountList error', error)
        this.$hideLoading()
      }
    },
    // 判断是否当前登录账号
    isCurrentAccount(id) {
      return this?.userInfo?.id === id
    },
    // 切换账号
    async switchAccount(accountId) {
      if (!accountId) {
        Toast('所选账号ID不存在')
        return
      }

      Confirm({
        content: '是否确认切换帐号？',
        confirmText: '确定',
        confirm: async () => {
          try {
            const { status, message } = await this.$http('common/switchPosition', { id: accountId }, { loading: '正在切换账号...' })
            if (!status) {
              Toast(message || '账号切换失败')
              return
            }
            Toast('账号切换成功')
            this.$storage.removeItem('checkShowTipTime')
            const loginOptions = { isLogin: true }
            if (this.query && this.query.url) {
              loginOptions.loginPageParams = {
                url: this.query.url
              }
            }
            this.userInfoInit(loginOptions)
          } catch (error) {
            console.error('getDetail', error)
          }
        }
      })
    }
  }
}
</script>
<style>
page {
  background-color: #f5f5f5;
}
</style>
<style lang="scss" scoped>
.op-my-account-container {
  padding-top: 20rpx;
  padding-bottom: 20rpx;
  .account {
    &-item {
      background-color: #fff;
      margin-bottom: 20rpx;
      &.active {
        color: #4378ff;
        .cell-title,
        .cell-value {
          color: #4378ff;
        }
      }
    }
    &-head {
      padding: 20rpx 0;
    }
    &-title {
      padding: 20rpx 30rpx;
      font-weight: 500;
    }
  }
}
</style>
