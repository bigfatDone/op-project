<template>
  <view class="op-login-container op-height-100">
    <u-navbar
      title="申请账号"
      leftIcon=" "
      :fixed="true"
      :placeholder="true"
      bgColor="transparent"
      :titleStyle="{ color: '#fff' }"
    ></u-navbar>
    <view class="op-login-bg op-m-b-lg">
      <view class="op-login-bg-left"></view>
      <view class="op-login-bg-right"></view>
    </view>
    <view>
      <view class="op-m-20">
        <view class="op-p-b-20 op-p-l-30">
          <u-text text="商场信息" color="#fff" :size="14"></u-text>
        </view>
        <view class="card op-p-20 op-bg-fff">
          <view class="op-flex op-flex-y-center">
            <view class="label">
              <u-text text="商场组织编码" color="#333" :size="14"></u-text>
            </view>
            <view class="op-flex-1 border-bottom">
              <u-input
                v-model="shopInfo.orgNo"
                :border="false"
                placeholder="请输入商场组织编码"
                input-align="right"
                :focus="calloutFocus"
                @blur="checkShop"
              />
            </view>
          </view>
          <view class="op-flex op-flex-y-center">
            <view class="label">
              <u-text text="商场名称" color="#333" :size="14"></u-text>
            </view>
            <view class="op-flex-1 border-bottom">
              <u-input
                v-model="shopInfo.orgName"
                :border="false"
                placeholder="填写组织编码后自动填写"
                input-align="right"
                :readonly="true"
              />
            </view>
          </view>
        </view>
      </view>
      <view class="op-m-20" v-if="showAccount">
        <view class="op-p-b-20 op-p-t-10 op-p-l-30">
          <u-text text="账号信息" color="#fff" :size="14"></u-text>
        </view>
        <view class="card op-p-20 op-bg-fff">
          <view class="op-flex op-flex-y-center" v-for="(account, index) in accountConfig" :key="index">
            <view class="label">
              <u-text :text="account.label" color="#333" :size="14"></u-text>
            </view>
            <view class="op-flex-1 op-flex op-flex-y-center border-bottom">
              <u-input
                v-model="accountInfo[account.key]"
                :border="false"
                :placeholder="account.placeholder"
                :type="account.type || 'text'"
                :readonly="account.readonly"
                input-align="right"
                @blur="(e) => inputBlur(e, account)"
              />
              <template v-if="account.key === 'code'">
                <div
                  @click="authenticationCodeSend"
                  :class="[
                    'authenticationCode',
                    countdown === 0 && 'authenticationCode_ready',
                    authenticationCodeSendDisabled && 'authenticationCode_disabled'
                  ]"
                >
                  {{ countdown === 0 ? '获取验证码' : countdown + 's后重新获取' }}
                </div>
              </template>
              <template v-if="account.type === 'select'">
                <div @click="openSheet(account)" class="authenticationCode authenticationCode_ready">选择</div>
              </template>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="foot op-p-x-40 op-bg-fff op-p-b-40" v-if="showAccount">
      <view class="op-p-b-30">
        <u-text text="提示：请确认商场组织编码无误，避免创建的客户归属其他商场。" color="#333" :size="14"></u-text>
      </view>

      <u-button type="info" text="申请账号" shape="circle" v-if="disabled"></u-button>
      <u-button type="primary" text="申请账号" shape="circle" @click="applyAccount" v-else></u-button>
    </view>

    <!-- 门店选择 -->
    <u-picker
      :visibleItemCount="7"
      :show="shopPicker"
      :columns="columns"
      :keyName="selectObj && selectObj.key === 'shopName' ? 'shopName' : 'label'"
      @confirm="checkedShop"
      @cancel="shopPicker = false"
      ref="belongTypeRef"
    ></u-picker>

    <!--申请账号弹框-->
    <u-modal :show="accountAnomaly.show" @confirm="handleAccountAnomaly" confirmText="我知道了">
      <view class="unregisteredDialog-content">
        <div class="tips">
          {{ accountAnomaly.msg }}
        </div>
      </view>
    </u-modal>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { convertToPinyin, catchChinese } from '@/pages-my/static/pinyinCode.js'
import { Alert } from '@/utils/dialog'

