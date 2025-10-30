<template>
  <sl-collapse
    title="基本个人信息"
    icon="jibengerenxinxi"
    iconColor="#fff"
    iconSize="24rpx"
    showLine
    @change="collapseChange"
    v-if="showColl"
  >
    <template #content>
      <sl-cell title="姓名" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx" :required="true">
        <FormInput v-model="params.customerName" place="name" />
      </sl-cell>
      <sl-cell title="手机号码" titleSize="30rpx" titleWidth="160rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx" :required="true">
        <FormInput v-model="params.customerTel" place="tel" @blur="checkTel" />
      </sl-cell>
      <sl-cell title="所在地区" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx" arrowRight>
        <view class="op-flex-y-center op-flex-end" @click="toSelectCity">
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
            <FormInput v-model="params.customerAddress" place="address" />
          </view>
          <view style="height: 30rpx">
            <u-line direction="col" margin="0 16rpx 0 11rpx"></u-line>
          </view>
          <view @click="selectAddress"><sl-icon color="#333" name="dingwei" size="20"></sl-icon></view>
        </view>
      </sl-cell>
      <template v-if="showLine">
        <sl-cell title="第二联系方式" titleSize="30rpx" titleWidth="200rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormInput v-model="params.customerOtherContact" place="otherContact" />
        </sl-cell>
        <sl-cell title="微信号" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormInput v-model="params.customerWeixin" place="weixin" />
        </sl-cell>
        <sl-cell title="QQ号" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormInput v-model="params.customerQq" place="qq" />
        </sl-cell>
        <sl-cell
          title="年龄"
          titleSize="30rpx"
          contentSize="30rpx"
          titleWidth="140rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          arrowRight
        >
          <view class="op-flex op-flex-end" @click="showPickerFn('age')">
            <text :class="[params.customerAge ? 'op-color-333' : 'op-color-999']">
              {{ paramsName.customerAgeText || '请选择年龄' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell title="性别" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormRadio v-model="params.customerSex" :options="dicObj.ROOT_MTDS_sex"></FormRadio>
        </sl-cell>
        <sl-cell
          title="职业"
          titleSize="30rpx"
          contentSize="30rpx"
          titleWidth="120rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          arrowRight
        >
          <view class="op-flex op-flex-end" @click="showPickerFn('customerProfessional')">
            <text :class="[params.customerProfessional ? 'op-color-333' : 'op-color-999']">
              {{ paramsName.customerProfessionalText || '请选择职业' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell title="客户预算(元)" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
          <FormInput v-model="params.customerBudget" place="remark" />
        </sl-cell>

        <sl-cell title="备注" titleSize="30rpx" titleWidth="140rpx" padding="24rpx 36rpx" border="false">
          <FormInput v-model="params.remark" place="remark" />
        </sl-cell>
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
    },
    showColl: {
      type: Boolean,
      default: true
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
        potentialCustomerId: '', // 潜客ID
        id: '', // 报备ID
        customerName: '', // 客户姓名
        customerTel: '', // 客户手机号码
        customerOtherContact: '', // 第二联系方式
        customerAge: '', // 年龄
        customerSex: '', // 性别
        customerProfessional: '', // 职业
        customerRegion: '', // 行政区划
        customerAddress: '', // 详细地址
        customerWeixin: '', // 微信号
        customerSource: 'customer_source_zrjd', // 客户来源
        thirdRefereeId: '', // 第三方推荐人id
        sourceChannel: '', // 来源渠道(企业合作)
        customerQq: '', // QQ
        remark: '', // 备注
        createFlag: 'normal_phone',
        hasDelivered: '', // 是否已交房
        houseStatus: '', // 房屋状态
        gardenType: '', // 楼盘类型
        houseSpaceS: '', // 室
        houseSpaceT: '', // 厅
        houseSpaceW: '', // 卫
        activityCard: '', // 活动卡
        deliveredDt: '', // 交房时间
        interestCategory: [], // 意向品类
        customerBudget: '', // 客户预算
        arriveDt: '', // 进店时间
        attachments: [] // 附件
      },
      paramsName: {
        customerAgeText: '',
        customerProfessionalText: ''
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
      oldTel: '' // 用于阻止重复校验重复号码
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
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
      if (this.params.customerRegion) {
        this.$refs.opSelectCity.toSelectCity(this.params.customerRegion)
      } else {
        this.getDepartmentById()
      }
      if (this.params.customerTel) {
        this.oldTel = this.params.customerTel
      }
      this.setParamsName()
    },
    setParamsName() {
      if (this.params.customerAge) {
        this.paramsName.customerAgeText = getSubsetFromArray(this.dicObj.ROOT_MTDS_age, 'value', this.params.customerAge, 'label')
      }
      if (this.params.customerProfessional) {
        this.paramsName.customerProfessionalText = getSubsetFromArray(
          this.dicObj.ROOT_MTDS_profession,
          'value',
          this.params.customerProfessional,
          'label'
        )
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
        this.params.customerRegion = data.region
        this.$refs.opSelectCity.toSelectCity(this.params.customerRegion)
      } catch (error) {
        throw new Error(error)
      }
    },
    collapseChange() {
      this.showLine = !this.showLine
    },
    toSelectCity() {
      const $vue = this
      $vue.$refs.opSelectCity.show()
      setTimeout(() => {
        $vue.$refs.opSelectCity.toSelectCity(this.params.customerRegion)
      }, 88)
    },
    // 选择省市区回调
    confirmCityData(data) {
      this.params.customerRegion = (data && data.id) || ''
      this.selectedCity = data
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
      this.initRegionId = `${cityCode}000000`
      this.params.customerRegion = this.initRegionId
      this.$nextTick(() => {
        this.$refs.opSelectCity.setRegionId()
        this.$refs.opSelectCity.toSelectCity(this.initRegionId)
        const Alladdress = address.replace(/.+?(省|市|自治区|自治州|县|区)/g, '') + name
        const addressReg = /[^a-z0-9()_\-\u4e00-\u9fa5]+/gi
        const newAddress = Alladdress.replaceAll(addressReg, '')
        this.$set(this.params, 'customerAddress', newAddress)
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
    async checkTel() {
      // 如果为编辑则触发
      if (this.params.id) {
        return
      }
      // 上一次校验通过的手机号与当前手机号相同则不再校验
      if (this.params.customerTel === this.oldTel || !this.params.customerTel) {
        return
      }
      if (!isMobile(this.params.customerTel)) {
        this.$Toast('手机号码格式不正确')
        return
      }

      try {
        const { status, data, message } = await this.$http('customer/reportTelVerify', this.params)
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '手机号码校验失败')
          return
        }
        this.oldTel = this.params.customerTel
        if (data.validateStatus && data.validateStatus === 'self_report') {
          uni.showModal({
            title: '温馨提示',
            content: '该电话号码已建报备且未失效，请勿重复新建',
            cancelText: '取消',
            confirmText: '查看',
            success: (res) => {
              if (res.confirm) {
                this.$jumpTo({
                  name: 'reportInfo',
                  params: {
                    reportId: data.reportId
                  }
                })
              } else if (res.cancel) {
                uni.navigateBack()
              }
            }
          })
        } else if (data.validateStatus === 'market_report') {
          uni.showModal({
            title: '温馨提示',
            content: '该电话号码商场内已有其他人报备，确认继续填写？',
            cancelText: '取消',
            confirmText: '确认',
            confirmColor: '#4378ff',
            success: (res) => {
              if (res.confirm) {
              } else if (res.cancel) {
                uni.navigateBack()
              }
            }
          })
        }
        // validateStatus = self_report 时，为第一个弹窗
        // validateStatus = market_report 时，为第二个弹窗
        // customerSource 有值则表示为总部电商
        data.customerSource && (this.params.customerSource = 'customer_source_zbds')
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
