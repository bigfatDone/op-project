<template>
  <view>
    <view :style="{ height: swiperHeight, overflow: 'auto' }">
      <view class="form op-p-x-20 op-m-20 op-bg-fff">
        <u-form labelPosition="left" :model="params" ref="uForm" :labelStyle="labelStyle">
          <u-form-item
            v-for="(cell, cellIndex) in cellConfigList"
            :label="cell.title"
            :key="cell.key"
            :borderBottom="cellIndex !== cellConfigList.length - 1"
            labelWidth="75"
            @click="open(cell)"
            :required="cell.required"
            :style="{ 'margin-left': cell.required ? '10px' : '0' }"
          >
            <template v-if="cell.type == 'input'">
              <u--input
                v-model="params[cell.key]"
                border="none"
                :placeholder="`请输入${cell.placeholder ? cell.placeholder : cell.title}`"
                inputAlign="right"
                :maxlength="cell.maxlength || '-1'"
                :customStyle="{ paddingRight: '6rpx' }"
                :type="cell.format || 'text'"
              ></u--input>
            </template>
            <template v-else-if="cell.type == 'radio'">
              <view class="op-text-right">
                <view class="radio">
                  <u-radio-group v-model="params[cell.key]">
                    <u-radio v-for="(item, index) in sexDic" :key="index" :name="item.value">
                      <view :class="{ 'op-m-r-20': index === 0 }">{{ item.label }}</view>
                    </u-radio>
                  </u-radio-group>
                </view>
              </view>
            </template>
            <template v-else-if="cell.type == 'select'">
              <view class="op-flex op-flex-end">
                <view class="op-flex-1 op-text-right" v-show="selectedCity">
                  <sl-select-city
                    :selectLevel="4"
                    :tipText="`请选择${cell.title}`"
                    :placeholder="`请选择${cell.title}`"
                    @confirmCityData="(e) => cityChange(e)"
                    ref="opSelectCity"
                  />
                </view>
                <span class="gray op-p-l-20 op-text-right" v-show="!selectedCity">{{ `请选择${cell.title}` }}</span>
                <u-icon name="arrow-right" color="#c0c4cc"></u-icon>
              </view>
            </template>
            <template v-else-if="cell.type == 'time'">
              <view class="op-flex op-flex-end">
                <u--input
                  v-model="params[cell.key]"
                  disabled
                  disabledColor="#ffffff"
                  :placeholder="`请选择${cell.title}`"
                  border="none"
                  inputAlign="right"
                  v-if="!params[cell.key]"
                ></u--input>
                <view v-else class="op-text-right">{{ $u.timeFormat(params[cell.key], 'yyyy-mm-dd') }}</view>
                <u-icon name="arrow-right" color="#c0c4cc"></u-icon>
              </view>
            </template>
            <template v-else-if="cell.type == 'file'">
              <sl-upload
                :value="params[cell.key]"
                :width="60"
                :height="60"
                @input="(e) => uploadChange(e, cell.key)"
                maxCount="20"
              ></sl-upload>
            </template>
          </u-form-item>
        </u-form>
      </view>

      <view class="form op-p-t-20 op-p-x-20 op-m-t-20 op-m-x-20 op-bg-fff">
        <view class="op-flex">
          <view class="attach">
            <u-icon name="attach" color="#fff" size="20" :customStyle="{ padding: '4rpx 0 0 6rpx' }"></u-icon>
          </view>
          <u-text text="附件" :size="15" bold></u-text>
        </view>
        <view class="op-p-t-20">
          <sl-upload
            :value="params.fpAttachmentAddCmds"
            :width="70"
            :height="70"
            @input="(e) => uploadChange(e, 'fpAttachmentAddCmds')"
            maxCount="20"
          ></sl-upload>
        </view>
      </view>

      <view class="foot" :class="systemInfo.osName === 'ios' ? 'safe-ios' : 'op-p-b-20'">
        <u-button @click="submit" type="primary" shape="circle">提交</u-button>
      </view>

      <u-datetime-picker
        v-if="showDatetimePicker"
        :show="showDatetimePicker"
        v-model="defalTime"
        :closeOnClickOverlay="true"
        @close="showDatetimePicker = false"
        @cancel="showDatetimePicker = false"
        @confirm="dateTimeConfirm"
        mode="date"
      ></u-datetime-picker>
    </view>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { asyncdDelay } from '@/utils/tools'
