<template>
  <view>
    <sl-collapse title="客户信息" showLine :showRight="false" @change="collapseChange">
      <template #icon>
        <u-image width="48rpx" height="48rpx" mode="heightFix" :src="imgUrl"></u-image>
      </template>
      <template #content>
        <sl-cell
          title="姓名"
          titleSize="30rpx"
          titleWidth="180rpx"
          padding="20rpx 20rpx"
          borderIndent="0 12rpx 0 20rpx"
          :border="true"
          :required="true"
        >
          <u-input
            v-model="localFormData.name"
            class="recharge-input"
            inputAlign="right"
            border="none"
            placeholderStyle="color:#999"
            placeholder="请输入姓名"
            maxlength="10"
          ></u-input>
        </sl-cell>
        <sl-cell
          title="手机号码"
          titleSize="30rpx"
          titleWidth="180rpx"
          padding="20rpx 20rpx"
          borderIndent="0 12rpx 0 20rpx"
          :border="true"
          :required="true"
        >
          <u-input
            v-model="localFormData.tel"
            class="recharge-input"
            inputAlign="right"
            :maxlength="11"
            type="number"
            border="none"
            placeholderStyle="color:#999"
            placeholder="请输入手机号码"
          ></u-input>
          <sl-crm-tel-decrypt
            class="op-m-l-10"
            :tel="localFormData.tel"
            :customerId="localFormData.id"
            type="broker"
            @telDecrypt="
              (tel) => {
                localFormData.tel = tel
              }
            "
          ></sl-crm-tel-decrypt>
        </sl-cell>
        <sl-cell
          title="详细地址"
          titleSize="30rpx"
          contentSize="30rpx"
          titleWidth="140rpx"
          padding="0 0 0 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          :border="true"
        >
          <view class="op-flex-y-center op-flex-end">
            <view class="location-input op-flex-1">
              <u-input
                v-model="localFormData.address"
                class="recharge-input"
                inputAlign="right"
                type="text"
                border="none"
                placeholderStyle="color:#999"
                :placeholder="item.placeholder"
              ></u-input>
            </view>
            <view style="height: 30rpx">
              <u-line direction="col" margin="0 0 0 11rpx"></u-line>
            </view>
            <view class="location-icon op-flex-y-center" @click="selectAddress">
              <sl-icon name="dingwei" size="16" color="#06c285"></sl-icon>
            </view>
          </view>
        </sl-cell>
        <sl-cell
          title="所在地区"
          titleSize="30rpx"
          titleWidth="150rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          arrowRight
          @onClick="toSelectCity()"
          @contentClick="toSelectCity()"
          required
        >
          <view class="op-flex-y-center op-flex-end">
            <sl-select-city
              ref="opSelectCity"
              :isShowClose="true"
              :initRegionId="localFormData.initRegionId"
              @confirmCityData="confirmCityData"
            ></sl-select-city>
          </view>
        </sl-cell>

        <view v-if="fieldsShowList.length > 0">
          <view v-for="(item, index) in fieldsShowList" :key="index">
            <sl-cell
              :title="item.label"
              titleSize="30rpx"
              titleWidth="250rpx"
              padding="24rpx 36rpx"
              borderIndent="0 24rpx 0 36rpx"
              :required="item.required"
              arrowRight
              @onClick="toSelectOption(item.value)"
              @contentClick="toSelectOption(item.value)"
              v-if="item.type === 'selectPage'"
            >
              <view class="op-flex op-flex-end">
                <text :class="[localFormData[item.value] ? 'op-color-333' : 'op-color-999']">
                  {{ localFormData[item.value] || '请选择第三方推荐人' }}
                </text>
              </view>
            </sl-cell>
            <sl-cell
              :title="item.label"
              titleSize="30rpx"
              titleWidth="250rpx"
              padding="24rpx 36rpx"
              borderIndent="0 24rpx 0 36rpx"
              :required="item.required"
              :arrowRight="true"
              v-if="item.type === 'date'"
              @onClick="showDatetimePickerFn(item.value)"
            >
              <view class="op-flex op-flex-end" @click="showDatetimePickerFn(item.value)">
                <text :class="[localFormData[item.value] ? 'op-color-333' : 'op-color-999']">
                  {{ (localFormData[item.value] && formatDate(localFormData[item.value], 'yyyy-MM-dd')) || item.placeholder }}
                </text>
              </view>
            </sl-cell>
            <sl-cell
              :title="item.label"
              titleSize="30rpx"
              titleWidth="250rpx"
              padding="24rpx 36rpx"
              borderIndent="0 24rpx 0 36rpx"
              :border="true"
              :required="item.required"
              v-if="['input', 'inputNumber'].includes(item.type)"
            >
              <u-input
                v-model="localFormData[item.value]"
                class="recharge-input"
                inputAlign="right"
                :type="item.type === 'inputNumber' ? 'number' : 'text'"
                border="none"
                placeholderStyle="color:#999;fontSize:26rpx"
                :placeholder="item.placeholder"
                @blur="onBlur"
              >
                <template slot="suffix" v-if="item.unit">{{ item.unit }}</template>
              </u-input>
            </sl-cell>
            <sl-cell
              :title="item.label"
              titleSize="30rpx"
              titleWidth="250rpx"
              padding="24rpx 36rpx"
              borderIndent="0 24rpx 0 36rpx"
              :border="true"
              :required="item.required"
              v-if="item.type === 'textarea'"
            >
              <view class="op-flex op-flex-wrap" style="margin: 15rpx">
                <u-textarea
                  v-model="localFormData[item.value]"
                  type="textarea"
                  :placeholder="item.placeholder"
                  border="surround"
                  count
                  height="100"
                  autoHeight
                  maxlength="500"
                  placeholderStyle="color:#999;fontSize:26rpx"
                />
              </view>
            </sl-cell>
            <sl-cell
              :title="item.label"
              titleSize="30rpx"
              titleWidth="250rpx"
              padding="24rpx 36rpx"
              borderIndent="0 24rpx 0 36rpx"
              :border="true"
              :required="item.required"
              :arrowRight="true"
              @onClick="showPickerFn(item.dicKey, item.value)"
              v-if="item.type === 'pick'"
            >
              <view class="op-flex op-flex-end" @click="showPickerFn(item.dicKey, item.value)">
                <text :class="[item.value && localFormData[item.value] ? 'op-color-333' : 'op-color-999']">
                  {{ (item.value && getPickDictLabel(item.dicKey, localFormData[item.value])) || item.placeholder }}
                </text>
              </view>
            </sl-cell>
            <sl-cell
              :title="item.label"
              titleSize="30rpx"
              titleWidth="250rpx"
              padding="24rpx 36rpx"
              borderIndent="0 24rpx 0 36rpx"
              :border="true"
              :required="item.required"
              v-if="item.type === 'recorder'"
            >
              <sl-recorder ref="Recorder" :multiple="true" v-model="localFormData[item.value]"></sl-recorder>
            </sl-cell>
          </view>
        </view>
        <sl-cell
          title="附件（限5张）"
          titleSize="30rpx"
          titleWidth="200rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          :border="false"
        ></sl-cell>
        <view style="margin: 0 36rpx; border-bottom: 2rpx solid #e5e7ea">
          <sl-upload v-model="localFormData.attachmentList" :maxCount="5" :width="72" :height="72"></sl-upload>
        </view>
        <sl-cell title="备注" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <u--textarea v-model="localFormData.remark" height="200" autoHeight count maxlength="500" placeholder="请输入备注"></u--textarea>
        </sl-cell>
        <!-- #ifdef MP-WEIXIN -->
        <sl-cell
          title="语音备注"
          titleSize="30rpx"
          titleWidth="140rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          :border="!showLine"
        >
          <sl-recorder ref="Recorder" :multiple="true" v-model="localFormData.invoiceAttachmentList"></sl-recorder>
        </sl-cell>
        <!-- #endif -->
      </template>
    </sl-collapse>
    <u-datetime-picker
      v-if="showDatetimePicker"
      :show="showDatetimePicker"
      :value="Number(new Date())"
      :closeOnClickOverlay="true"
      :minDate="timePickerMinDate"
      :maxDate="timePickerMaxDate"
      @close="showDatetimePicker = false"
      @cancel="showDatetimePicker = false"
      @confirm="dateTimeConfirm"
      mode="date"
    ></u-datetime-picker>
    <u-picker
      :show="showPicker"
      :columns="[pickerList]"
      :closeOnClickOverlay="true"
      keyName="label"
      @confirm="pickerConfirm"
      @cancel="showPicker = false"
      @close="showPicker = false"
      :immediateChange="true"
    ></u-picker>
  </view>
