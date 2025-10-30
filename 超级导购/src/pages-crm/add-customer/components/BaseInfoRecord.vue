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
        :disabled="!selectCustomerSource || !!projectIntroduceChargeOffId"
        arrowRight
        @onClick="showPickerFn('customerSource')"
        @contentClick="showPickerFn('customerSource')"
        :border="customerSourceBorder"
      >
        <view class="op-flex op-flex-end">
          <text :class="[paramsName.customerSource && !projectIntroduceChargeOffId ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.customerSource || '请选择客户来源' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="二级客户来源"
        titleSize="30rpx"
        titleWidth="300rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="showPickerFn('secondCustomerSource')"
        @contentClick="showPickerFn('secondCustomerSource')"
        required
        v-if="params.customerSource === 'customer_source_zyzzqd'"
      >
        <view class="op-flex op-flex-end">
          <text :class="[params.secondCustomerSource ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.secondCustomerSource || '请选择' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="客户分类"
        titleSize="30rpx"
        titleWidth="160rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        :required="false"
        arrowRight
        @onClick="showPickerFn('customerCategory')"
        @contentClick="showPickerFn('customerCategory')"
        :border="customerSourceBorder"
      >
        <view class="op-flex op-flex-end">
          <text class="op-color-999" v-if="!params.favourablePackageList || !params.favourablePackageList.length">
            {{ '请选择客户分类' }}
          </text>
          <view v-else>
            <u-tag
              plain
              closable
              size="mini"
              :text="tag.businessName"
              v-for="(tag, tagIndex) in params.favourablePackageList"
              :key="tagIndex"
              @close="closeTag(tagIndex)"
            ></u-tag>
          </view>
        </view>
      </sl-cell>
      <sl-cell
        v-if="isDirectly"
        title="小区"
        titleSize="30rpx"
        titleWidth="160rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        :required="isDirectly"
        arrowRight
        @onClick="chooseCommunity"
        @contentClick="chooseCommunity"
      >
        <view class="op-flex op-flex-end">
          <text :class="[paramsName.communityList ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.communityList || '请选择小区' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="营销活动"
        titleSize="30rpx"
        titleWidth="150rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        :required="activityValid"
        @onClick="toSelectOption('activityIds')"
        @contentClick="toSelectOption('activityIds')"
      >
        <view class="op-flex op-flex-end op-flex-y-center">
          <template v-if="params.activityIds && params.activityIds.length">
            <u-tag
              size="mini"
              closable
              :text="item"
              v-for="(item, index) in paramsName.activityIds"
              :key="index"
              @close.stop="deleteActivity(index)"
            ></u-tag>
          </template>
          <text v-else class="op-color-999">请选择营销活动</text>
        </view>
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
      <sl-cell
        v-if="isDirectly"
        title="关联点将"
        titleSize="30rpx"
        titleWidth="160rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="chooseInstructors"
        @contentClick="chooseInstructors"
      >
        <view class="op-flex op-flex-end">
          <text :class="[paramsName.instructorsList ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.instructorsList || '请选择点将' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="关联项目"
        titleSize="30rpx"
        titleWidth="160rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        :required="isRequireProject"
        v-if="judgeSelectDecorate"
        :border="!judgeSelectDecorate"
        @onClick="toSelectOption('zgjProjectDecorateList')"
        @contentClick="toSelectOption('zgjProjectDecorateList')"
      >
        <view class="op-flex op-flex-end">
          <text :class="[paramsName.zgjProjectDecorateList ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.zgjProjectDecorateList || '请选择关联项目' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="二次建档标签"
        titleSize="30rpx"
        titleWidth="240rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="showPickerFn('createLabel')"
        @contentClick="showPickerFn('createLabel')"
        :required="customerVerifyRepeat"
        v-if="customerVerifyRepeat"
        :border="showLine || !customerVerifyRepeat"
      >
        <view class="op-flex op-flex-end">
          <text :class="[params.createLabel ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.createLabel || '请选择二次建档标签' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="渠道来源"
        titleSize="30rpx"
        titleWidth="300rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        v-if="showLine && !showSourceChannel && params.sourceChannel"
      >
        <view class="op-flex op-flex-end">
          <text :class="[params.sourceChannelText ? 'op-color-333' : 'op-color-999']">
            {{ params.sourceChannelText }}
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
        @contentClick="showPickerFn('sourceChannel')"
        :required="params.customerSource === 'enterprise_cooperation'"
        v-if="showLine && showSourceChannel"
      >
        <view class="op-flex op-flex-end">
          <text :class="[params.sourceChannel ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.sourceChannel || '请选择' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="关联项目(装企报备)"
        titleSize="30rpx"
        titleWidth="300rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="toSelectOption('projectDecorateList')"
        @contentClick="toSelectOption('projectDecorateList')"
        :required="params.customerSource === 'enterprise_cooperation' && params.sourceChannel === '104329'"
        v-if="(showLine && params.customerSource === 'enterprise_cooperation') || params.customerSource === 'enterprise_cooperation'"
        :border="showLine || params.customerSource !== 'enterprise_cooperation'"
      >
        <view class="op-flex op-flex-end">
          <text :class="[paramsName.projectDecorateList ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.projectDecorateList || '请选择' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="关联拎包项目"
        titleSize="30rpx"
        titleWidth="240rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        @onClick="toSelectOption('projectBagList')"
        @contentClick="toSelectOption('projectBagList')"
        :required="true"
        v-if="(showLine && params.customerSource === 'customer_source_lbkh') || params.customerSource === 'customer_source_lbkh'"
        :border="showLine || params.customerSource !== 'customer_source_lbkh'"
      >
        <view class="op-flex op-flex-end">
          <text :class="[paramsName.projectBagList ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.projectBagList || '请选择' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="第三方推荐人"
        titleSize="30rpx"
        titleWidth="240rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        :required="params.customerSource === 'customer_source_dsftj'"
        v-if="showLine || params.customerSource === 'customer_source_dsftj'"
        @onClick="toSelectOption('thirdRefererName')"
        @contentClick="toSelectOption('thirdRefererName')"
      >
        <view class="op-flex op-flex-end">
          <text :class="[params.thirdRefererName ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.thirdRefererName || '请选择第三方推荐人' }}
          </text>
        </view>
      </sl-cell>
      <sl-cell
        title="第三方公司"
        titleSize="30rpx"
        titleWidth="240rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        :required="params.customerSource === 'customer_source_dsftj'"
        v-if="showLine || params.customerSource === 'customer_source_dsftj'"
        :border="showLine || params.customerSource !== 'customer_source_dsftj'"
      >
        <FormInput v-model="paramsName.thirdCompanyName" place="thirdCompanyName" :disabled="true" />
      </sl-cell>
      <sl-cell
        title="老介新推荐人"
        titleSize="30rpx"
        titleWidth="240rpx"
        contentSize="30rpx"
        padding="24rpx 36rpx"
        borderIndent="0 24rpx 0 36rpx"
        arrowRight
        :required="params.customerSource === 'customer_source_ljx'"
        v-if="showLine || params.customerSource === 'customer_source_ljx'"
        :border="showLine || params.customerSource !== 'customer_source_ljx'"
        @onClick="toSelectOption('introduceCustomerName')"
        @contentClick="toSelectOption('introduceCustomerName')"
      >
        <view class="op-flex op-flex-end">
          <text :class="[params.introduceCustomerName ? 'op-color-333' : 'op-color-999']">
            {{ paramsName.introduceCustomerName || '请选择老介新推荐人' }}
          </text>
        </view>
      </sl-cell>
      <template v-if="showLine">
        <sl-cell
          titleSize="30rpx"
          titleWidth="180rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          arrowRight
          @onClick="showPickerFn('subsidyType')"
          @contentClick="showPickerFn('subsidyType')"
        >
          <view slot="title" @click="showSubsidyTypeTip">
            <u-text suffixIcon="question-circle" :iconStyle="toIconStyle" text="国补类型"></u-text>
          </view>

          <view class="op-flex op-flex-end">
            <text class="op-color-999" v-if="!params.subsidyType">
              {{ '请选择国补类型' }}
            </text>
            <view v-else>
              <u-tag plain closable size="mini" :text="params.subsidyType" @close="cleanSubsidyType()"></u-tag>
            </view>
          </view>
        </sl-cell>
        <sl-cell
          title="客户来源备注"
          titleSize="30rpx"
          titleWidth="240rpx"
          contentSize="30rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
        >
          <FormInput v-model="params.customerSourceNotes" place="customerSourceNotes" />
        </sl-cell>
        <sl-cell title="带单方式" titleSize="30rpx" titleWidth="150rpx" padding="24rpx 36rpx" borderIndent="0 24rpx 0 36rpx" arrowRight>
          <view class="op-flex op-flex-end" @click="showPickerFn('introductOrderMode')">
            <text :class="[params.introductOrderMode ? 'op-color-333' : 'op-color-999']">
              {{ paramsName.introductOrderMode || '请选择带单方式' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell
          title="活动卡"
          titleSize="30rpx"
          titleWidth="150rpx"
          contentSize="30rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
        >
          <FormInput v-model="params.activityCard" place="activityCard" />
        </sl-cell>
        <sl-cell
          title="商场自定义标签"
          titleSize="30rpx"
          titleWidth="240rpx"
          contentSize="30rpx"
          padding="24rpx 36rpx"
          borderIndent="0 24rpx 0 36rpx"
          :border="!showLine"
        >
          <FormInput v-model="params.agentTag" place="agentTag" />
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
          ref="pickerRef"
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
    },
    communityList: {
      type: Array,
      default: () => []
    },
    mallIsWhitelist: {
      type: Boolean,
      default: false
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
      serviceId: '',
      params: {
        customerSource: 'customer_source_zrjd', // 客户来源
        favourablePackageList: [], // 客户分类
        zgjProjectDecorateList: [], // 关联项目(装修)
        sourceChannel: '', // 渠道来源(企业合作)
        secondCustomerSource: '', // 二级客户来源
        projectDecorateList: [], // 关联项目(装企报备)
        projectBagList: [], // 拎包项目
        thirdRefererName: '', // 第三方推荐人
        thirdRefereeId: '', // 第三方推荐人id
        thirdCompanyName: '', // 第三方公司
        introduceCustomerName: '', // 老介新推荐人名称
        introduceCustomerId: '', // 老介新推荐人id
        customerSourceNotes: '', //客户来源备注
        introductOrderMode: '', // 带单方式
        activityIds: [], // 营销活动
        activityCard: '', // 活动卡
        agentTag: '', // 商场自定义标签
        createLabel: '', // 二次建档标签
        communityList: [], // 小区列表
        instructorsList: [], // 点将列表
        subsidyType: '',
        reportProjectList: [] // 报备项目
      },
      // 显示用中文名，键名与对应字段一致
      paramsName: {
        customerSource: '自然进店', // 客户来源
        zgjProjectDecorateList: '', // 关联项目(装修)
        sourceChannel: '', // 渠道来源(企业合作)
        secondCustomerSource: '', // 二级客户来源
        projectDecorateList: '', // 关联项目(装企报备)
        projectBagList: '', // 关联拎包项目
        thirdRefererName: '', // 第三方推荐人
        thirdCompanyName: '', // 第三方公司
        introduceCustomerName: '', // 老介新推荐人
        introductOrderMode: '', // 带单方式
        activityIds: [], // 营销活动
        createLabel: '', // 二次建档标签
        communityList: '',
        instructorsList: '',
        subsidyType: '',
        reportProjectName: '' // 报备项目名
      },
      customerCategoryOptions: [], //客户分类下拉
      communityOptions: [], // 小区列表
      // 字段对应字典列表
      dicKey: {
        customerSource: 'ROOT_MTDS_customer_source',
        introductOrderMode: 'ROOT_MTDS_introduct_order_mode',
        createLabel: 'ROOT_MTDS_create_label',
        sourceChannel: 'sourceChannel',
        secondCustomerSource: 'ROOT_MTDS_customer_source_customer_source_zyzzqd',
        subsidyType: 'ROOT_MTDS_customer_subsidy_order_type'
      },
      dicObj: {
        ROOT_MTDS_customer_source: [], // 客户来源
        ROOT_MTDS_introduct_order_mode: [], //带单方式
        ROOT_MTDS_create_label: [], // 二次建档
        sourceChannel: [], // 渠道来源(企业合作)，当客户来源选择企业合作的时候，通过getCooperationDict方法获取
        ROOT_MTDS_customer_source_customer_source_zyzzqd: [], // 渠道来源(直营)
        ROOT_MTDS_customer_subsidy_order_type: [] //国补类型
      },
      isSpecified: false, // 是否指定的事业线'OP-GF1', 'OP-DG0'
      toIconStyle: {
        'font-size': '34rpx',
        'font-weight': '400',
        'padding-left': '10rpx',
        color: '#4378ff'
      },
      isFlayerProducton: false, // 是否已传单
      customerId: '',
      projectIntroduceChargeOffId: '' // 工地报名活动核销ID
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
    isDirectly() {
      return this.mallIsWhitelist
      // return ['S010430', 'S003116', 'S000044'].includes(this.userInfo?.orgNo)
    },
    showSourceChannel() {
      if (!this.serviceId && this.params.customerSource === 'enterprise_cooperation') {
        return true
      } else if (this.serviceId && this.params.customerSource === 'enterprise_cooperation' && this.params.sourceChannel.length === 6) {
        return true
      } else {
        return false
      }
    },
    activityValid() {
      // 校验营销活动: 归属商场属于独立欧铂丽事业线时必填
      // const codeList =
      //   Array.from(new Set(this.userInfo.belongMarketClassifyList.map(({ belongMarketClassify }) => belongMarketClassify))) || []
      // if (codeList.length === 1 && codeList.includes('OB-OBL1')) {
      //   return true
      // }
      return false
    },
    isRequireProject() {
      return !['S003116', 'S000044', 'S013412', 'S005733'].includes(this.userInfo?.orgNo)
    },
    selectCustomerSource() {
      if (
        this.serviceId &&
        this.isFlayerProducton &&
        (this.params.customerSource === 'customer_source_zjhz' || this.params.customerSource === 'customer_source_zqng')
      ) {
        // 当客户来源为【政企内购】或【中介合作】，且客户下存在已传单的订单时，客户来源不可编辑修改
        return false
      } else {
        return true
      }
    },
    isShowReportProject() {
      // customer_source_zjhz: 中介合作; customer_source_zqng: 政企内购; customer_source_xqtg: 小区团购; customer_source_qtxm: 其他项目
      const showList = ['customer_source_zjhz', 'customer_source_zqng', 'customer_source_xqtg', 'customer_source_qtxm']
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
  created() {
    uni.$on('judgeSelectDecorate', (status) => {
      this.judgeSelectDecorate = status
    })
    uni.$on('createLabel', (status) => {
      this.customerVerifyRepeat = status
      if (status) {
        uni.$emit('customerVerifyRepeat', true)
      }
    })
  },
  destroyed() {
    uni.$off('judgeSelectDecorate')
    uni.$off('createLabel')
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async initData(obj = null) {
      this.projectIntroduceChargeOffId = obj?.projectIntroduceChargeOffId || ''
      const dictTypeList = Object.keys(this.dicObj)
      this.getMarketClassify()
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      dictTypeList.forEach((item) => {
        if (item === 'ROOT_MTDS_customer_source') {
          this.dicObj[item] = resData[item].filter((e) => e.type === 'ROOT_MTDS_customer_source')
          // 不是广州分公司营销线和东莞直营营销线,去掉小区团购、其他项目
          if (!this.isSpecified) {
            this.dicObj[item] = this.dicObj[item].filter((e) => !['customer_source_xqtg', 'customer_source_qtxm'].includes(e.value))
          }
        } else {
          this.dicObj[item] = resData[item]
        }
      })
      this.customerCategoryOptions = await this.getActivityDic()
      this.isDirectly && (this.communityOptions = await this.getCommunityDic())
      if (obj) {
        const newParams = {}
        Object.keys(this.params).forEach((key) => {
          if (key === 'activityIds' && obj['activityList'].length) {
            newParams['activityIds'] = obj['activityList'].map((item) => {
              return item.id
            })
            this.paramsName['activityIds'] = obj['activityList'].map((item) => {
              return item.name
            })
          } else {
            newParams[key] = obj[key]
          }
        })
        this.serviceId = obj['serviceId']
        this.customerId = obj['customerId']
        console.log('newParams', { ...newParams })
        this.params = newParams
        if (this.params.customerSource === 'enterprise_cooperation') {
          await this.getCooperationDict()
        }
        this.setParamsName()
        this.getDictHierarchyCacheByTypeAndComposeValuesFn(this.params.sourceChannel)
        this.getProductionOrderList()
      }
      if (this.params.customerSource === 'enterprise_cooperation') {
        await this.getCooperationDict()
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
      if (this.params.introductOrderMode) {
        this.paramsName.introductOrderMode = getSubsetFromArray(
          this.dicObj.ROOT_MTDS_introduct_order_mode,
          'value',
          this.params.introductOrderMode,
          'label'
        )
      }
      if (this.params.sourceChannel) {
        this.paramsName.sourceChannel = getSubsetFromArray(this.dicObj.sourceChannel, 'value', this.params.sourceChannel, 'label')
      }
      if (this.params.secondCustomerSource) {
        this.paramsName.secondCustomerSource = getSubsetFromArray(
          this.dicObj.ROOT_MTDS_customer_source_customer_source_zyzzqd,
          'value',
          this.params.secondCustomerSource,
          'label'
        )
      }

      // 关联项目(装修)
      this.paramsName.zgjProjectDecorateList = (this?.params?.zgjProjectDecorateList || []).reduce((prev, next, index) => {
        if (index === 0) {
          prev += next.businessName
        } else {
          prev += `,${next.businessName}`
        }
        return prev
      }, '')
      // 关联项目(装企报备)
      this.paramsName.projectDecorateList = this.params.projectDecorateList
      // 关联拎包项目
      this.paramsName.projectBagList = this.params.projectBagList
      // 第三方推荐人
      this.paramsName.thirdRefererName = this.params.thirdRefererName
      // 第三方公司
      this.paramsName.thirdCompanyName = this.params.thirdCompanyName
      // 老介新推荐人
      this.paramsName.introduceCustomerName = this.params.introduceCustomerName
      // 营销活动
      this.paramsName.activityList = this.params.activityList
      // 小区名
      if (this.params?.communityList && this.params?.communityList.length) {
        const communityList = this.communityList || []
        const community = communityList.find((item) => {
          return item.id === this.params?.communityList[0]['businessId']
        })
        console.log('communityList', communityList)
        this.paramsName.communityList = community ? community.name : ''
      }
      this.paramsName.instructorsList =
        this.params?.instructorsList && this.params?.instructorsList.length && this.params?.instructorsList[0]['businessName']
      this.paramsName.subsidyType = this.params.subsidyType
      this.paramsName.reportProjectName =
        this.params.reportProjectList && this.params?.reportProjectList.length && this.params?.reportProjectList[0]?.['businessName']
    },
    async getDictHierarchyCacheByTypeAndComposeValuesFn(code) {
      const { status, data } = await this.$http('customer/getDictHierarchyCacheByTypeAndComposeValues', {
        type: 'ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL',
        composeDictValues: code
      })

      if (status) {
        this.params.sourceChannelText = data && data.composeDictLabels
      }
    },
    collapseChange() {
      this.showLine = !this.showLine
    },
    closeTag(index) {
      this.params.favourablePackageList.splice(index, 1)
    },
    showPickerFn(key) {
      if (key === 'customerCategory') {
        this.pickerList = this.customerCategoryOptions
      } else if (key === 'customerSource') {
        if (this.isSpecified) {
          this.pickerList = this.dicObj[this.dicKey[key]]
        } else {
          this.pickerList = this.dicObj[this.dicKey[key]].filter((e) => e.value !== 'customer_source_zyzzqd')
        }
      } else if (key === 'subsidyType') {
        // 国补类型为空或者包含“G-pos机”时，可编辑可供选择，其他值时不可编辑
        if (this.params.subsidyType && !this.params.subsidyType.includes('G-pos机')) {
          return
        }
        this.pickerList = this.dicObj[this.dicKey[key]].filter((e) => e.label.includes('G-pos机'))
      } else {
        this.pickerList = this.dicObj[this.dicKey[key]]
      }

      this.$refs.pickerRef.setIndexs([0])
      this.pickerKey = key
      this.showPicker = true
    },
    async pickerConfirm(e) {
      if (this.pickerKey === 'customerCategory') {
        const currentId = e.value.length && e.value[0]['id']
        const checkedIds = this.params.favourablePackageList.map((item) => item.businessId)
        if (currentId && !checkedIds.includes(currentId)) {
          this.params.favourablePackageList.push({
            businessId: e.value.length && e.value[0]['id'],
            businessName: e.value.length && e.value[0]['label'],
            extendField: ''
          })
        }
        this.showPicker = false
        return
      } else if (this.pickerKey === 'subsidyType') {
        this.params.subsidyType = e.value[0]['label']
        this.paramsName.subsidyType = e.value.length && e.value[0]['label']
      } else if (
        this.pickerKey === 'customerSource' &&
        this.isFlayerProducton &&
        (e.value[0].value === 'customer_source_zjhz' || e.value[0].value === 'customer_source_zqng')
      ) {
        // 已传单不允许修改为中介合作、政企内购
        this.$Toast('客户存在已传单订单，客户来源不允许修改为【政企内购】或【中介合作】')
        this.params[this.pickerKey] = this.params.customerSource
        this.paramsName[this.pickerKey] = this.paramsName.customerSource
      } else {
        this.params[this.pickerKey] = e.value.length && e.value[0]['value']
        this.paramsName[this.pickerKey] = e.value.length && e.value[0]['label']
      }

      this.showPicker = false

      if (this.pickerKey === 'customerSource' && e.value[0]['value'] === 'enterprise_cooperation') {
        await this.getCooperationDict()
      }
      if (this.pickerKey === 'customerSource' && e.value[0]['value'] !== 'enterprise_cooperation') {
        this.params.sourceChannel = '' // 非企业合作清除 渠道来源
      }
      if (this.pickerKey === 'customerSource' && e.value[0]['value'] !== 'customer_source_zyzzqd') {
        this.params.secondCustomerSource = '' // 非直营 清除 二级客户来源
        this.paramsName.secondCustomerSource = ''
      }
      // 非企业合作清除装企关联报备
      if (this.pickerKey === 'customerSource' && e.value[0]['value'] !== 'customer_source_zqbb') {
        this.params.projectDecorateList = []
        this.paramsName.projectDecorateList = ''
      }
      // 非第三方推荐人
      if (this.pickerKey === 'customerSource' && e.value[0].value !== 'customer_source_dsftj') {
        this.params.thirdCompanyName = ''
        this.params.thirdRefereeId = ''
        this.params.thirdRefererName = ''
        this.paramsName.thirdCompanyName = ''
        this.paramsName.thirdRefererName = ''
      }
      // 非老介新
      if (this.pickerKey === 'customerSource' && e.value[0].value !== 'customer_source_ljx') {
        this.params.introduceCustomerName = ''
        this.params.introduceCustomerId = ''
        this.paramsName.introduceCustomerName = ''
      }
      // 关联拎包项目
      if (this.pickerKey === 'customerSource' && e.value[0].value !== 'customer_source_lbkh') {
        this.params.projectBagList = []
        this.paramsName.projectBagList = ''
      }
      // 清除中介合作、政企内购报备项目(广州分公司营销线和东莞直营营销线不清除)
      if (
        this.pickerKey === 'customerSource' &&
        e.value[0].value !== 'customer_source_zjhz' &&
        e.value[0].value !== 'customer_source_zqng' &&
        !this.isSpecified
      ) {
        this.params.reportProjectList = []
        this.paramsName.reportProjectName = ''
      }
    },
    chooseCommunity() {
      const params = {
        callback: 'CHOOSE_COMMUNITY_CALLBACK',
        title: '选择小区',
        single: 'yes'
      }
      this.$jumpTo({ name: 'choose-community', params })
      uni.$on('CHOOSE_COMMUNITY_CALLBACK', (res) => {
        if (res && res.length) {
          this.params.communityList = res.map((item) => {
            return {
              businessId: item.id,
              businessName: item.name
            }
          })
          this.paramsName.communityList = res[0]['name']
        }
        uni.$off('CHOOSE_COMMUNITY_CALLBACK')
      })
    },
    chooseInstructors() {
      const params = {
        callback: 'CHOOSE_INSTRUCTORS_CALLBACK',
        title: '选择点将师',
        single: 'yes'
      }
      this.$jumpTo({ name: 'choose-instructors', params })
      uni.$once('CHOOSE_INSTRUCTORS_CALLBACK', (res) => {
        console.log('CHOOSE_INSTRUCTORS_CALLBACK', res)
        if (res && res.length) {
          this.params.instructorsList = res.map((item) => {
            return {
              businessId: item.instId,
              businessName: item.djsName
            }
          })
          this.paramsName.instructorsList = res[0]['djsName']
        }
        uni.$off('CHOOSE_INSTRUCTORS_CALLBACK')
      })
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
    },
    // 获取活动下拉
    async getActivityDic() {
      const marketClassifyList = this.userInfo?.belongMarketClassifyList.map((item) => item.belongMarketClassify)
      const { status, message, data } = await this.$http('customer/activityListByCondition', {
        needApplication: true,
        marketClassifies: marketClassifyList
      })
      if (!status) {
        this.$Toast(message)
        return []
      }
      const list = data.map((item) => {
        return {
          label: item.name,
          id: item.id
        }
      })
      return list
    },
    // 获取小区列表
    async getCommunityDic() {
      const { status, message, data } = await this.$http('customer/getCommunityPage', {
        orgId: this.userInfo?.orgNo,
        pageNo: 1,
        pageSize: 1000
      })
      if (!status) {
        this.$Toast(message)
        return []
      }
      const list = data?.records.map((item) => {
        return {
          label: item.name,
          id: item.id
        }
      })
      return list
    },
    // 跳转页面选择值
    toSelectOption(type) {
      // 确保输入框失去焦点
      uni.hideKeyboard()
      setTimeout(() => {
        const obj = {
          // 关联项目(装修)
          zgjProjectDecorateList: () => {
            if (!this.baseParams.name) {
              this.$Toast('姓名不能为空')
              return
            }
            if (!this.baseParams.tel) {
              this.$Toast('手机号码不能为空')
              return
            }
            if (!uni.$u.test.mobile(this.baseParams.tel)) {
              this.$Toast('手机号码格式不正确')
              return
            }
            uni.$on('zgjProjectDecorate', (data) => {
              this.params.zgjProjectDecorateList = []
              this.params.zgjProjectDecorateList.push({
                businessId: data.id,
                businessName: data.name
              })
              this.paramsName.zgjProjectDecorateList = data.name
            })
            this.$jumpTo({
              name: 'install-housekeeper',
              params: {
                phone: this.baseParams.tel,
                name: this.baseParams.name,
                address: this.baseParams.address,
                region: this.baseParams.region,
                orgId: this.userInfo.orgId
              }
            })
          },
          // 关联项目(装企报备)
          projectDecorateList: () => {
            // this.$refs.enterpriseProjectTableSearchRef && this.$refs.enterpriseProjectTableSearchRef.show()
            uni.$on('enterpriseProject', (data) => {
              this.params.projectDecorateList = data
              this.paramsName.projectDecorateList = data
                .map((item) => {
                  return item.businessName
                })
                .join(',')
            })
            this.$jumpTo({
              name: 'enterprise-project',
              params: { type: 'search' }
            })
          },
          // 拎包项目
          projectBagList: () => {
            uni.$on('handBag', (data) => {
              this.params.projectBagList = [
                {
                  businessId: data.houseId,
                  businessName: data.projectName
                }
              ]
              this.paramsName.projectBagList = data.projectName
            })
            this.$jumpTo({
              name: 'hand-bag',
              params: {}
            })
          },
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
          // 老介新推荐人
          introduceCustomerName: () => {
            uni.$on('oldIntroducedNew', (data) => {
              this.params.introduceCustomerName = data.name
              this.params.introduceCustomerId = data.id
              this.paramsName.introduceCustomerName = data.name
            })
            this.$jumpTo({
              name: 'old-introduced-new',
              params: {}
            })
          },
          // 营销活动
          activityIds: () => {
            uni.$on('marketActivity', (data) => {
              this.params.activityIds = data.map((item) => item.id)
              this.paramsName.activityIds = data.map((item) => item.name)
            })
            this.$jumpTo({
              name: 'market-activity',
              params: {}
            })
          },
          reportProject: () => {
            if ('customer_source_xqtg' === this.params.customerSource && !this.baseParams.address) {
              this.$Toast('小区团购需填写详细地址才能选择报备项目')
              return
            }

            // 广州分公司营销线和东莞直营营销线两个营销线，客户来源为【政企内购】、【小区团购】、【其他项目】在服务号创建/编辑页面，【项目报备号】字段不可编辑
            // customer_source_zqng: 政企内购; customer_source_xqtg: 小区团购; customer_source_qtxm: 其他项目
            const disabledList = new Set(['customer_source_zqng', 'customer_source_xqtg', 'customer_source_qtxm'])
            if (this.isSpecified && disabledList.has(this.params.customerSource)) {
              return this.$Toast('客户来源为政企内购、小区团购、其他项目，报备项目不可编辑')
            }

            uni.$once('selectReportProject', (data) => {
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
              customerId: this.baseParams.customerId,
              isSpecified: this.isSpecified
            }
            if ('customer_source_xqtg' === this.params.customerSource) {
              params.address = this.baseParams.address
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
    // 选择装企项目进行筛选的回调
    onCheckedConfirm(val, type) {
      const obj = {
        // 关联项目(装修)
        zgjProjectDecorateList: () => {
          this.$refs.InstallHousekeeperRef && this.$refs.InstallHousekeeperRef.show()
        },
        // 关联项目(装企报备)
        projectDecorateList: () => {
          this.$refs.enterpriseProjectTableSelectRef &&
            this.$refs.enterpriseProjectTableSelectRef.show({
              decorateCompanyName: val
            })
        }
      }
      obj[type] && obj[type]()
    },
    deleteActivity(index) {
      this.params.activityIds.splice(index, 1)
      this.paramsName.activityIds.splice(index, 1)
    },
    // 选择装企项目确认的回调
    onSelectConfirm(val) {
      this.$refs.enterpriseProjectTableSearchRef && this.$refs.enterpriseProjectTableSearchRef.close()
      this.params.projectDecorateList = val
      this.paramsName.projectDecorateList = val
        .map((item) => {
          return item.businessName
        })
        .join(',')
    },
    showSubsidyTypeTip() {
      uni.showModal({
        title: '温馨提示',
        content: 'POS机选项只针对线下刷卡成交的国补客户选择，线上云闪付的客户不需要手动选，填报时关联客户后会自动打云闪付标签',
        showCancel: false,
        confirmText: '确认',
        success: (res) => {
          return
        }
      })
    },
    cleanSubsidyType() {
      this.params.subsidyType = ''
    },
    // 查询是否传单
    async getProductionOrderList() {
      if (!this.serviceId) {
        return
      }
      const params = {
        searchKeyWord: '',
        serviceId: this.serviceId,
        scenarioFlag: 'allProductionOrderQueryPage'
      }
      const { status, data } = await this.$http('customer/productionOrderQueryQueryList', params)
      if (!status) {
        return
      }
      this.isFlayerProducton = data.some((item) => item.syncStatus === 1)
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