export default {
  data() {
    return {
      swiperHeight: 'calc(100vh - 75px)',
      params: {
        auditUsers: '',
        auditUserIds: '',
        id: '',
        name: '', // 姓名
        sex: '', // 性别
        tel: '', // 电话
        qq: '', // qq
        companyName: '', // 公司名称
        position: '', // 岗位
        region: '', // 地址
        address: '', // 详细地址
        bankAccount: '', // 银行账号
        bank: '', // 开户行
        bankName: '', // 账号名称
        startPeriod: '', // 生效开始时间
        endPeriod: '', //  生效结束时间
        remark: '', //  备注
        fpAttachmentAddCmds: [] // 附件
      },
      cellConfigList: [
        { title: '姓名', type: 'input', key: 'name', required: true },
        { title: '性别', type: 'radio', key: 'sex', required: true },
        { title: '手机号码', type: 'input', key: 'tel', required: true, maxlength: 11, format: 'number' },
        { title: 'QQ号', type: 'input', key: 'qq', maxlength: 15 },
        { title: '公司名称', type: 'input', key: 'companyName', maxlength: 15 },
        { title: '岗位', type: 'input', key: 'position', maxlength: 15 },
        { title: '所在地区', type: 'select', key: 'region' },

        { title: '详细地址', type: 'input', key: 'address', maxlength: 300, placeholder: '小区、楼栋等消息' },
        { title: '银行帐号', type: 'input', key: 'bankAccount', maxlength: 20 },
        { title: '开户行', type: 'input', key: 'bank', maxlength: 20 },
        { title: '账户名称', type: 'input', key: 'bankName', maxlength: 20 },

        { title: '生效时间', type: 'time', key: 'startPeriod' },
        { title: '结束时间', type: 'time', key: 'endPeriod' },
        { title: '备注', type: 'input', key: 'remark', maxlength: 100 }
        // { title: '附件上传', type: 'file', key: 'fpAttachmentAddCmds' }
      ],
      sexDic: [],
      showDatetimePicker: false,
      pickerKey: '',
      selectedCity: '',
      labelStyle: {
        // fontSize: '15px',
        // fontWeight: '600'
      },
      defalTime: new Date().getTime()
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo'])
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    // 初始化窗口高度。
    async initSwiperHeight(retryTimes = 0) {
      const eleBottom = uni.createSelectorQuery().in(this).select('.foot')
      if (!eleBottom) {
        // 如没有找到元素，0.2秒后重试，最多重试3次
        if (retryTimes >= 3) {
          return
        }
        setTimeout(() => {
          this.initSwiperHeight(retryTimes + 1)
        }, 200)
        return
      }
      const getStyle = (ele) => {
        return new Promise((resolve, reject) => {
          ele.boundingClientRect((data) => resolve(data)).exec()
        })
      }

      const eleBottomStyle = await getStyle(eleBottom)

      this.swiperHeight = 'calc(100vh - ' + (eleBottomStyle ? eleBottomStyle.height : 0) + 'px)'
    },
    async initData() {
      const resData = await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_sex'],
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      this.sexDic = resData['ROOT_MTDS_sex']
    },
    // 选择城市
    toSelectCity() {
      const $vue = this
      this.$nextTick(() => {
        if ($vue.$refs[`opSelectCity`]) {
          $vue.$refs[`opSelectCity`][0].show()
          $vue.$refs[`opSelectCity`][0].toSelectCity(1)
        }
      })
    },
    open(obj) {
      if (obj.type === 'time') {
        this.defalTime = this.params[obj.key] || new Date().getTime()
        this.$nextTick(() => {
          this.showDatetimePicker = true
          this.pickerKey = obj.key
        })
      } else if (obj.type === 'select') {
        this.toSelectCity()
      }
    },
    setCreateTime(begin, timestamp) {
      let time = begin ? '00:00:00' : '23:59:59'
      time = new Date(`${this.$u.timeFormat(timestamp, 'yyyy/mm/dd')} ${time}`).valueOf()
      return time
    },
    dateTimeConfirm({ value }) {
      this.params[this.pickerKey] = this.setCreateTime(this.pickerKey.indexOf('start') > -1, value)
      this.showDatetimePicker = false
      if (this.params.startPeriod > this.params.endPeriod && this.params.endPeriod) {
        uni.showToast({
          title: '生效时间不能大于结束时间',
          icon: 'none'
        })
        this.params.endPeriod = this.params.startPeriod
        return
      }
    },
    uploadChange(e, key) {
      this.params[key] = e
    },
    // 地区选择
    cityChange(e) {
      this.params.region = (e && e.pid) || ''
      this.selectedCity = e.selectedCity
    },
    // 参数校验
    validateParams() {
      let validate = true
      if (!this.params.name) {
        this.$Toast('请输入姓名!')
        validate = false
        return
      }
      if (!this.params.sex) {
        this.$Toast('请选择性别!')
        validate = false
        return
      }
      if (!this.params.tel) {
        this.$Toast('请输入手机号码!')
        validate = false
        return
      }
      if (!uni.$u.test.mobile(this.params.tel)) {
        this.$Toast('请输入正确手机号码!')
        validate = false
        return
      }
      if (this.params.startPeriod && !this.params.endPeriod) {
        this.$Toast('请选择结束时间!')
        validate = false
        return
      }
      if (!this.params.startPeriod && this.params.endPeriod) {
        this.$Toast('请选择生效时间!')
        validate = false
        return
      }
      return validate
    },
    async onEmployees(list) {
      if (list && list.length) {
        const params = this.$deepClone(this.params)
        params.auditUserIds = list.map((item) => item.id).join(',')
        params.auditUsers = list.map((item) => item.name).join(',')
        await asyncdDelay(200)
        uni.showLoading({ title: '正在新增第三方推荐人！' })
        const { status, message } = await this.$http('customer/createThird', params, { loading: '正在新增第三方推荐人！' })
        if (!status) {
          uni.hideLoading()
          this.$Toast(message || '新增第三方推荐人失败！')
          return
        } else {
          uni.hideLoading()
          this.$Toast('新增第三方推荐人成功！')
          setTimeout(() => {
            uni.navigateBack()
          }, 1000)
        }
      }
    },
    // 保存提交
    submit() {
      if (!this.validateParams()) {
        return
      }

      this.params.salesmanId = this.userInfo.id
      this.params.salesman = this.userInfo.name

      const params = {
        positionType: '',
        callBack: 'AUDIT_CHOOSE_MEMBER_CALLBACK',
        title: '选择审核人员',
        multiple: 'yes'
      }
      this.$jumpTo({ name: 'choose-member', params })

      // const callback = 'third-party-recommend-selectEmployees'
      // uni.$off(callback)
      // uni.$on(callback, async (rs) => {
      //   if (rs && rs.length) {
      //     const params = this.$deepClone(this.params)
      //     params.auditUserIds = rs.map((item) => item.id).join(',')
      //     params.auditUsers = rs.map((item) => item.name).join(',')
      //     await asyncdDelay(200)
      //     uni.showLoading({ title: '正在新增第三方推荐人！' })
      //     const { status, data, message } = await this.$http('customer/createThird', params, { loading: '正在新增第三方推荐人！' })
      //     if (!status) {
      //       uni.hideLoading()
      //       this.$Toast('新增第三方推荐人失败！')
      //       return
      //     } else {
      //       uni.hideLoading()
      //       this.$Toast('新增第三方推荐人成功！')
      //       setTimeout(() => {
      //         uni.navigateBack()
      //       }, 1000)
      //     }
      //   }
      // })

      // this.$jumpTo({
      //   name: 'third-party-recommend-selectEmployees',
      //   params: {
      //     callBack: 'third-party-recommend-selectEmployees',
      //     multiple: 'yes'
      //   }
      // })
    }
  },
  onLoad() {
    this.initData()
    // 初始化窗口高度。
    this.$nextTick(function () {
      this.initSwiperHeight()
    })
    uni.$on('AUDIT_CHOOSE_MEMBER_CALLBACK', this.onEmployees)
  }
}
</script>

<style lang="scss" scoped>
.form {
  border-radius: 20rpx;
}
.foot {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20rpx;
  &.safe-ios {
    padding-bottom: constant(safe-area-inset-bottom); /* 兼容 iOS < 11.2 */
    padding-bottom: env(safe-area-inset-bottom); /* 兼容 iOS >= 11.2 */
  }
}
.radio {
  display: inline-block;
}
.attach {
  width: 50rpx;
  height: 50rpx;
  background: #3acb8f;
  border-radius: 50%;
  text-align: center;
  margin-right: 10rpx;
}
.gray {
  color: #c0c4cc;
  &.op-text-right {
    font-size: 30rpx;
  }
}
</style>
