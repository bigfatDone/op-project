<template>
  <!-- 手机号登录的账号验证激活/解绑 -->
  <view>
    <div class="activation_tips">
      当前手机号码下存在未激活的账号,需激活才能正常登录。勾选需要激活的账号批量进行激活，未勾选则默认与手机号码解绑
    </div>
    <div class="activationMoblieList">
      <view v-for="(item, index) in activationMoblieList" :key="index" @click="handleSelect(item)">
        <view class="op-flex-y-center op-p-y-base">
          <sl-choose-icon :value="item.checked"></sl-choose-icon>
          <div class="label">
            <div class="name">
              <u-tag class="tag" v-if="item.isDefault" text="默认" type="warning" shape="circle" size="mini" />
              <span>{{ item.name }} {{ item.positionTypeName || item.positionName }}</span>
            </div>
            <div class="desc">{{ item.account }}@{{ item.orgNo }} {{ item.orgName }} {{ item.departmentName || item.shopName }}</div>
          </div>
        </view>
        <u-line color="#EAEAEA" v-if="index !== activationMoblieList.length - 1" />
      </view>
    </div>
    <div class="op-flex-y-center op-p-y-lg" @click="selectAllChange">
      <sl-choose-icon :value="checkAll"></sl-choose-icon>
      <text class="checkAll">勾选全部</text>
    </div>

    <div class="bottom-panel-placeholder safe-padding-bottom"></div>
    <div class="bottom-panel op-p-lg">
      <div class="safe-padding-bottom op-flex">
        <div class="btn" :class="[loading && 'disabled']" @click="submitClick">批量激活</div>
      </div>
    </div>

    <u-modal
      :show="confirmDialogShow"
      title="温馨提示"
      :show-cancel-button="true"
      @confirm="submit"
      :async-close="true"
      @close="confirmDialogShow = false"
      @cancel="confirmDialogShow = false"
    >
      <view class="confirm-panel">
        <div>
          激活的账号：
          <div v-for="item in activationMoblieListActive" :key="item.id">{{ item.account }}@{{ item.orgNo }}</div>
          <div v-if="activationMoblieListActive.length === 0">无</div>
        </div>
        <div>
          解绑的的账号：
          <div v-for="item in activationMoblieListRemove" :key="item.id">{{ item.account }}@{{ item.orgNo }}</div>
          <div v-if="activationMoblieListRemove.length === 0">无</div>
        </div>
        <div>
          激活的账号将会与该手机号码的账号绑定，后续修改手机号码时
          <span class="red">所有账号将一起修改</span>
          ，无法针对部分账号修改手机号码，
          <span class="red">解绑的账号将自动解绑</span>
          ，并清空手机号码，请确认是否激活。
        </div>
      </view>
    </u-modal>
  </view>
