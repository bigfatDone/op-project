<template>
  <sl-collapse title="建档信息" icon="jiandangxinxi" iconColor="#fff" iconSize="24rpx" showLine @change="collapseChange">
    <template #content>
      <sl-cell
        title="客户来源"
        titleSize="30rpx"
        titleWidth="160rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        :required="true"
        arrowRight
        @onClick="showPickerFn('customerSource')"
        :border="customerSourceBorder"
      >
        <view class="op-flex op-flex-end" @click="showPickerFn('customerSource')">
          <text :class="[paramsName.customerSource ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.customerSource || '请选择客户来源' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="渠道来源(企业合作)"
        titleSize="30rpx"
        titleWidth="300rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="showPickerFn('sourceChannel')"
        :required="params.customerSource === 'enterprise_cooperation'"
        v-if="(showLine && params.customerSource === 'enterprise_cooperation') || params.customerSource === 'enterprise_cooperation'"
      >
        <view class="op-flex op-flex-end" @click="showPickerFn('sourceChannel')">
          <text :class="[params.sourceChannel ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.sourceChannel || '请选择' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="第三方推荐人"
        titleSize="30rpx"
        titleWidth="300rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        :required="params.customerSource === 'customer_source_dsftj'"
        v-if="showLine || params.customerSource === 'customer_source_dsftj'"
        @onClick="toSelectOption('thirdRefererName')"
        @contentClick="toSelectOption('thirdRefererName')"
      >
        <view class="op-flex op-flex-end" @click="toSelectOption('thirdRefererName')">
          <text :class="[params.thirdRefererName ? 'op-color-333' : 'op-color-999']">
            {{ params.thirdRefererName || '请选择第三方推荐人' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="第三方公司"
        titleSize="30rpx"
        titleWidth="300rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        v-if="showLine || params.customerSource === 'customer_source_dsftj'"
        :border="showLine || params.customerSource !== 'customer_source_dsftj'"
      >
        <FormInput v-model="paramsName.thirdCompanyName" place="thirdCompanyName" :disabled="true" />
      </sl-cell>
      <sl-cell
        title="选择报备项目"
        titleSize="30rpx"
        titleWidth="240rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        :required="params.customerSource === 'customer_source_zjhz' || params.customerSource === 'customer_source_zqng'"
        v-if="isShowReportProject"
        @onClick="toSelectOption('reportProject')"
        @contentClick="toSelectOption('reportProject')"
      >
        <view class="op-flex op-flex-end">
          <text :class="[paramsName.reportProjectName ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.reportProjectName || '请选择报备项目' }}
          </text>
        </view>
      </sl-cell>
      <template v-if="showLine"></template>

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
import FormInput from './FormInput'
import { getSubsetFromArray } from '@/utils/tools'
import { mapGetters } from 'vuex'
export default {
  components: {
    FormInput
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
      judgeSelectDecorate: false, // 是否已选装品类
      customerVerifyRepeat: false, // 是否重复建档
      pickerKey: '',
      pickerList: [],
      params: {
        customerSource: 'customer_source_zrjd', // 客户来源
        favourablePackageList: [], // 客户分类
        zgjProjectDecorateList: [], // 关联项目(装修)
        sourceChannel: '', // 渠道来源(企业合作)
        projectDecorateList: [], // 关联项目(装企报备)
        projectBagList: [], // 拎包项目
        thirdRefererName: '', // 第三方推荐人
        thirdRefereeId: '', // 第三方推荐人id
        thirdCompanyName: '', // 第三方公司
        introduceCustomerName: '', // 老介新推荐人名称
        introduceCustomerId: '', // 老介新推荐人id
        reportProjectName: '', // 报备项目名
        reportProjectList: [] // 报备项目
      },
      // 显示用中文名，键名与对应字段一致
      paramsName: {
        customerSource: '自然进店', // 客户来源
        zgjProjectDecorateList: '', // 关联项目(装修)
        sourceChannel: '', // 渠道来源(企业合作)
        projectDecorateList: '', // 关联项目(装企报备)
        projectBagList: '', // 关联拎包项目
        thirdRefererName: '', // 第三方推荐人
        thirdCompanyName: '', // 第三方公司
        introduceCustomerName: '', // 老介新推荐人
        reportProjectName: '' // 报备项目名
      },
      customerCategoryOptions: [], //客户分类下拉
      // 字段对应字典列表
      dicKey: {
        customerSource: 'ROOT_MTDS_customer_source',
        sourceChannel: 'sourceChannel'
      },
      dicObj: {
        ROOT_MTDS_customer_source: [], // 客户来源
        ROOT_MTDS_introduct_order_mode: [], //带单方式
        ROOT_MTDS_create_label: [], // 二次建档
        sourceChannel: [] // 渠道来源(企业合作)，当客户来源选择企业合作的时候，通过getCooperationDict方法获取
      },
      isSpecified: false // 是否指定的事业线'OP-GF1', 'OP-DG0'
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    customerSourceBorder() {
      return (
        this.showLine ||
        this.judgeSelectDecorate ||
        this.customerVerifyRepeat ||
        this.params.customerSource === 'customer_source_dsftj' ||
        this.params.customerSource === 'customer_source_ljx' ||
        this.params.customerSource === 'enterprise_cooperation' ||
        this.params.customerSource === 'customer_source_lbkh'
      )
    },
    isShowReportProject() {
      // customer_source_zqng: 政企内购; customer_source_xqtg: 小区团购; customer_source_qtxm: 其他项目
      const showList = ['customer_source_zqng', 'customer_source_xqtg', 'customer_source_qtxm']
      return showList.includes(this.params.customerSource)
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
    async initData(obj = null) {
      await this.getMarketClassify()
      const dictTypeList = Object.keys(this.dicObj)
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      dictTypeList.forEach((item) => {
        this.dicObj[item] = resData[item]
        if (item === 'ROOT_MTDS_customer_source') {
          // 不是广州分公司营销线和东莞直营营销线,去掉小区团购、其他项目
          if (!this.isSpecified) {
            this.dicObj[item] = this.dicObj[item].filter((e) => !['customer_source_xqtg', 'customer_source_qtxm'].includes(e.value))
          }
        }
      })
      uni.$on('judgeSelectDecorate', (status) => {
        this.judgeSelectDecorate = status
      })

      if (obj) {
        const newParams = {}
        Object.keys(this.params).forEach((key) => {
          newParams[key] = obj[key]
        })
        this.params = newParams
        this.setParamsName()
      }
      if (this.params.customerSource === 'enterprise_cooperation') {
        this.getCooperationDict()
      }
    },
    setParamsName() {
      if (this.params.customerSource) {
        this.paramsName.customerSource = getSubsetFromArray(
          this.dicObj.ROOT_MTDS_customer_source,
          'value',
          this.params.customerSource,
          'label'
        )
      }

      if (this.params.sourceChannel) {
        this.paramsName.sourceChannel = getSubsetFromArray(this.dicObj.sourceChannel, 'value', this.params.sourceChannel, 'label')
      }

      // 第三方推荐人
      this.paramsName.thirdRefererName = this.params.thirdRefererName
      // 第三方公司
      this.paramsName.thirdCompanyName = this.params.thirdCompanyName

      this.paramsName.reportProjectName =
        this.params.reportProjectList && this.params?.reportProjectList.length && this.params?.reportProjectList[0]?.['businessName']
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
      if (this.pickerKey === 'customerSource' && e.value[0]['value'] === 'enterprise_cooperation') {
        this.getCooperationDict()
      }
      if (this.pickerKey === 'customerSource' && e.value[0]['value'] !== 'enterprise_cooperation') {
        this.params.sourceChannel = '' // 非企业合作清除 渠道来源
        this.paramsName.sourceChannel = '' // 非企业合作清除 渠道来源
      }
    },
    // 获取渠道来源
    async getCooperationDict() {
      if (this.dicObj.sourceChannel.length) {
        return
      }
      const { status, data, message } = await this.$http('customer/getDictHierarchyCacheChildrenListByTypeAndComposeValues', {
        type: 'ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL',
        composeDictValues: '104'
      })
      if (!status) {
        this.$Toast(message || '标签品牌品类失败')
        return
      }
      data.forEach((item) => {
        item.value = item.composeDictValues
        item.label = item.dictLabel
      })
      this.dicObj.sourceChannel = data
    },

    // 跳转页面选择值
    toSelectOption(type) {
      // 确保输入框失去焦点
      uni.hideKeyboard()
      setTimeout(() => {
        const obj = {
          // 第三方推荐人
          thirdRefererName: () => {
            uni.$on('thirdPartyRecommend', (data) => {
              this.params.thirdRefereeId = data.id
              this.params.thirdRefererName = data.name
              this.params.thirdCompanyName = data.companyName
              this.paramsName.thirdRefererName = data.name
              this.paramsName.thirdCompanyName = data.companyName
            })
            this.$jumpTo({
              name: 'third-party-recommend',
              params: {}
            })
          },
          reportProject: () => {
            if ('customer_source_xqtg' === this.params.customerSource && !this.baseParams.customerAddress) {
              this.$Toast('小区团购需填写详细地址才能选择报备项目')
              return
            }
            uni.$on('selectReportProject', (data) => {
              if (this.params.customerSource === 'customer_source_zjhz') {
                this.params.reportProjectList = [{ businessId: data.id, businessName: data.cooperativeBrandName }]
                this.paramsName.reportProjectName = data.cooperativeBrandName
              } else if (this.isSpecified) {
                this.params.reportProjectList = [{ businessId: data.reportNo, businessName: data.projectName }]
                this.paramsName.reportProjectName = data.projectName
              } else {
                this.params.reportProjectList = [{ businessId: data.id, businessName: data.govEnterpriseName }]
                this.paramsName.reportProjectName = data.govEnterpriseName
              }
            })
            const params = {
              customerSource: this.params.customerSource,
              reportId: this.baseParams.id,
              isSpecified: this.isSpecified
            }
            if ('customer_source_xqtg' === this.params.customerSource) {
              params.address = this.baseParams.customerAddress
            }
            this.$jumpTo({
              name: 'report-project-list',
              params
            })
          }
        }
        obj[type] && obj[type]()
      }, 300)
    },
    // 获取商场事业线
    async getMarketClassify() {
      const { status, data } = await this.$http('common/selectOrgBelongMarketClassifyListByOrgId', { orgId: this.userInfo?.orgId })
      if (!status) {
        return
      }
      if (status && data) {
        const filterList = data.filter((item) => ['OP-GF1', 'OP-DG0'].includes(item.orgBelongMarketClassify)) || []
        this.isSpecified = filterList.length > 0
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
