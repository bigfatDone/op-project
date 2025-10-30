<template>
  <sl-collapse title="房屋信息" icon="fangwuxinxi" iconColor="#fff" iconSize="24rpx" showLine @change="collapseChange">
    <template #content>
      <sl-cell title="户型" titleSize="30rpx" titleWidth="100rpx" contentSize="30rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx">
        <view class="op-flex op-flex-column op-flex-items-end">
          <view class="op-flex-x-center" style="width: 420rpx">
            <FormInput v-model="params.houseSpaceS" border="bottom" type="number" :customStyle="{ padding: 0 }" />
            室
            <FormInput v-model="params.houseSpaceT" border="bottom" type="number" :customStyle="{ padding: 0 }" />
            厅
            <FormInput v-model="params.houseSpaceW" border="bottom" type="number" :customStyle="{ padding: 0 }" />
            卫
          </view>
          <view class="op-flex-x-center op-nowrap" style="width: 280rpx">
            <FormInput v-model="params.houseSpaceC" border="bottom" type="number" :customStyle="{ padding: 0 }" />
            厨
            <FormInput v-model="params.houseSpaceY" border="bottom" type="number" :customStyle="{ padding: 0 }" />
            阳台
          </view>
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
        @onClick="showHouseStatusPicker = true"
        @contentClick="showHouseStatusPicker = true"
      >
        <view class="op-flex op-flex-end">
          <text :class="[params.houseStatus ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.houseStatus || '请选择房屋状态' }} {{ paramsName.houseStatusTwo }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="楼盘类型"
        titleSize="30rpx"
        titleWidth="140rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="showPickerFn('gardenType')"
        @contentClick="showPickerFn('gardenType')"
      >
        <view class="op-flex op-flex-end">
          <text :class="[params.gardenType ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.gardenType || '请选择楼盘类型' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="是否已交房"
        titleSize="30rpx"
        titleWidth="160rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="showPickerFn('hasDelivered')"
        @contentClick="showPickerFn('hasDelivered')"
        :border="showLine"
      >
        <!-- <FormRadio v-model="params.hasDelivered" :options="dicObj.ROOT_MTDS_house_delivered"></FormRadio> -->
        <view class="op-flex op-flex-end">
          <text :class="[params.hasDelivered ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.hasDelivered || '请选择是否已交房' }}
          </text>
        </view>
      </sl-cell>
      <template v-if="showLine">
        <!-- <sl-cell
          title="施工进度"
          titleSize="30rpx"
          titleWidth="140rpx"
          contentSize="30rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          arrowRight
          @onClick="showPickerFn('houseDecorationProgress')"
        >
          <view class="op-flex op-flex-end" @click="showPickerFn('houseDecorationProgress')">
            <text :class="[params.houseDecorationProgress ? 'op-color-333' : 'op-color-999']">
              {{ paramsName.houseDecorationProgress || '请选择施工进度' }}
            </text>
          </view>
        </sl-cell> -->
        <sl-cell
          title="产品风格"
          titleSize="30rpx"
          titleWidth="140rpx"
          contentSize="30rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
        >
          <view>
            <u-checkbox-group v-model="params.houseDecorationStyle" placement="row" iconPlacement="right">
              <view class="op-flex-1 op-flex op-flex-end op-flex-wrap">
                <u-checkbox
                  v-for="(item, index) in dicObj.ROOT_MTDS_house_decoration_style"
                  :key="index"
                  :label="item.label"
                  :name="item.value"
                  :customStyle="{ margin: '10rpx 0 10rpx 64rpx' }"
                ></u-checkbox>
              </view>
            </u-checkbox-group>
          </view>
        </sl-cell>
        <sl-cell
          title="全屋系列"
          titleSize="30rpx"
          titleWidth="140rpx"
          contentSize="30rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          arrowRight
          @onClick="showPickerFn('houseWholeStyle')"
          @contentClick="showPickerFn('houseWholeStyle')"
          :border="!showLine"
        >
          <!-- <FormRadio v-model="params.houseWholeStyle" :options="dicObj.ROOT_MTDS_house_whole_style"></FormRadio> -->
          <view class="op-flex op-flex-end">
            <text :class="[params.houseWholeStyle ? 'op-color-333' : 'op-color-999']">
              {{ paramsName.houseWholeStyle || '请选择全屋系列' }}
            </text>
          </view>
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
        <!-- 房屋状态 联动选择器 -->
        <u-picker
          ref="uPicker"
          :show="showHouseStatusPicker"
          :columns="houseStatusPickerList"
          :closeOnClickOverlay="true"
          keyName="label"
          @change="houseStatusChangeHandler"
          @confirm="houseStatusPickerConfirm"
          @cancel="showHouseStatusPicker = false"
          @close="showHouseStatusPicker = false"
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
      showHouseStatusPicker: false,
      // 房屋信息
      params: {
        hasDelivered: '', // 是否已交房
        houseStatus: '', // 房屋状态
        houseStatusTwo: '', // 房屋状态二级
        gardenType: '', // 楼盘类型
        houseSpaceS: '', // 室
        houseSpaceT: '', // 厅
        houseSpaceW: '', // 卫
        houseSpaceC: '', // 厨房
        houseSpaceY: '', // 阳台
        houseDecorationStyle: [], // 产品风格
        houseWholeStyle: '' // 全屋系列
        // houseDecorationProgress: '' // 施工进度
      },
      paramsName: {
        hasDelivered: '', // 是否已交房
        houseStatus: '', // 房屋状态
        houseStatusTwo: '', // 房屋状态
        gardenType: '', // 楼盘类型
        houseWholeStyle: '' // 全屋系列
        // houseDecorationProgress: '' // 施工进度
      },
      houseStatusPickerList: [],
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
        ROOT_MTDS_home_status_maopi: [], // 房屋状态-毛坯
        ROOT_MTDS_home_status_quangai: [], // 房屋状态-全改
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
        uni.$emit('updateParams', { ...n, houseDecorationStyle: n.houseDecorationStyle && n.houseDecorationStyle.join(',') })
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async initData(obj = null) {
      const dictTypeList = Object.keys(this.dicObj)
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      dictTypeList.forEach((item) => {
        this.dicObj[item] = resData[item]
      })
      this.houseStatusPickerList = [
        this.dicObj.ROOT_MTDS_home_status.filter((x) => x.type === 'ROOT_MTDS_home_status'),
        this.dicObj.ROOT_MTDS_home_status_maopi
      ]
      if (obj) {
        const newParams = {}
        Object.keys(this.params).forEach((key) => {
          newParams[key] = key === 'houseDecorationStyle' && obj[key] ? obj[key].split(',') : obj[key]
        })
        this.params = newParams
        this.setParamsName()
      }
      console.log('this.dicObj', this.dicObj)
    },
    setParamsName() {
      if (this.params.hasDelivered) {
        this.paramsName.hasDelivered = getSubsetFromArray(this.dicObj.ROOT_MTDS_house_delivered, 'value', this.params.hasDelivered, 'label')
      }
      if (this.params.houseStatus) {
        this.paramsName.houseStatus = getSubsetFromArray(this.dicObj.ROOT_MTDS_home_status, 'value', this.params.houseStatus, 'label')
      }
      if (this.params.houseStatusTwo) {
        this.paramsName.houseStatusTwo = getSubsetFromArray(
          this.dicObj.ROOT_MTDS_home_status_maopi,
          'value',
          this.params.houseStatusTwo,
          'label'
        )
      }
      if (this.params.gardenType) {
        this.paramsName.gardenType = getSubsetFromArray(this.dicObj.ROOT_MTDS_house_garden_type, 'value', this.params.gardenType, 'label')
      }
      if (this.params.houseWholeStyle) {
        this.paramsName.houseWholeStyle = getSubsetFromArray(
          this.dicObj.ROOT_MTDS_house_whole_style,
          'value',
          this.params.houseWholeStyle,
          'label'
        )
      }
    },
    collapseChange() {
      this.showLine = !this.showLine
      console.log(this.params)
      /* this.$nextTick(() => {
        this.$set(this, 'params', this.params)
      }) */
    },
    getHouseDecorationStyle(item) {
      console.log(item)
      this.params.houseDecorationStyle = item.join(',')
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
    houseStatusChangeHandler(e) {
      const {
        columnIndex,
        // value,
        values, // values为当前变化列的数组内容
        index,
        // 微信小程序无法将picker实例传出来，只能通过ref操作
        picker = this.$refs.uPicker
      } = e
      console.log('houseStatusChangeHandler value', e)
      // 当第一列值发生变化时，变化第二列(后一列)对应的选项
      if (columnIndex === 0) {
        // console.log('values[0][index[0]]', values[0][index])
        const nextList = this.dicObj[values[0][index].code] || []
        // console.log('nextList', nextList)
        // picker为选择器this实例，变化第二列对应的选项
        picker.setColumnValues(1, nextList)
      }
    },
    houseStatusPickerConfirm(e) {
      // console.log('houseStatusPickerConfirm', e)
      this.params.houseStatus = e.value[0] && e.value[0]['value']
      this.paramsName.houseStatus = e.value[0] && e.value[0]['label']
      this.params.houseStatusTwo = (e.value[1] && e.value[1]['value']) || ''
      this.paramsName.houseStatusTwo = (e.value[1] && e.value[1]['label']) || ''
      this.showHouseStatusPicker = false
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