</template>
<script>
const invalidCodes = [
  '110001', // 未经过身份认证
  '110002', // 非法凭证
  '110003', // 该用户没有访问权限
  '110004', // 非法令牌
  '110005', // 令牌过期
  '110011', // 用户离职，该账号被锁定
  '110012', // 该账号被禁用
  '110013', // 该账号被踢出
  '430500' // C端票据无效，即需要重新登录
]
import { jumpTo } from '@/utils/uniapi'
import { mapActions } from 'vuex'
import { ACCESS_TOKEN } from '@/utils/_var'
export default {
  data() {
    return {
      pageInfo: { title: '' },
      isIndex: 'no',
      activationMoblieList: [],
      countdown: 0,
      userMobile: '',
      authenticationCode: '',
      loading: false,
      token: '',
      confirmDialogShow: false,
      checkAll: false,
      checkedIds: []
    }
  },
  computed: {
    activationMoblieListActive() {
      return this.activationMoblieList.filter((x) => x.checked === true)
    },
    activationMoblieListRemove() {
      return this.activationMoblieList.filter((x) => x.checked === false)
    },
    headerParams() {
      const headers = this.token
        ? {
            'Oauth2-AccessToken': this.token
          }
        : null
      return headers
    }
  },
  methods: {
    ...mapActions(['userInfoInit']),
    handleSelect(item) {
      item.checked = !item.checked
      this.$nextTick(function () {
        if (this.activationMoblieListActive.length === 0) {
          this.checkAll = false
        } else if (this.activationMoblieListActive.length === this.activationMoblieList.length) {
          this.checkAll = true
        }
      })
    },
    selectAllChange() {
      this.checkAll = !this.checkAll
      this.activationMoblieList.forEach((x) => (x.checked = this.checkAll))
    },
    submitClick() {
      if (this.activationMoblieList.length === 0 || this.loading) {
        return
      }
      console.log('submitClick')
      this.confirmDialogShow = true
    },
    async submit() {
      if (this.disabled || this.loading) {
        return false
      }
      this.loading = true
      // const mtdsInfo = this.$store.getters.getHybridAppData.mtdsInfo;
      this.confirmDialogShow = false
      const params = {
        activateIdList: this.activationMoblieListActive.map((x) => x.id),
        unboundIdList: this.activationMoblieListRemove.map((x) => x.id)
      }
      const { status, code, message } = await this.$http('user/getMobileInactivatedListSave', params, { headers: this.headerParams })
      if (status) {
        this.$Toast('您的账号已验证成功!')
        setTimeout(async () => {
          const access_token = this.$storage.getItem(ACCESS_TOKEN)
          if (access_token) {
            await this.userInfoInit()
          }
          // 强制跳转首页
          jumpTo({ name: 'home', type: 'reLaunch' })
        }, 2000)
        // uni.showModal({
        //   title: '温馨提示',
        //   content: '您的账号已验证成功，登录后即可处理业务！',
        //   confirmText: '去登录',
        //   showCancel: false,
        //   complete: async () => {
        //     const isFirstPage = getCurrentPages().length === 1
        //     if (isFirstPage) {
        //       uni.redirectTo({
        //         url: '/pages/login/index'
        //       })
        //     } else {
        //       this.$back()
        //     }
        //   }
        // })
      } else {
        const messageShow = invalidCodes.includes(code) ? '本次登录已失效' : message
        this.$Toast(messageShow)
      }
      this.loading = false
    },
    async initStart() {
      const { status, data, message } = await this.$http('user/getMobileLoginVerify', {}, { headers: this.headerParams })
      if (!status) {
        this.$Toast(message || '本次登录已失效', () => {
          this.$back()
        })
        return
      }
      const list = data || []
      this.activationMoblieList = list.map((x) => ({ ...x, checked: false }))
    }
  },
  async onLoad(query) {
    this.token = query.token
    this.initStart()
  }
}
</script>

<style lang="scss">
.activationMoblieList {
  background-color: #fff;
  width: 100%;
  .item {
    padding: 30rpx;
    position: relative;
    & + .item::before {
      content: '';
      display: block;
      position: absolute;
      top: 0;
      left: 30rpx;
      right: 0;
      height: 1rpx;
      background-color: #eee;
    }
  }
  .label {
    font-size: 28rpx;
    line-height: 48rpx;
  }
  .name {
    display: flex;
    align-items: center;
  }
  .desc {
    font-size: 24rpx;
    line-height: 48rpx;
  }
  .tag {
    margin-right: 10rpx;
  }
}
.checkAll {
  font-size: 28rpx;
}
.activation_tips {
  text-align: left;
  text-indent: 2em;
  color: red;
  font-size: 28rpx;
  line-height: 48rpx;
  padding: 10rpx 30rpx;
}
.personalData_btnplace {
  bottom: 0;
  padding: 32rpx;
  width: 750rpx;
  .btn {
    background: #ff8b15;
    color: #ffffff;
    border-radius: 7.5rpx;
    font-size: 30rpx;
    height: 80rpx;
    line-height: 80rpx;
    &:active {
      opacity: 0.5;
    }
    &[disabled] {
      opacity: 0.5 !important;
    }
  }
}
.confirm-panel {
  // padding: 20rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  text-indent: 2em;
}
.red {
  color: red;
}
.bottom-panel {
  background-color: #fff;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  &-placeholder {
    height: 148rpx;
  }
  .btn {
    flex: 1;
    height: 100rpx;
    line-height: 100rpx;
    background: #e89365;
    border-radius: 50rpx;
    color: #ffffff;
    font-size: 36rpx;
    font-family: PingFang SC;
    font-weight: 600;
    background: $main-color;
    text-align: center;
    &.disabled {
      opacity: 0.5;
    }
  }
}
</style>