</template>

<script>
import { formatDate, deepClone } from '@/utils/tools'
import env from '@/utils/env'
import { chooseLocation, coordinateToAddress } from '@/utils/uniapi'
import { mapActions } from 'vuex'
export default {
  components: {},
  props: {
    formData: {
      type: Object,
      default: () => {
        return {
          name: '',
          tel: '',
          region: '',
          address: '',
          houseStatus: '',
          otherContact: '',
          age: '',
          sex: '',
          birthday: '',
          professional: '',
          phone: '',
          weixin: '',
          qq: '',
          remark: '',
          invoiceAttachmentList: [],
          orgId: '',
          inviteArriveDt: '',
          decorateBudget: 0,
          decorateArea: '',
          decoratePreference: '',
          realOwner: '',
          realOwnerTel: '',
          realOwnerShop: ''
        }
      }
    },
    fieldsShowList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      imgUrl: `${env.ossCdnUrl}/SPIAMP001/images/customer/kehu.png`,
      showLine: true,
      localFormData: this.formData,
      defaultBirthday: Date.now,
      minDate: new Date(Date.now() - 24 * 60 * 60 * 1000 * 365 * 100).getTime(),
      maxDate: Date.now(),
      showDatetimePicker: false,
      pickerKey: 'beginCreateDt',
      pickerList: [],
      dicObj: {
        ROOT_MTDS_home_attr: [],
        ROOT_MTDS_purchase_attr: []
      },
      showPicker: false
    }
  },
  computed: {
    isPotential() {
      return this.pageQuery?.type === 'potential'
    },
    isUpdate() {
      return this.pageQuery?.type !== 'potential' && !!this.pageQuery?.id
    },
    timePickerMinDate() {
      const today = new Date().getTime()
      return new Date(-today + 24 * 60 * 60 * 1000 * 365 * 100).getTime()
    },
    timePickerMaxDate() {
      const today = new Date().getTime()
      return new Date(today + 24 * 60 * 60 * 1000 * 365 * 100).getTime()
    }
  },
  async mounted() {
    this.getDict()
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    initData(data) {
      this.localFormData = deepClone(data)
      if (this.localFormData.region) {
        this.$refs.opSelectCity.toSelectCity(this.localFormData.region)
      }
      if (!this.localFormData.remark) {
        this.localFormData.remark = ''
      }
    },
    collapseChange() {
      this.showLine = !this.showLine
    },
    onBlur() {
      // 确保输入框失去焦点
      uni.hideKeyboard()
    },
    // 跳转页面选择值
    toSelectOption(type) {
      // 确保输入框失去焦点
      uni.hideKeyboard()
      setTimeout(() => {
        const obj = {
          // 第三方推荐人
          thirdRefereeName: () => {
            uni.$on('thirdPartyRecommend', (data) => {
              this.localFormData.thirdRefereeId = data.id
              this.localFormData.thirdRefereeName = data.name + (data.companyName ? '（' + data.companyName + '）' : '')
            })
            this.$jumpTo({
              name: 'third-party-recommend',
              params: {}
            })
          }
        }
        obj[type] && obj[type]()
      }, 300)
    },
    async validateForm() {
      if (!this.localFormData.name?.trim()) {
        this.$Toast('请输入姓名')
        return false
      }
      if (!this.localFormData.tel?.trim()) {
        this.$Toast('请输入手机号码')
        return false
      }
      if (!/^1\d{10}$/.test(this.localFormData.tel)) {
        this.$Toast('请输入正确的手机号码')
        return false
      }
      if (!this.localFormData.region) {
        this.$Toast('请选择所在地区')
        return false
      }
      let result = true
      if (this.fieldsShowList.length > 0) {
        this.fieldsShowList.some((item) => {
          if (item.required) {
            if (item.value && !this.localFormData[item.value]) {
              this.$Toast(item.placeholder)
              return (result = false)
            }
          }
        })
      }
      if (!result) {
        return false
      }
      return true
    },
    getData() {
      return this.localFormData
    },
    getPickDictLabel(dictKey, value) {
      const dictList = this.dicObj[dictKey]
      const targetItem = dictList.find((item) => item.value === value)
      return targetItem ? targetItem.label : value
    },
    // 获取字典数据
    async getDict() {
      const dictTypeList = Object.keys(this.dicObj)
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      dictTypeList.forEach((item) => {
        this.dicObj[item] = resData[item]
      })
    },
    // 选择省市区
    toSelectCity() {
      const $vue = this
      $vue.$refs.opSelectCity.show()
      setTimeout(() => {
        $vue.$refs.opSelectCity.toSelectCity(this.localFormData.region)
      }, 88)
    },
    // 选择省市区回调
    confirmCityData(data) {
      this.localFormData.region = data?.id || ''
    },
    // 选择地址
    async selectAddress() {
      // 选择地图地址 获取地址信息
      const location = await chooseLocation()
      const { address, name, latitude, longitude } = location
      // 根据坐标获取更准确的地址信息
      const locationData = await coordinateToAddress({ latitude, longitude })
      const cityCode = locationData?.regeocode?.addressComponent?.adcode
      if (!cityCode || !address || !name) {
        this.$Toast('位置信息获取异常')
        return
      }
      this.localFormData.initRegionId = `${cityCode}000000`
      this.localFormData.region = this.localFormData.initRegionId
      this.$nextTick(() => {
        this.$refs.opSelectCity.setRegionId()
        this.$refs.opSelectCity.toSelectCity(this.localFormData.initRegionId)
        const Alladdress = address.replace(/.+?(省|市|自治区|自治州|县|区)/g, '') + name
        const addressReg = /[^a-z0-9()_\-\u4e00-\u9fa5]+/gi
        const newAddress = Alladdress.replaceAll(addressReg, '')
        this.$set(this.localFormData, 'address', newAddress)
      })
    },
    showPickerFn(key, value) {
      this.pickerList = this.dicObj[key]
      this.pickerKey = value
      this.showPicker = true
    },
    showDatetimePickerFn(type) {
      this.pickerKey = type
      this.$nextTick(() => {
        this.showDatetimePicker = true
      })
      this.$forceUpdate()
    },
    pickerConfirm(e) {
      console.log(this.pickerKey, e)
      this.localFormData[this.pickerKey] = e.value.length && (e.value[0]['value'] || e.value[0])
      this.showPicker = false
    },
    setCreateTime(begin, timestamp) {
      let time = begin ? '00:00:00' : '23:59:59'
      time = new Date(`${this.$u.timeFormat(timestamp, 'yyyy-mm-dd')} ${time}`).valueOf()
      return time
    },
    dateTimeConfirm({ value }) {
      this.localFormData[this.pickerKey] = this.setCreateTime(this.pickerKey.indexOf('begin') > -1, value)
      this.showDatetimePicker = false
      if (this.localFormData.beginCreateDt > this.localFormData.endCreateDt) {
        uni.showToast({
          title: '开始时间不能大于结束时间',
          icon: 'none'
        })
        this.localFormData.endCreateDt = this.localFormData.beginCreateDt
        return
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.location-input {
  padding: 24rpx 0;
}
.location-icon {
  height: 96rpx;
  padding-left: 24rpx;
  padding-right: 36rpx;
}
</style>
