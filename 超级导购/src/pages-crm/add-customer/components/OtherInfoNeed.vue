<template>
  <sl-collapse title="需求信息" icon="xuqiuxinxi" iconColor="#fff" iconSize="24rpx" showLine @change="collapseChange">
    <template #content>
      <sl-cell
        title="客户预算（元）"
        titleSize="30rpx"
        titleWidth="220rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
      >
        <FormInput v-model="params.customerBudget" place="customerBudget" />
      </sl-cell>
      <sl-cell
        title="家庭成员"
        titleSize="30rpx"
        titleWidth="220rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="showPickerFn('houseFamily')"
        @contentClick="showPickerFn('houseFamily')"
      >
        <view class="op-flex op-flex-end">
          <text :class="[params.houseFamily ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.houseFamily || '请选择家庭成员' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="预计进店时间"
        titleSize="30rpx"
        titleWidth="220rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="timeShowPicker = true"
        @contentClick="timeShowPicker = true"
      >
        <u-datetime-picker
          :show="timeShowPicker"
          :value="Number(new Date())"
          mode="datetime"
          :minDate="timePickerMinDate"
          :maxDate="timePickerMaxDate"
          @confirm="pickerConfirmTime"
          @cancel="timeShowPicker = false"
        ></u-datetime-picker>
        <view>
          <FormInput :value="formatDate(params.arriveDt, 'yyyy-MM-dd HH:mm')" place="arriveDt" :disabled="true"></FormInput>
        </view>
      </sl-cell>
      <sl-cell
        title="是否星标"
        titleSize="30rpx"
        titleWidth="220rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="showPickerFn('customerRank')"
        @contentClick="showPickerFn('customerRank')"
        :border="showLine"
      >
        <!-- <FormRadio v-model="params.customerRank" :options="dicObj.ROOT_MTDS_StarCustomer"></FormRadio> -->
        <view class="op-flex op-flex-end">
          <text :class="[params.customerRank ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.customerRank || '请选择是否星标' }}
          </text>
        </view>
      </sl-cell>
      <template v-if="showLine">
        <sl-cell
          title="是否已进店"
          titleSize="30rpx"
          titleWidth="220rpx"
          contentSize="30rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          arrowRight
          @onClick="showPickerFn('arriveStatus')"
          @contentClick="showPickerFn('arriveStatus')"
        >
          <!-- <FormRadio v-model="params.arriveStatus" :options="dicObj.ROOT_MTDS_arrive_status"></FormRadio> -->
          <view class="op-flex op-flex-end">
            <text :class="[params.arriveStatus ? 'op-color-333' : 'op-color-999']">
              {{ paramsName.arriveStatus || '请选择是否已进店' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell
          title="是否了解欧派"
          titleSize="30rpx"
          titleWidth="200rpx"
          contentSize="30rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          arrowRight
          @onClick="showPickerFn('hasKnowOppein')"
          @contentClick="showPickerFn('hasKnowOppein')"
          :border="!showLine"
        >
          <view class="op-flex op-flex-end">
            <text :class="[params.hasKnowOppein ? 'op-color-333' : 'op-color-999']">
              {{ paramsName.hasKnowOppein || '请选择是否了解欧派' }}
            </text>
          </view>
          <!-- <FormRadio v-model="params.hasKnowOppein" :options="dicObj.ROOT_MTDS_shifouliaojieoupai"></FormRadio> -->
        </sl-cell>
      </template>
      <root-portal>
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
      </root-portal>
    </template>
  </sl-collapse>
</template>

<script>
import { mapActions } from 'vuex'
import { formatDate, getSubsetFromArray } from '@/utils/tools'
import FormInput from './FormInput'
export default {
  components: {
    FormInput
  },
  data() {
    return {
      showLine: false,
      timeShowPicker: false,
      showPicker: false,
      pickerKey: '',
      pickerList: [],
      params: {
        customerBudget: '', // 客户预算
        houseFamily: '', // 家庭成员
        arriveDt: '', // 客户预计进店时间，精确到年月。有值时或建档时显示。
        customerRank: '', // 是否星标
        arriveStatus: '', // 是否已进店
        hasKnowOppein: '' // 是否了解欧派
      },
      paramsName: {
        customerRank: '', // 是否星标
        arriveStatus: '', // 是否已进店
        houseFamily: '', // 家庭成员
        hasKnowOppein: ''
      },
      // 字段对应字典列表
      dicKey: {
        houseFamily: 'ROOT_MTDS_family',
        customerRank: 'ROOT_MTDS_StarCustomer',
        arriveStatus: 'ROOT_MTDS_arrive_status',
        hasKnowOppein: 'ROOT_MTDS_shifouliaojieoupai'
      },
      dicObj: {
        ROOT_MTDS_family: [], // 家庭成员
        ROOT_MTDS_StarCustomer: [], //是否星标
        ROOT_MTDS_arrive_status: [], //是否已进店
        ROOT_MTDS_shifouliaojieoupai: [] //是否了解欧派
      }
    }
  },
  computed: {
    timePickerMinDate() {
      const today = new Date().getTime()
      return new Date(-today + 24 * 60 * 60 * 1000 * 365 * 100).getTime()
    },
    timePickerMaxDate() {
      const today = new Date().getTime()
      return new Date(today + 24 * 60 * 60 * 1000 * 365 * 100).getTime()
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
    formatDate,
    async initData(obj = null) {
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
        this.setParamsName()
      }
    },
    setParamsName() {
      if (this.params.customerRank) {
        this.paramsName.customerRank = getSubsetFromArray(this.dicObj.ROOT_MTDS_StarCustomer, 'value', this.params.customerRank, 'label')
      }
      if (this.params.arriveStatus) {
        this.paramsName.arriveStatus = getSubsetFromArray(this.dicObj.ROOT_MTDS_arrive_status, 'value', this.params.arriveStatus, 'label')
      }
      if (this.params.houseFamily) {
        this.paramsName.houseFamily = getSubsetFromArray(this.dicObj.ROOT_MTDS_family, 'value', this.params.houseFamily, 'label')
      }
      if (this.params.hasKnowOppein) {
        this.paramsName.hasKnowOppein = getSubsetFromArray(
          this.dicObj.ROOT_MTDS_shifouliaojieoupai,
          'value',
          this.params.hasKnowOppein,
          'label'
        )
      }
    },
    collapseChange() {
      this.showLine = !this.showLine
    },
    showPickerFn(key) {
      this.pickerList = this.dicObj[this.dicKey[key]]
      this.pickerKey = key
      this.showPicker = true
    },
    pickerConfirm(e) {
      this.params[this.pickerKey] = e.value.length && e.value[0]['value']
      this.paramsName[this.pickerKey] = e.value.length && e.value[0]['label']
      this.showPicker = false
    },
    pickerConfirmTime({ value }) {
      this.params.arriveDt = value
      this.timeShowPicker = false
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