export default {
  data() {
    return {
      countdown: 0,
      authenticationCode: '',
      token: '',

      shopConfig: [
        // { label: '商场组织编码', placeholder: '请输入商场组织编码' },
        { label: '商场名称', placeholder: '填写组织编码后自动填写' }
      ],
      accountConfig: [
        { label: '姓名', placeholder: '请输入姓名', key: 'name' },
        { label: '手机号码', placeholder: '请输入手机号码', key: 'mobile', type: 'number', readonly: true },
        { label: '验证码', placeholder: '请输入验证码', key: 'code', type: 'number' },
        { label: '门店名称', placeholder: '请选择门店', key: 'shopName', type: 'select', readonly: true },
        { label: '岗位类型', placeholder: '请选择岗位类型', key: 'positionName', type: 'select', readonly: true }
      ],
      shopPicker: false,
      shopList: [],
      positionList: [],
      columns: [],
      selectObj: {},
      // 标注自动获取焦点
      calloutFocus: false,
      shopInfo: {
        orgId: '',
        orgNo: '',
        orgName: '',
        contactTel: ''
      },
      accountInfo: {
        mobile: '',
        name: '',
        account: '',
        code: '',
        shopId: '',
        shopName: '',
        positionId: '',
        positionName: '',
        accountNum: '',
        positionType: ''
      },
      showAccount: false,
      accountAnomaly: {
        show: false,
        msg: ''
      },
      query: {}
    }
  },
  computed: {
    ...mapGetters(['systemInfo', 'userInfo']),
    authenticationCodeSendDisabled() {
      const reg = /^1[3|4|5|6|7|8|9][0-9]\d{8}$/ //判断手机正则
      return !reg.test(this.accountInfo.mobile) // 手机号按照模板
    },
    disabled() {
      return (
        // this.accountInfo.name === '' || // 名字不为空
        !this.checkName(false) ||
        this.accountInfo.mobile === '' || // 手机不为空
        // this.accountInfo.code === '' || // 验证码不为空
        !(this.accountInfo.code.toString().length > 0 && this.accountInfo.code.toString().length > 5) || // 验证码不为空
        this.authenticationCodeSendDisabled ||
        this.accountInfo.shopName === '' || // 门店不为空
        this.accountInfo.positionName === '' //岗位不为空
      )
    }
  },
  methods: {
    // 发送验证码
    async authenticationCodeSend() {
      if (this.countdown > 0 || this.authenticationCodeSendDisabled) {
        return false
      }
      this.countdown = 60 // 阻止双重点击
      const { status } = await this.$http('common/sendSmsCode', {
        type: 'mobile', // 验证码类型
        userMobile: this.accountInfo.mobile // 手机号
      })
      if (status) {
        this.$Toast('验证码已发送!')
        // this.countdown = 60; // 提前
        const countdownNext = () =>
          setTimeout(() => {
            if (--this.countdown > 0) {
              countdownNext()
            }
          }, 1000)
        countdownNext()
      } else {
        this.countdown = 0
        this.$Toast('验证码发送失败!')
      }
    },
    // 选择岗位/门店
    openSheet(obj) {
      this.shopPicker = true
      this.selectObj = obj
      this.columns = obj.key === 'shopName' ? [this.shopList] : [this.positionList]
      if (this.columns.length) {
        const defaultIndex = this.columns[0].findIndex((x) => {
          if (obj.key === 'shopName') {
            return x.shopId === this.accountInfo.shopId
          } else {
            return x.id === this.accountInfo.positionId
          }
        })
        const index = defaultIndex === -1 ? [3] : [defaultIndex]
        this.$refs.belongTypeRef.setIndexs(index)
      }
    },
    checkedShop(e) {
      this.shopPicker = false
      console.log(this.selectObj, e)

      if (e.value?.length) {
        if (this.selectObj.key === 'shopName') {
          this.accountInfo.shopName = e.value[0].shopName
          this.accountInfo.shopId = e.value[0].shopId
        } else {
          this.accountInfo.positionName = e.value[0].label
          this.accountInfo.positionId = e.value[0].id
          this.accountInfo.positionType = e.value[0].value
        }
      }
    },
    // 获取门店数据
    async getShops() {
      const orgNo = this.shopInfo.orgNo
      if (!orgNo) {
        return false
      }
      uni.showLoading({ title: '数据加载中..' })
      this.shopList = []
      // 查询虚拟门店
      const { status, data } = await this.$http('common/getShopList', {
        orgNo
      })
      uni.hideLoading()
      if (status) {
        this.shopList = data
        if (data.length >= 4) {
          this.accountInfo.shopName = data[3] ? data[3].shopName : ''
          this.accountInfo.shopId = data[3] ? data[3].shopId : ''
        } else if (data.length > 0 && data.length < 4) {
          this.accountInfo.shopName = data[0] ? data[0].shopName : ''
          this.accountInfo.shopId = data[0] ? data[0].shopId : ''
        }
      }
    },
    //获取岗位类型
    async getPosition() {
      const { status, data } = await this.$http('common/getPositionList')
      if (status) {
        // const includesList1 = data['ROOT_MARKET_POST_TYPE'].filter((item) =>
        //   ['导购', '设计师', '店长', '部门经理', '老板'].includes(item.label)
        // )
        const unincludesList = data.filter((item) => !['导购', '设计师', '店长', '部门经理', '老板'].includes(item.label))
        const includesList = []
        includesList.push(this.findAssign('导购', data))
        includesList.push(this.findAssign('设计师', data))
        includesList.push(this.findAssign('店长', data))
        includesList.push(this.findAssign('部门经理', data))
        includesList.push(this.findAssign('老板', data))
        this.positionList = includesList.concat(unincludesList)
        this.accountInfo.positionName = this.positionList[0] ? this.positionList[0].label : ''
        this.accountInfo.positionId = this.positionList[0] ? this.positionList[0].id : ''
        this.accountInfo.positionType = this.positionList[0] ? this.positionList[0].value : ''
        console.log(this.findAssign('业务员', data))
      }
    },
    findAssign(label, list) {
      return list.find((item) => [label].includes(item.label))
    },
    // 检查姓名
    checkName(toast = true) {
      const nameRegex = new RegExp('^([\u4E00-\uFA29]|[\uE7C7-\uE7F3]|[a-zA-Z])([\u4E00-\uFA29]|[\uE7C7-\uE7F3]|[a-zA-Z0-9.]){1,20}$')
      const regStr =
        // eslint-disable-next-line max-len
        /[\uD83C|\uD83D|\uD83E][\uDC00-\uDFFF][\u200D|\uFE0F]|[\uD83C|\uD83D|\uD83E][\uDC00-\uDFFF]|[0-9|*|#]\uFE0F\u20E3|[0-9|#]\u20E3|[\u203C-\u3299]\uFE0F\u200D|[\u203C-\u3299]\uFE0F|[\u2122-\u2B55]|\u303D|[\A9|\AE]\u3030|\uA9|\uAE|\u3030/gi
      if (regStr.test(this.accountInfo.name)) {
        this.accountInfo.name = this.accountInfo.name.replace(regStr, '')
        if (toast) {
          Alert('姓名不能包含表情等内容，已自动移除')
        }
      }
      if (this.accountInfo.name.length < 2) {
        if (toast) {
          Alert('姓名需要不少于2个字')
        }
        return false
      }
      const bool = nameRegex.test(this.accountInfo.name)
      if (!bool) {
        if (toast) {
          Alert('姓名只能包括：中文、英文、数字和小数点，且首字母不能为数字')
        }
      }
      return bool
    },
    //中文转拼音
    async nameConvertToPinyin() {
      const chin = catchChinese(this.accountInfo.name)
      if (this.accountInfo.name) {
        this.accountInfo.account = chin ? convertToPinyin(chin) : this.accountInfo.name
        const orgNo = this.shopInfo.orgNo
        const defaultAccount = this.accountInfo.account
        const { status, data } = await this.$http('common/getValidAccount', { orgNo, defaultAccount }, { hasToast: false })
        this.accountInfo.accountNum = data
        console.log(777, status, data)
      }
    },
    inputBlur(e, obj) {
      if (obj.key === 'name') {
        this.checkName()
        this.nameConvertToPinyin()
      }
    },
    // 校验商场
    async checkShop() {
      // （1）商场组织编码不存在时，提示“商场组织编码不存在，请联系商场管理员”。
      // （2）商场组织编码存在，但商场状态为淘汰或拟淘汰时，提示“商场无正常的经营权，请联系商场管理员”。
      // （3）商场组织编码存在且商场状态为正常时，将商场名称带出，且账号信息、提示、按钮等内容，页面样式变为右侧页面。
      // （4）如果组织编码输入了S003116、S010430、S013412等直营商场，提示“该商场不允许申请，请联系商场管理员”。
      let message = ''
      if (this.shopInfo.orgNo) {
        uni.showLoading({ title: '正在校验商场编码..' })
        const orgNo = this.shopInfo.orgNo
        const { status, data } = await this.$http('common/judgeOrgNo', { orgNo }, { hasToast: false })
        uni.hideLoading()
        if (status) {
          this.shopInfo.orgName = data.orgName
          this.shopInfo.orgId = data.orgId
          this.shopInfo.contactTel = data.contactTel
          // 0=不存在,1=为正常,2=淘汰或拟淘汰,3=禁止申请
          if (data.status === 1) {
            this.showAccount = true
            this.getShops()
          } else if (data.status === 0) {
            this.showAccount = false
            message = '商场组织编码不存在，请联系商场管理员'
          } else if (data.status === 2) {
            this.showAccount = false
            message = '商场无正常的经营权，请联系商场管理员'
          } else if (data.status === 3) {
            this.showAccount = false
            message = '该商场不允许申请，请联系商场管理员'
          }
        }
      }
      if (message) {
        this.$Toast(message)
      }
    },
    // 申请账号
    async applyAccount() {
      uni.showLoading({ title: '正在申请账号..' })
      const shopId = this.accountInfo.shopId
      const positionType = this.accountInfo.positionType
      this.$http('common/getPositionId', { shopId, positionType }).then(async (res) => {
        console.log(res)
        const params = {
          name: this.accountInfo.name,
          mobile: this.accountInfo.mobile,
          authenticationCode: this.accountInfo.code,
          account: this.accountInfo.accountNum,
          positionId: '',
          // positionId: this.accountInfo.positionId,
          positionType: this.accountInfo.positionType,
          departmentId: this.accountInfo.shopId,
          orgId: this.shopInfo.orgId
        }
        if (res.status && res.data) {
          params.positionId = res.data
        }
        const { status, data, message } = await this.$http('common/addOrganizationalApproval', params, { hasToast: false })
        console.log(status, data)
        uni.hideLoading()
        if (status) {
          this.accountAnomaly.show = true
          this.accountAnomaly.msg = `温馨提示：您的账号申请已提交${this.shopInfo.orgName}给系统管理员(${this.shopInfo.contactTel})审核中，若急需使用请联系系统管理员审核`
        } else {
          this.$Toast(message)
        }
      })
    },
    handleAccountAnomaly() {
      this.accountAnomaly.show = false
    }
  },
  async onLoad(query) {
    this.query = query
    this.token = query.token
    this.getPosition()
    this.accountInfo.mobile = query?.phone
    setTimeout(() => {
      this.calloutFocus = true
    })
  }
}
</script>
<style>
page {
  background-color: #fff;
  height: 100%;
}
</style>
<style lang="scss" scoped>
.op-login {
  &-container {
    width: 100%;
    overflow: hidden;
    position: relative;
  }

  &-bg {
    position: absolute;
    width: 100%;
    height: 100vh;
    background-color: #4378ff;
    top: 0;
    left: 0;
    z-index: -1;
  }
  &-bg-left,
  &-bg-right {
    width: 720rpx;
    height: 720rpx;
    position: absolute;
    background: linear-gradient(to bottom, #fff 0%, transparent 100%);
    opacity: 0.4;
    border-radius: 100%;
  }
  &-bg-left {
    top: -420rpx;
    left: -420rpx;
  }
  &-bg-right {
    top: -360rpx;
    right: -360rpx;
  }
}

.authenticationCode {
  line-height: 60rpx;
  height: 60rpx;
  font-size: 24rpx;
  color: #666666;
  white-space: nowrap;
  &_disabled {
    opacity: 0.5;
  }
  &_ready {
    color: #4367ff;
  }
}

.foot {
  position: fixed;
  width: calc(100% - 80rpx);
  bottom: 0;
  padding-top: 60rpx;
  border-radius: 40rpx 40rpx 0 0;
}
.card {
  border-radius: 20rpx;
  .label {
    width: 200rpx;
  }
  .border-bottom {
    border-bottom: 1rpx solid #eee;
  }
}
</style>
