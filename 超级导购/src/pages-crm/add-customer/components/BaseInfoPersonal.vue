<template>
  <sl-collapse title="基本个人信息" icon="jibengerenxinxi" iconColor="#fff" iconSize="24rpx" showLine @change="collapseChange">
    <template #content>
      <sl-cell title="姓名" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx" :required="true">
        <FormInput v-model="params.name" place="name" />
      </sl-cell>
      <sl-cell title="手机号码" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
        <FormInput v-model="params.tel" place="tel" @blur="checkTel" :disabled="params.tel.includes('*')" />
        <sl-crm-tel-decrypt
          class="op-m-l-10"
          :tel="params.tel"
          :customerId="customerId"
          scene="customer_tel"
          @telDecrypt="
            (tel) => {
              params.tel = tel
            }
          "
        ></sl-crm-tel-decrypt>
      </sl-cell>
      <sl-cell
        title="所在地区"
        titleSize="30rpx"
        titleWidth="140rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="toSelectCity()"
        @contentClick="toSelectCity()"
        :disabled="!!projectIntroduceChargeOffId"
      >
        <view class="op-flex-y-center op-flex-end">
          <sl-select-city
            ref="opSelectCity"
            :isShowClose="true"
            :initRegionId="initRegionId"
            @confirmCityData="confirmCityData"
          ></sl-select-city>
        </view>
      </sl-cell>
      <sl-cell
        title="详细地址"
        titleSize="30rpx"
        contentSize="30rpx"
        titleWidth="140rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        :border="showLine"
      >
        <view class="op-flex-y-center op-flex-end">
          <view class="op-flex-1">
            <FormInput v-model="params.address" place="address" :disabled="!!projectIntroduceChargeOffId" />
          </view>
          <view style="height: 30rpx">
            <u-line direction="col" margin="0 16rpx 0 11rpx"></u-line>
          </view>
          <view @click="selectAddress"><sl-icon color="#333" name="dingwei" size="20"></sl-icon></view>
        </view>
      </sl-cell>
      <template v-if="showLine">
        <sl-cell title="第二联系方式" titleSize="30rpx" titleWidth="200rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormInput v-model="params.otherContact" place="otherContact" />
        </sl-cell>
        <sl-cell
          title="年龄"
          titleSize="30rpx"
          contentSize="30rpx"
          titleWidth="140rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          arrowRight
          @onClick="showPickerFn('age')"
          @contentClick="showPickerFn('age')"
        >
          <view class="op-flex op-flex-end">
            <text :class="[params.age ? 'op-color-333' : 'op-color-999']">
              {{ paramsName.age || '请选择年龄' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell title="性别" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormRadio v-model="params.sex" :options="dicObj.ROOT_MTDS_sex"></FormRadio>
        </sl-cell>
        <sl-cell
          title="生日"
          titleSize="30rpx"
          contentSize="30rpx"
          titleWidth="140rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          allowRight
        >
          <u-datetime-picker
            :show="birthdayShowPicker"
            :value="Number(new Date())"
            mode="date"
            :minDate="timePickerMinDate"
            :maxDate="timePickerMaxDate"
            @confirm="pickerConfirmTime"
            @cancel="birthdayShowPicker = false"
          ></u-datetime-picker>
          <view @click="birthdayShowPicker = true" class="op-flex op-flex-end op-flex-y-center">
            <view :class="[params.birthday ? 'op-color-333' : 'op-color-999']">
              {{ params.birthday ? $u.timeFormat(params.birthday, 'yyyy-mm-dd') : '请选择日期' }}
            </view>
          </view>
        </sl-cell>
        <sl-cell
          title="职业"
          titleSize="30rpx"
          contentSize="30rpx"
          titleWidth="120rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          arrowRight
          @onClick="showPickerFn('professional')"
          @contentClick="showPickerFn('professional')"
        >
          <view class="op-flex op-flex-end">
            <text :class="[params.professional ? 'op-color-333' : 'op-color-999']">
              {{ paramsName.professional || '请选择职业' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell title="座机/短号" titleSize="30rpx" titleWidth="160rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormInput v-model="params.phone" place="phone" />
        </sl-cell>
        <sl-cell title="微信号" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormInput v-model="params.weixin" place="weixin" />
        </sl-cell>
        <sl-cell title="QQ号" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormInput v-model="params.qq" place="qq" />
        </sl-cell>
        <sl-cell title="备注" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormInput v-model="params.remark" place="remark" />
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
          <sl-recorder ref="Recorder" :multiple="true" v-model="params.audioAttachments"></sl-recorder>
        </sl-cell>
        <!-- #endif -->
      </template>
      <root-portal>
        <u-picker
          :show="showPicker"
          :columns="[pickerList]"
          keyName="label"
          @confirm="pickerConfirm"
          @cancel="showPicker = false"
          :immediateChange="true"
        ></u-picker>
      </root-portal>
    </template>
  </sl-collapse>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'
import { isMobile } from '@/utils/validate'
import { getSubsetFromArray } from '@/utils/tools'
import { chooseLocation, coordinateToAddress } from '@/utils/uniapi'
import FormInput from './FormInput'
import FormRadio from './FormRadio'
export default {
  components: {
    FormInput,
    FormRadio
  },
  props: {
    baseParams: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      showLine: false,
      showPicker: false,
      birthdayShowPicker: false,
      initRegionId: '', // 初始化区域ID
      selectedCity: null,
      params: {
        name: '', // 客户姓名
        tel: '', // 客户手机号码
        region: '', // 行政区划
        address: '', // 详细地址
        phone: '', // 座机/短号
        birthday: '', // 生日
        age: '', // 年龄
        professional: '', // 职业
        ageName: '', // 年龄
        professionalTxt: '', // 年龄
        sex: '', // 性别
        otherContact: '', // 第二联系方式
        weixin: '', // 微信号
        qq: '', // QQ
        remark: '', // 备注
        audioAttachments: [] // 手绘图,语音备注
      },
      paramsName: {
        age: '',
        professional: ''
      },
      pickerList: [],
      pickerKey: '',
      // 字段对应字典列表
      dicKey: {
        age: 'ROOT_MTDS_age',
        sex: 'ROOT_MTDS_sex',
        professional: 'ROOT_MTDS_profession'
      },
      // 字典列表
      dicObj: {
        ROOT_MTDS_age: [],
        ROOT_MTDS_sex: [],
        ROOT_MTDS_profession: []
      },
      tel: '', // 用于阻止重复校验重复号码
      customerId: '', // 客户id
      projectIntroduceChargeOffId: '' // 工地报名活动核销ID
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    timePickerMinDate() {
      const today = new Date().getTime()
      return new Date(today - 24 * 60 * 60 * 1000 * 365 * 100).getTime()
    },
    timePickerMaxDate() {
      return new Date(this.$u.timeFormat('', 'yyyy-mm-dd')).getTime()
    }
  },
  watch: {
    params: {
      handler(n) {
        uni.$emit('updateParams', n)
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async initData(obj = null, type = '') {
      console.log(' initData obj:', { ...obj })
      this.customerId = obj?.customerId || ''
      this.projectIntroduceChargeOffId = obj?.projectIntroduceChargeOffId || ''
      const dictTypeList = Object.keys(this.dicObj)
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      dictTypeList.forEach((item) => {
        this.dicObj[item] = resData[item]
      })
      if (obj) {
        const newParams = {}
        Object.keys(this.params).forEach((key) => {
          newParams[key] = obj[key]
        })
        this.params = newParams
      }
      if (this.params.region) {
        this.$refs.opSelectCity.toSelectCity(this.params.region)
      } else {
        this.getDepartmentById()
      }
      if (this.params.tel && type !== 'edit') {
        this.checkTel()
      }
      this.setParamsName()
    },
    setParamsName() {
      if (this.params.age) {
        this.paramsName.age = getSubsetFromArray(this.dicObj.ROOT_MTDS_age, 'value', this.params.age, 'label')
      }
      if (this.params.professional) {
        this.paramsName.professional = getSubsetFromArray(this.dicObj.ROOT_MTDS_profession, 'value', this.params.professional, 'label')
      }
    },
    //  获取商场信息
    async getDepartmentById() {
      try {
        const { status, data, message } = await this.$http('customer/getDepartmentById', {
          departmentId: (this.userInfo && this.userInfo.orgId) || ''
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '获取商场信息失败')
          return
        }
        this.params.region = data.region
        this.$refs.opSelectCity.toSelectCity(this.params.region)
      } catch (error) {
        throw new Error(error)
      }
    },
    collapseChange() {
      this.showLine = !this.showLine
      if (this.showLine) {
        this.$nextTick(() => {
          this.$refs.Recorder.setData(this.params.audioAttachments)
        })
      }
    },
    toSelectCity() {
      const $vue = this
      $vue.$refs.opSelectCity.show()
      setTimeout(() => {
        $vue.$refs.opSelectCity.toSelectCity(this.params.region)
      }, 88)
    },
    // 选择省市区回调
    confirmCityData(data) {
      this.params.region = (data && data.id) || ''
      this.selectedCity = data
    },
    // 选择地址
    async selectAddress() {
      // 扫码场景禁止选择
      if (this.projectIntroduceChargeOffId) {
        return
      }
      // 选择地图地址 获取地址信息
      const location = await chooseLocation()
      const { address, name, latitude, longitude } = location
      // 根据坐标获取更准确的地址信息
      const locationData = await coordinateToAddress({ latitude, longitude })
      console.log(78788, locationData, latitude, longitude, locationData?.regeocode?.addressComponent?.streetNumber?.location)
      const cityCode = locationData?.regeocode?.addressComponent?.adcode
      if (!cityCode || !address || !name) {
        this.$Toast('位置信息获取异常')
        return
      }
      this.initRegionId = `${cityCode}000000`
      this.params.region = this.initRegionId
      this.params.coordinate = locationData?.regeocode?.addressComponent?.streetNumber?.location
      this.$nextTick(() => {
        this.$refs.opSelectCity.setRegionId()
        this.$refs.opSelectCity.toSelectCity(this.initRegionId)
        const Alladdress = address.replace(/.+?(省|市|自治区|自治州|县|区)/g, '') + name
        const addressReg = /[^a-z0-9()_\-\u4e00-\u9fa5]+/gi
        const newAddress = Alladdress.replaceAll(addressReg, '')
        this.$set(this.params, 'address', newAddress)
      })
    },
    showPickerFn(key) {
      // 根据传入的参数，此参数与params里的字段一致，根据key获取字典列表
      this.pickerList = this.dicObj[this.dicKey[key]]
      this.pickerKey = key
      this.showPicker = true
    },
    pickerConfirm(e) {
      this.params[this.pickerKey] = e.value.length && e.value[0]['value']
      this.paramsName[this.pickerKey] = e.value.length && e.value[0]['label']
      this.showPicker = false
      this.birthdayShowPicker = false
    },
    pickerConfirmTime({ value }) {
      this.params.birthday = value
      this.birthdayShowPicker = false
    },
    async checkTel() {
      // 上一次校验通过的手机号与当前手机号相同则不再校验
      if (this.params.tel === this.tel || !this.params.tel) {
        return
      }
      if (!isMobile(this.params.tel)) {
        this.$Toast('手机号码格式不正确')
        return
      }
      try {
        const { status, data, message } = await this.$http('customer/customerVerifyPhone', this.params)
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '手机号码校验失败')
          return
        }
        this.tel = this.params.tel
        let createLabel = false
        if (data.salesRepeat) {
          createLabel = true
          uni.showModal({
            title: '温馨提示',
            content: '与该电话号码相同的客户已建档，如需重复建档，请选择 "继续建档"',
            cancelText: '添加品类',
            confirmText: '继续创建',
            success: (res) => {
              if (res.confirm) {
              } else if (res.cancel) {
                // 后退到客户列表，带上搜索关键字为电话号码
                uni.$emit('refreshCustomer', { tabIndex: 0, params: { searchText: this.tel } })
                uni.navigateBack()
              }
            }
          })
        } else {
        }
        uni.$emit('createLabel', createLabel)
      } catch (error) {
        throw new Error(error)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.select-btn {
  font-size: 26rpx;
  color: #4378ff;
  font-weight: 400;
  margin-left: 10rpx;
}
</style>
