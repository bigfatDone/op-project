<template>
  <sl-collapse title="房屋信息" icon="fangwuxinxi" iconColor="#fff" iconSize="24rpx" toggler @change="collapseChange">
    <template #content>
      <sl-cell
        title="是否已交房"
        titleSize="30rpx"
        titleWidth="160rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="showPickerFn('hasDelivered')"
      >
        <!-- <FormRadio v-model="params.hasDelivered" :options="dicObj.ROOT_MTDS_house_delivered"></FormRadio> -->
        <view class="op-flex op-flex-end" @click="showPickerFn('hasDelivered')">
          <text :class="[params.hasDelivered ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.hasDelivered || '请选择是否已交房' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="房屋状态"
        titleSize="30rpx"
        titleWidth="140rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="showPickerFn('houseStatus')"
      >
        <view class="op-flex op-flex-end" @click="showPickerFn('houseStatus')">
          <text :class="[params.houseStatus ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.houseStatus || '请选择房屋状态' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell title="户型" titleSize="30rpx" titleWidth="100rpx" contentSize="30rpx" padding="24rpx 36rpx" :border="false">
        <view class="op-flex-x-center">
          <u-input
            v-model="params.houseSpaceS"
            border="bottom"
            type="number"
            inputAlign="right"
            fontSize="30rpx"
            disabledColor="none"
            @input="emitInput"
            @blur="emitBlur"
            @focus="showScreen"
            placeholderStyle="color:#999"
            :customStyle="{ padding: 0 }"
          />
          室
          <u-input
            v-model="params.houseSpaceT"
            border="bottom"
            type="number"
            inputAlign="right"
            fontSize="30rpx"
            disabledColor="none"
            @input="emitInput"
            @blur="emitBlur"
            @focus="showScreen"
            placeholderStyle="color:#999"
            :customStyle="{ padding: 0 }"
          />
          厅
          <u-input
            v-model="params.houseSpaceW"
            border="bottom"
            type="number"
            inputAlign="right"
            fontSize="30rpx"
            disabledColor="none"
            @input="emitInput"
            @blur="emitBlur"
            placeholderStyle="color:#999"
            :customStyle="{ padding: 0 }"
          />
          卫
        </view>
      </sl-cell>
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
import { getSubsetFromArray } from '@/utils/tools'
import FormInput from './FormInput'
export default {
  components: {
    FormInput
  },
  data() {
    return {
      showLine: false,
      showPicker: false,
      pickerKey: '',
      pickerList: [],
      // 房屋信息
      params: {
        hasDelivered: '', // 是否已交房
        houseStatus: '', // 房屋状态
        houseSpaceS: '', // 室
        houseSpaceT: '', // 厅
        houseSpaceW: '' // 卫
      },
      paramsName: {
        hasDelivered: '', // 是否已交房
        houseStatus: '' // 房屋状态
      },
      // 字段对应字典列表
      dicKey: {
        houseStatus: 'ROOT_MTDS_home_status',
        gardenType: 'ROOT_MTDS_house_garden_type',
        hasDelivered: 'ROOT_MTDS_house_delivered',
        houseDecorationStyle: 'ROOT_MTDS_house_decoration_style',
        houseWholeStyle: 'ROOT_MTDS_house_whole_style'
        // houseDecorationProgress: 'ROOT_MTDS_house_decoration_progress',
      },
      dicObj: {
        ROOT_MTDS_home_status: [], // 房屋状态
        ROOT_MTDS_house_garden_type: [], // 楼盘类型
        ROOT_MTDS_house_delivered: [], // 是否已交房
        // ROOT_MTDS_house_decoration_progress: [], // 施工进度
        ROOT_MTDS_house_decoration_style: [], // 产品风格
        ROOT_MTDS_house_whole_style: [] // 全屋系列
      }
    }
  },
  watch: {
    params: {
      handler(n) {
        uni.$emit('updateParams', { ...n })
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    emitInput(e) {
      this.$emit('input', e)
    },
    emitBlur() {
      this.$emit('blur')
    },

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
      if (this.params.hasDelivered) {
        this.paramsName.hasDelivered = getSubsetFromArray(this.dicObj.ROOT_MTDS_house_delivered, 'value', this.params.hasDelivered, 'label')
      }
      if (this.params.houseStatus) {
        this.paramsName.houseStatus = getSubsetFromArray(this.dicObj.ROOT_MTDS_home_status, 'value', this.params.houseStatus, 'label')
      }
    },
    collapseChange() {
      this.showLine = !this.showLine
      /* this.$nextTick(() => {
        this.$set(this, 'params', this.params)
      }) */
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
