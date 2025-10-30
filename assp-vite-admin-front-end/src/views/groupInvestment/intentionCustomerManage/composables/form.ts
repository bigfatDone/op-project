import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import type { FormInstance, UploadFile } from 'element-plus'
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '/@/store/modules/user.ts'

import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'

import { createIntentionCustomerManage, formConfList, readIntentionCustomerManageDetail, updateIntentionCustomerManage } from '../api'
import * as optionsList from '../constract/dic'
import { useClassify } from '/@/views/groupInvestment/composables/useClassify'
export interface Rusult {
  status: boolean
  data?: WorkInfoFormData | RecordInfoFormData
}
// 工作经历表单
export interface WorkInfoFormData {
  id?: string
  workBusinessName: string
  workBusinessStartDate: string
  workBusinessEndDate: string
  workBusinessDesc: string
  city: string
  scale: string
  startDate: string
  endDate: string
  yearsOfService: number
  position: string
  numberOfPeopleManaged: string
  jobDescription: string
}

// 跟进记录表单
export interface RecordInfoFormData {
  followDt: string | undefined
  type: string | undefined
  situationDesc: string | undefined
  nextStep: string | undefined
  nextStepRemindDt: string | undefined
  followPersonName: string | undefined
  followPersonNo: string | undefined
  recordAttachment: UploadFile[]
}

export interface FormData {
  // 系统字段
  id?: string
  regionInfo?: any
  assignCO?: any
  currentProgress?: string // 当前进度

  // 基本信息
  hasSysAgency: boolean
  hasCustomerIntend: boolean
  sourceChannel: string
  hasMeeting: boolean
  intendedCountyCode: string
  intendedProvinceCode?: string
  intendedCityCode?: string
  intendedProvince?: string
  intendedCity?: string
  intendedCounty?: string
  intendedBrandCategoryCodes: string[]
  intendedBrandCategoryNames?: string[]
  customerName?: string
  customerMobile?: string
  gender?: 'MALE' | 'FEMALE'
  educationalQualifications?: string
  maritalStatus?: string
  ethnic?: string
  birthDate?: string
  age?: number
  idCard?: string
  email?: string
  belongMarketClassify?: string
  channel?: string
  partnerType?: string
  belongLineName?: string
  businessAreaName?: string
  actualJoinAreaName?: string
  marketLevel?: string
  businessLineAreaCode?: string
  businessLineAreaName?: string
  houseProvinceCode?: string
  houseCityCode?: string
  houseCountyCode?: string
  houseProvince?: string
  houseCity?: string
  houseCounty?: string
  address?: string

  // 费用信息
  performanceBondAmount?: number // 应缴履约保证金金额
  hasEarnestMoney: boolean // 是否已交保证金
  intentDepositAmount?: number // 实缴履约保证金金额
  marriageCertificateUrl?: string // 结婚证
  spouseIdCardUrl?: string // 配偶身份证

  // 工作/经商信息
  hasDecorationCompany: boolean
  hasCompetitiveProductAgents: boolean
  currentBrand?: string
  currentCategory?: string
  customCooperateBrand?: string
  cooperatePrice?: number
  currentShopArea?: number
  currentTurnover?: number
  teamSituation?: string
  remark?: string
  companyName?: string
  companyAddress?: string
  companyModel?: string
  legalPersonName?: string
  legalPersonRela?: string
  stockRightRatio?: number
  businessAge?: number
  employeeNum?: number
  shopNum?: number
  shopAreaSum?: number
  shopAddress?: string
  shopRentSituation?: string
  workBusinessHis: WorkInfoFormData[]
  potentialAdvertisingList?: any[]

  // 加盟区域经营分析
  previousYearTransferredSales: number
  currentYearSalesAtTransfer: number
  localMarketAnalysis: string
  previousYearGdpDesc: string
  previousYearPopulation: number
  houseDeliveryDesc?: string
  shoppingMallDesc?: string
  largeBusinessPerformance?: string
  competitorLayoutAndSales?: string
  localDecorationCompanies?: string
  decorationCompanyName?: string
  localRanking?: number
  completedHouseholds?: number
  storeArea?: number
  averageOrderValue?: number

  // 加盟经营计划与承诺
  companyApplication: boolean
  franchiseMode: 'INDIVIDUAL' | 'PARTNERSHIP'
  cooperationPeopleCount?: number
  personalShareRatio?: number
  plannedInvestment: number
  annualSalesPlan: number
  potentialStoreLayoutList: any[]
  potentialAdvertisingList: any[]
  followRecordInfoList: any[]
  franchiseType?: string
  applicationCompanyName?: string
  applicationCompanyEstablishmentDate?: string
  applicationCompanyAddress?: string
  voluntaryCompetitorTerminationDate?: string
  cooperationSuccessDate?: string

  // 加盟相关资料附件
  idCardFront: string
  idCardBack: string
  educationCertificate: string
  personalAssetProof: string
  creditReport: string
  taxRecords: string
  leaseContractOrPropertyProof?: string
  businessLicense?: string
  franchiseeFairnessCommitment?: string[]
  exitAgreementUrl?: string[]
  otherSupportMaterialsInternal?: string
  otherSupportMaterialsCustomer?: string

  // 跟进记录
  status: string
  totalReceivedAmount: number
  intentDepositAttment: string
  refundAmount: number
  totalRefundAmount: number
  refundVoucherUrl: string
  tkRemark: string
  workInfoList: WorkInfoFormData[]
  recordDate: string
  recordContent: string
  recordType: string
  recordAttachment: string[]

  // 推荐人信息
  recommendedFranchise: string
  recommendationType: string
  recommenderName: string
  recommenderNo: string
  recommenderPhone: string
  recommenderEmail: string
  calculateCommission: string
  gloveSampleTime: string
}
export interface OpColumn {
  label: string
  prop?: string
  type?: string
  fixed?: string
  width?: number
  nested?: boolean
  showTooltip?: any
  tooltipTemplate?: any
  template?: any
}
export function useIntentionCustomerManageForm() {
  const { belongClassifyList } = useClassify()
  let route = useRoute()
  const formRef: Ref<FormInstance | undefined> = ref(undefined)
  const { validate } = useFormValidate(<Ref<FormInstance>>formRef)

  /** **** 表单options */
  const hasSysAgencyOptions = ref<SelectOptions>([
    { label: '是', value: true },
    { label: '否', value: false },
  ])

  const hasCustomerIntendOptions = ref<SelectOptions>([
    { label: '有意向', value: true },
    { label: '无意向', value: false },
  ])

  const hasEarnestMoneyOptions = ref<SelectOptions>([
    { label: '是', value: true },
    { label: '否', value: false },
  ])

  const sourceChannelOptions = ref<SelectOptions>(optionsList.sourceChannels)
  const shopAgentTypeOptions = ref<SelectOptions>([])

  const hasMeetingOptions = ref<SelectOptions>([
    { label: '是', value: true },
    { label: '否', value: false },
  ])

  const intendedCountyCodeOptions = ref<SelectOptions>([])

  const intendedBrandCategoryCodesOptions = ref<SelectOptions>(optionsList.brandCategories)

  const channelOptions = ref<SelectOptions>(optionsList.investmentChannels)
  const positionStatus = ref<SelectOptions>(optionsList.positionStatus)
  const investmentType = ref<SelectOptions>(optionsList.investmentType)

  const genderOptions = ref<SelectOptions>(optionsList.sexs)

  const educationalQualificationsOptions = ref<SelectOptions>(optionsList.educations)

  const maritalStatusOptions = ref<SelectOptions>(optionsList.maritalStatus)

  const houseCountyCodeOptions = ref<SelectOptions>([])

  const belongMarketClassifyOptions = ref<SelectOptions>(belongClassifyList.value)

  const channel1Options = ref<SelectOptions>(optionsList.investmentChannels)

  const hasDecorationCompanyOptions = ref<SelectOptions>([
    { label: '是', value: true },
    { label: '否', value: false },
  ])

  const hasCompetitiveProductAgentsOptions = ref<SelectOptions>([
    { label: '是', value: true },
    { label: '否', value: false },
  ])

  const currentCategoryOptions = ref<SelectOptions>(optionsList.businessCategory)

  const companyModelOptions = ref<SelectOptions>(optionsList.businessModel)

  const legalPersonRelaOptions = ref<SelectOptions>(optionsList.legalRelation)

  const franchiseTypeOptions = ref<SelectOptions>(optionsList.jionType)
  const followType = ref<SelectOptions>(optionsList.followType)

  const companyApplicationOptions = ref<SelectOptions>([
    { label: '是', value: true },
    { label: '否', value: false },
  ])

  const franchiseModeOptions = ref<SelectOptions>(optionsList.joinBusinessModel)

  const statusOptions = ref<SelectOptions>(optionsList.followStatus)

  const recommendationTypes = ref<SelectOptions>(optionsList.recommendationTypes)

  // 从这里开始实现options的获取

  // 获取字典数据
  const activeTabName = ref('Investment')

  const permissionConfig = ref<any[]>([])
  const permissionMap = ref<any>({})

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    // 系统字段
    id: undefined,
    regionInfo: undefined,
    assignCO: undefined,

    // 基本信息
    hasSysAgency: false,
    hasCustomerIntend: false,
    sourceChannel: '',
    hasMeeting: false,
    intendedCountyCode: '',
    intendedProvinceCode: '',
    intendedCityCode: '',
    intendedProvince: '',
    intendedCity: '',
    intendedCounty: '',
    intendedBrandCategoryCodes: [],
    intendedBrandCategoryNames: [],
    customerName: '',
    customerMobile: '',
    gender: 'MALE',
    educationalQualifications: '',
    maritalStatus: '',
    ethnic: '',
    birthDate: '',
    age: 0,
    idCard: '',
    email: '',
    belongMarketClassify: '',
    channel: '',
    partnerType: '',
    belongLineName: '',
    businessAreaName: '',
    actualJoinAreaName: '',
    marketLevel: '',
    businessLineAreaCode: '',
    businessLineAreaName: '',
    houseProvinceCode: '',
    houseCityCode: '',
    houseCountyCode: '',
    houseProvince: '',
    houseCity: '',
    houseCounty: '',
    address: '',

    // 费用信息
    performanceBondAmount: undefined,
    hasEarnestMoney: false,
    intentDepositAmount: undefined,
    marriageCertificateUrl: undefined,
    spouseIdCardUrl: undefined,

    // 工作/经商信息
    hasDecorationCompany: false,
    hasCompetitiveProductAgents: false,
    currentBrand: '',
    currentCategory: '',
    customCooperateBrand: '',
    cooperatePrice: 0,
    currentShopArea: 0,
    currentTurnover: 0,
    teamSituation: '',
    remark: '',
    companyName: '',
    companyAddress: '',
    companyModel: '',
    legalPersonName: '',
    legalPersonRela: '',
    stockRightRatio: 0,
    businessAge: 0,
    employeeNum: 0,
    shopNum: 0,
    shopAreaSum: 0,
    shopAddress: '',
    shopRentSituation: '',
    workBusinessHis: [],

    // 加盟区域经营分析
    previousYearTransferredSales: 0,
    currentYearSalesAtTransfer: 0,
    localMarketAnalysis: '',
    previousYearGdpDesc: '',
    previousYearPopulation: 0,
    houseDeliveryDesc: '',
    shoppingMallDesc: '',
    largeBusinessPerformance: '',
    competitorLayoutAndSales: '',
    localDecorationCompanies: '',
    decorationCompanyName: '',
    localRanking: 0,
    completedHouseholds: 0,
    storeArea: 0,
    averageOrderValue: 0,

    // 加盟经营计划与承诺
    companyApplication: false,
    franchiseMode: 'INDIVIDUAL',
    cooperationPeopleCount: 0,
    personalShareRatio: 0,
    plannedInvestment: 0,
    annualSalesPlan: 0,
    potentialStoreLayoutList: [],
    potentialAdvertisingList: [],
    followRecordInfoList: [],
    franchiseType: '',
    applicationCompanyName: '',
    applicationCompanyEstablishmentDate: '',
    applicationCompanyAddress: '',
    voluntaryCompetitorTerminationDate: '',
    cooperationSuccessDate: '',

    // 加盟相关资料附件
    idCardFront: '',
    idCardBack: '',
    educationCertificate: '',
    personalAssetProof: '',
    creditReport: '',
    taxRecords: '',
    leaseContractOrPropertyProof: undefined,
    businessLicense: undefined,
    franchiseeFairnessCommitment: undefined,
    otherSupportMaterialsInternal: undefined,
    otherSupportMaterialsCustomer: undefined,

    // 跟进记录
    status: '',
    totalReceivedAmount: 0,
    intentDepositAttment: '',
    refundAmount: 0,
    totalRefundAmount: 0,
    refundVoucherUrl: '',
    tkRemark: '',
    workInfoList: [],
    recordDate: '',
    recordContent: '',
    recordType: '',
    recordAttachment: [],

    // 推荐人信息
    recommendedFranchise: '',
    recommendationType: '',
    recommenderName: '',
    recommenderNo: '',
    recommenderPhone: '',
    recommenderEmail: '',
    calculateCommission: '',
    gloveSampleTime: '',
  })
  const workHeader = ref<OpColumn[]>([
    {
      type: 'index',
      label: '序号',
      width: 80,
    },
    {
      prop: 'city',
      label: '公司所在城市',
    },
    {
      prop: 'scale',
      label: '公司经营规模',
    },
    {
      prop: 'startDate',
      label: '任职开始日期',
    },
    {
      prop: 'endDate',
      label: '任职结束日期',
    },
    {
      prop: 'yearsOfService',
      label: '任职年限',
    },
    {
      prop: 'position',
      label: '任职岗位',
    },
    {
      prop: 'numberOfPeopleManaged',
      label: '管理人数',
    },
    {
      prop: 'jobDescription',
      label: '工作内容',
    },
  ])
  const eleTableHeader = ref<OpColumn[]>([
    {
      type: 'index',
      label: '序号',
      width: 100,
    },
    {
      prop: 'name',
      label: '文件名称',
    },
    {
      prop: 'suffix',
      label: '格式',
      width: 100,
    },
  ])
  const recordHeader = ref<OpColumn[]>([
    {
      type: 'index',
      label: '序号',
      width: 80,
    },
    {
      prop: 'followDt',
      label: '跟进日期',
      template: (
        h: (arg0: string, arg1: string) => any,
        props: { row: { followDt: string | number | Date | dayjs.Dayjs | null | undefined } }
      ) => {
        return h('span', dayjs(props.row.followDt).format('YYYY-MM-DD'))
      },
    },
    {
      prop: 'type',
      label: '跟进形式',
      template: (h: (arg0: string, arg1: any) => any, props: { row: { type: any } }) => {
        const peek = followType.value.find((item: { value: any }) => item.value == props.row.type)
        return h('span', peek ? peek.label : '')
      },
    },
    {
      prop: 'situationDesc',
      label: '跟进情况描述',
    },
    {
      prop: 'nextStep',
      label: '下一步计划',
    },
    {
      prop: 'nextStepRemindDt',
      label: '下一步跟进计划提醒',
      template: (
        h: (arg0: string, arg1: any) => any,
        props: { row: { nextStepRemindDt: string | number | Date | dayjs.Dayjs | null | undefined } }
      ) => {
        return h('span', props.row.nextStepRemindDt && dayjs(props.row.nextStepRemindDt).format('YYYY-MM-DD'))
      },
    },
    {
      prop: 'followPersonName',
      label: '跟进人',
    },
    {
      prop: 'followPersonNo',
      label: '跟进人工号',
    },
    {
      prop: 'createDt',
      label: '跟进记录时间',
      template: (
        h: (arg0: string, arg1: any) => any,
        props: { row: { createDt: string | number | Date | dayjs.Dayjs | null | undefined } }
      ) => {
        return h('span', props.row.createDt && dayjs(props.row.createDt).format('YYYY-MM-DD HH:mm:ss'))
      },
    },
  ])
  function hasProperty<T extends object>(obj: T, prop: PropertyKey): obj is T & Record<typeof prop, any> {
    return prop in obj
  }
  // 获取详情页数据
  async function getDetailData(id: string) {
    const res = await readIntentionCustomerManageDetail(id)
    // FIXME: 根据需求处理详情对接
    const { data } = res
    formData.regionInfo = {}
    formData.assignCO = {}
    formData.id = ''
    if (res.status && data) {
      Object.keys(formData).forEach((key) => {
        if (data[key] !== undefined && data[key] !== null && hasProperty(formData, key)) {
          formData[key] = data[key]
        }
        if (
          ['birthDate', 'applicationCompanyEstablishmentDate', 'voluntaryCompetitorTerminationDate'].includes(key) &&
          hasProperty(formData, key) &&
          formData[key]
        ) {
          formData[key] = dayjs(formData[key]).format('YYYY-MM-DD HH:mm:ss')
        }
        // 工作、经商信息
        if (key == 'workBusinessHis' && hasProperty(formData, key)) {
          if (typeof formData[key] === 'string') {
            if ((formData[key] as string).includes('[')) {
              formData[key] = JSON.parse(formData[key])
            } else {
              formData[key] = []
            }
          } else {
            formData[key] = formData[key] || []
          }
        }
        if (key == 'potentialStoreLayoutList' && formData[key]) {
          formData[key].forEach((item) => {
            ;['openingOrRenovationDeadline', 'displayDesignDeadline', 'sampleCompletionDeadline'].forEach((k) => {
              if (item[k]) {
                item[k] = dayjs(item[k]).format('YYYY-MM-DD HH:mm:ss')
              }
            })
          })
        }
        // 跟进记录
        if (key == 'followRecordInfoList' && data.followRecordCOList) {
          formData[key] = data.followRecordCOList
        }
        if (key == 'intendedProvinceCode' && formData[key]) {
          formData[key] = String(formData[key])
        }
        if (key == 'intendedCityCode' && formData[key]) {
          formData[key] = String(formData[key])
        }
        if (key == 'intendedCountyCode' && formData[key]) {
          formData[key] = String(formData[key])
        }
        if (key == 'houseProvinceCode' && formData[key]) {
          formData[key] = String(formData[key])
        }
        if (key == 'houseCityCode' && formData[key]) {
          formData[key] = String(formData[key])
        }
        if (key == 'houseCountyCode' && formData[key]) {
          formData[key] = String(formData[key])
        }
        if (key == 'intendedBrandCategoryNames' && formData[key] && !Array.isArray(formData[key])) {
          formData[key] = (formData[key] as string).split(',')
        }
        if (key == 'intendedBrandCategoryCodes' && formData[key] && !Array.isArray(formData[key])) {
          formData[key] = (formData[key] as string).split(',')
        }
        if (key == 'status' && data.currentFollowStatus) {
          formData[key] = data.currentFollowStatus
        }
      })
      if (formData.regionInfo) {
        formData.channel = formData.regionInfo.channel
      }
      await getDetailConfig()
    }
  }
  async function getDetailConfig() {
    if (route.query.type == 'add' && !formData.belongMarketClassify) {
      permissionConfig.value = []
      permissionMap.value = {}
      return
    }
    const loading = ElLoading.service({
      lock: true,
      text: 'Loading...',
      background: 'rgba(0, 0, 0, 0.1)',
    })
    const paramsData = {
      pageNo: 1,
      pageSize: 10,
      belongMarketClassify: formData.regionInfo?.belongMarketClassify,
    }
    const res = await formConfList(paramsData)
    if (res.status && res.data.records.length > 0) {
      permissionConfig.value = JSON.parse(res.data.records[0].confJson)
      permissionConfig.value.forEach((item) => {
        permissionMap.value[item.key] = item
      })
    } else {
      permissionConfig.value = []
      permissionMap.value = {}
    }
    loading.close()
  }
  // 表单编辑保存数据
  async function handleSave() {
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      const loading = ElLoading.service({
        lock: true,
        text: 'Loading...',
        background: 'rgba(0, 0, 0, 0.1)',
      })
      let paramsData = JSON.parse(JSON.stringify(formData))
      paramsData.workBusinessHis = JSON.stringify(paramsData.workBusinessHis)
      paramsData.intendedBrandCategoryNames = paramsData.intendedBrandCategoryNames.join(',')
      paramsData.intendedBrandCategoryCodes = paramsData.intendedBrandCategoryCodes.join(',')
      const res = await updateIntentionCustomerManage(paramsData)
      if (res.status) {
        ElMessage.success('编辑意向客户成功')
      }
      loading.close()
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate() {
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      const loading = ElLoading.service({
        lock: true,
        text: 'Loading...',
        background: 'rgba(0, 0, 0, 0.1)',
      })
      let paramsData = JSON.parse(JSON.stringify(formData))
      paramsData.workBusinessHis = JSON.stringify(paramsData.workBusinessHis)
      paramsData.intendedBrandCategoryNames = paramsData.intendedBrandCategoryNames.join(',')
      paramsData.intendedBrandCategoryCodes = paramsData.intendedBrandCategoryCodes.join(',')
      const res = await createIntentionCustomerManage(paramsData)
      if (res.status) {
        ElMessage.success('新增意向客户成功')
      }
      loading.close()
    }
    return valid
  }
  function handleWorkData(type: 'add' | 'edit' | 'delete', form: WorkInfoFormData | undefined, index: number) {
    if (type === 'add' && form) {
      formData.workBusinessHis.push({
        workBusinessName: form.workBusinessName,
        workBusinessStartDate: form.workBusinessStartDate,
        workBusinessEndDate: form.workBusinessEndDate,
        workBusinessDesc: form.workBusinessDesc,
        city: form.city,
        scale: form.scale,
        startDate: form.startDate,
        endDate: form.endDate,
        yearsOfService: form.yearsOfService,
        position: form.position,
        numberOfPeopleManaged: form.numberOfPeopleManaged,
        jobDescription: form.jobDescription,
      })
    } else if (type === 'edit' && form) {
      formData.workBusinessHis[index] = {
        workBusinessName: form.workBusinessName,
        workBusinessStartDate: form.workBusinessStartDate,
        workBusinessEndDate: form.workBusinessEndDate,
        workBusinessDesc: form.workBusinessDesc,
        city: form.city,
        scale: form.scale,
        startDate: form.startDate,
        endDate: form.endDate,
        yearsOfService: form.yearsOfService,
        position: form.position,
        numberOfPeopleManaged: form.numberOfPeopleManaged,
        jobDescription: form.jobDescription,
      }
    } else if (type === 'delete') {
      ElMessageBox.confirm('删除后不可恢复，请确认是否继续删除？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        formData.workBusinessHis.splice(index, 1)
      })
    }
  }
  function handleRecordData(type: 'add' | 'edit' | 'delete', form: any, index: number) {
    if (type == 'add') {
      formData.followRecordInfoList.push(form)
    } else if (type == 'edit') {
      formData.followRecordInfoList.splice(index, 1, form)
    } else {
      ElMessageBox.confirm('删除后不可恢复，请确认是否继续删除？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        formData.followRecordInfoList.splice(index, 1)
      })
    }
  }
  function changeChannel() {
    formData.intendedBrandCategoryNames = []
    formData.intendedBrandCategoryCodes = []
  }
  function optionsToLabel(value: any, options: SelectOptions) {
    const option = options.find((item: any) => item.value === value)
    return option ? option.label : ''
  }
  function changeHashWithoutReloading(newHash: string) {
    const element = document.getElementById(newHash)
    if (element) {
      element.scrollIntoView()
    }
  }
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '是否体系内经销商',
      property: 'hasSysAgency',
      type: 'select',
      options: hasSysAgencyOptions.value,
    },
    {
      label: '客户意向',
      property: 'hasCustomerIntend',
      type: 'select',
      options: hasCustomerIntendOptions.value,
    },
    {
      label: '是否已交意向金',
      property: 'hasEarnestMoney',
      type: 'select',
      options: hasEarnestMoneyOptions.value,
    },
    {
      label: '已交意向金金额(元)',
      property: 'intentDepositAmount',
      type: 'number',
    },
    {
      label: '来源渠道',
      property: 'sourceChannel',
      type: 'select',
      options: sourceChannelOptions.value,
    },
    {
      label: '有无见面',
      property: 'hasMeeting',
      type: 'select',
      options: hasMeetingOptions.value,
    },
    {
      label: '欲投资城市',
      property: 'intendedCountyCode',
      type: 'region',
    },
    {
      label: '欲投资品牌-品类',
      property: 'intendedBrandCategoryCodes',
      type: 'select',
      options: intendedBrandCategoryCodesOptions.value,
    },
    {
      label: '客户姓名',
      property: 'customerName',
      type: 'input',
    },
    {
      label: '客户手机号码',
      property: 'customerMobile',
      type: 'input',
    },
    {
      label: '招商渠道',
      property: 'channel',
      type: 'select',
      options: channelOptions.value,
    },
    {
      label: '性别',
      property: 'gender',
      type: 'select',
      options: genderOptions.value,
    },
    {
      label: '学历',
      property: 'educationalQualifications',
      type: 'select',
      options: educationalQualificationsOptions.value,
    },
    {
      label: '婚姻状况',
      property: 'maritalStatus',
      type: 'select',
      options: maritalStatusOptions.value,
    },
    {
      label: '民族',
      property: 'ethnic',
      type: 'input',
    },
    {
      label: '出生日期',
      property: 'birthDate',
      type: 'date',
    },
    {
      label: '年龄',
      property: 'age',
      type: 'input',
    },
    {
      label: '身份证号码',
      property: 'idCard',
      type: 'input',
    },
    {
      label: '邮箱',
      property: 'email',
      type: 'input',
    },
    {
      label: '户籍所在城市',
      property: 'houseCountyCode',
      type: 'select',
      options: houseCountyCodeOptions.value,
    },
    {
      label: '详细地址',
      property: 'address',
      type: 'input',
    },
    {
      label: '所属事业部',
      property: 'belongMarketClassify',
      type: 'select',
      options: belongMarketClassifyOptions.value,
    },
    {
      label: '招商渠道',
      property: 'channel1',
      type: 'select',
      options: channel1Options.value,
    },
    {
      label: '招商区域名称',
      property: 'name',
      type: 'input',
    },
    {
      label: '招商类型',
      property: 'type',
      type: 'input',
    },
    {
      label: '品牌-品类',
      property: 'brandCategoryName',
      type: 'input',
    },
    {
      label: '所属城市',
      property: 'province',
      type: 'input',
    },
    {
      label: '所属经销部',
      property: 'belongClassifySalesName',
      type: 'input',
    },
    {
      label: '招商座机',
      property: 'telephone',
      type: 'input',
    },
    {
      label: '所属线别',
      property: 'belongLineName',
      type: 'input',
    },
    {
      label: '市场级别',
      property: 'marketLevelName',
      type: 'input',
    },
    {
      label: '招商开始日期',
      property: 'startDt',
      type: 'date',
    },
    {
      label: '招商结束日期',
      property: 'endDt',
      type: 'date',
    },
    {
      label: '是否装企公司',
      property: 'hasDecorationCompany',
      type: 'select',
      options: hasDecorationCompanyOptions.value,
    },
    {
      label: '是否竞品经销商',
      property: 'hasCompetitiveProductAgents',
      type: 'select',
      options: hasCompetitiveProductAgentsOptions.value,
    },
    {
      label: '当前经营品牌',
      property: 'currentBrand',
      type: 'input',
    },
    {
      label: '当前经营品类',
      property: 'currentCategory',
      type: 'select',
      options: currentCategoryOptions.value,
    },
    {
      label: '定制合作品牌',
      property: 'customCooperateBrand',
      type: 'input',
    },
    {
      label: '合作价格',
      property: 'cooperatePrice',
      type: 'number',
    },
    {
      label: '当前经营店面面积',
      property: 'currentShopArea',
      type: 'number',
    },
    {
      label: '当前经营项目年度销售业绩',
      property: 'currentTurnover',
      type: 'number',
    },
    {
      label: '团队情况',
      property: 'teamSituation',
      type: 'input',
    },
    {
      label: '备注',
      property: 'remark',
      type: 'input',
    },
    {
      label: '公司名称',
      property: 'companyName',
      type: 'input',
    },
    {
      label: '公司地址',
      property: 'companyAddress',
      type: 'input',
    },
    {
      label: '公司经营模式',
      property: 'companyModel',
      type: 'select',
      options: companyModelOptions.value,
    },
    {
      label: '法人姓名',
      property: 'legalPersonName',
      type: 'input',
    },
    {
      label: '与法人关系',
      property: 'legalPersonRela',
      type: 'select',
      options: legalPersonRelaOptions.value,
    },
    {
      label: '本人股权占比(%)',
      property: 'stockRightRatio',
      type: 'number',
    },
    {
      label: '经商年限',
      property: 'businessAge',
      type: 'number',
    },
    {
      label: '员工数量',
      property: 'employeeNum',
      type: 'number',
    },
    {
      label: '门店数量',
      property: 'shopNum',
      type: 'number',
    },
    {
      label: '门店总面积(m²)',
      property: 'shopAreaSum',
      type: 'number',
    },
    {
      label: '门店地址',
      property: 'shopAddress',
      type: 'input',
    },
    {
      label: '门店租赁情况',
      property: 'shopRentSituation',
      type: 'input',
    },
    {
      label: '上年度转让门店业绩',
      property: 'previousYearTransferredSales',
      type: 'number',
    },
    {
      label: '截止转让时当年度业绩',
      property: 'currentYearSalesAtTransfer',
      type: 'number',
    },
    {
      label: '当地市场分析',
      property: 'localMarketAnalysis',
      type: 'input',
    },
    {
      label: '上一年度GDP情况描述',
      property: 'previousYearGdpDesc',
      type: 'input',
    },
    {
      label: '上一年度人口数量',
      property: 'previousYearPopulation',
      type: 'number',
    },
    {
      label: '交房情况描述',
      property: 'houseDeliveryDesc',
      type: 'input',
    },
    {
      label: '卖场情况描述',
      property: 'shoppingMallDesc',
      type: 'input',
    },
    {
      label: '大商业绩情况',
      property: 'largeBusinessPerformance',
      type: 'input',
    },
    {
      label: '竞品布局及业绩情况',
      property: 'competitorLayoutAndSales',
      type: 'input',
    },
    {
      label: '当地装修公司情况',
      property: 'localDecorationCompanies',
      type: 'input',
    },
    {
      label: '装修公司名称',
      property: 'decorationCompanyName',
      type: 'input',
    },
    {
      label: '当地排名',
      property: 'localRanking',
      type: 'number',
    },
    {
      label: '完工户数',
      property: 'completedHouseholds',
      type: 'number',
    },
    {
      label: '店面面积(m²)',
      property: 'storeArea',
      type: 'number',
    },
    {
      label: '均单值（万元）',
      property: 'averageOrderValue',
      type: 'number',
    },
    {
      label: '加盟类型',
      property: 'franchiseType',
      type: 'select',
      options: franchiseTypeOptions.value,
    },
    {
      label: '是否公司名义申请',
      property: 'companyApplication',
      type: 'select',
      options: companyApplicationOptions.value,
    },
    {
      label: '申请公司名称',
      property: 'applicationCompanyName',
      type: 'input',
    },
    {
      label: '公司成立时间',
      property: 'applicationCompanyEstablishmentDate',
      type: 'date',
    },
    {
      label: '申请公司地址',
      property: 'applicationCompanyAddress',
      type: 'input',
    },
    {
      label: '加盟经营模式',
      property: 'franchiseMode',
      type: 'select',
      options: franchiseModeOptions.value,
    },
    {
      label: '合作人数',
      property: 'cooperationPeopleCount',
      type: 'number',
    },
    {
      label: '本人持股比例(%)',
      property: 'personalShareRatio',
      type: 'number',
    },
    {
      label: '计划投入资金(万元)',
      property: 'plannedInvestment',
      type: 'number',
    },
    {
      label: '年度销售计划(万元)',
      property: 'annualSalesPlan',
      type: 'number',
    },
    {
      label: '自愿放弃竞品合作终止日期',
      property: 'voluntaryCompetitorTerminationDate',
      type: 'date',
    },
    {
      label: '合作成功日期',
      property: 'cooperationSuccessDate',
      type: 'date',
    },
    {
      label: '跟进状态',
      property: 'status',
      type: 'select',
      options: statusOptions.value,
    },
    {
      label: '招商专员姓名',
      property: 'staffName',
      type: 'input',
    },
    {
      label: '招商专员工号',
      property: 'staffNo',
      type: 'input',
    },
    {
      label: '招商专员手机号码',
      property: 'staffMobile',
      type: 'input',
    },
    {
      label: '职位状态',
      property: 'staffStatus',
      type: 'input',
    },
    {
      label: '所属部门',
      property: 'staffDepartment',
      type: 'input',
    },
  ])

  // 表单联动处理
  watch(
    () => formData.hasCustomerIntend,
    (newVal) => {
      if (!newVal) {
        formData.customerName = undefined
        formData.customerMobile = undefined
        formData.gender = undefined
      }
    }
  )

  watch(
    () => formData.hasDecorationCompany,
    (newVal) => {
      if (!newVal) {
        formData.currentBrand = undefined
        formData.currentCategory = undefined
        formData.currentShopArea = undefined
        formData.currentTurnover = undefined
      }
    }
  )

  watch(
    () => formData.companyApplication,
    (newVal) => {
      if (!newVal) {
        formData.applicationCompanyName = undefined
        formData.applicationCompanyEstablishmentDate = undefined
        formData.applicationCompanyAddress = undefined
      }
    }
  )

  watch(
    () => formData.franchiseMode,
    (newVal) => {
      if (newVal === 'INDIVIDUAL') {
        formData.cooperationPeopleCount = undefined
        formData.personalShareRatio = undefined
      }
    }
  )

  watch(
    () => formData.hasCompetitiveProductAgents,
    (newVal) => {
      if (!newVal) {
        formData.voluntaryCompetitorTerminationDate = undefined
        formData.currentBrand = undefined
        formData.currentCategory = undefined
      }
    }
  )

  // 计算年龄
  watch(
    () => formData.birthDate,
    (newVal) => {
      if (newVal) {
        const birthDate = dayjs(newVal)
        const now = dayjs()
        formData.age = now.diff(birthDate, 'year')
      } else {
        formData.age = undefined
      }
    }
  )

  // 身份证号码自动填充
  watch(
    () => formData.idCard,
    (newVal) => {
      if (newVal && newVal.length === 18) {
        // 从身份证提取出生日期
        const year = newVal.substring(6, 10)
        const month = newVal.substring(10, 12)
        const day = newVal.substring(12, 14)
        formData.birthDate = `${year}-${month}-${day}`

        // 从身份证提取性别
        const gender = parseInt(newVal.charAt(16)) % 2
        formData.gender = gender === 1 ? 'MALE' : 'FEMALE'
      } else {
        formData.birthDate = '' // 改用空字符串替代undefined
        formData.gender = 'MALE' // 使用默认值替代undefined
      }
    }
  )

  // 添加工作经历
  const addWorkInfo = () => {
    const newWorkInfo: WorkInfoFormData = {
      workBusinessName: '',
      workBusinessStartDate: '',
      workBusinessEndDate: '',
      workBusinessDesc: '',
      city: '',
      scale: '',
      startDate: '',
      endDate: '',
      yearsOfService: 0,
      position: '',
      numberOfPeopleManaged: '',
      jobDescription: '',
    }
    formData.workBusinessHis.push(newWorkInfo)
  }

  // 删除工作经历
  const removeWorkInfo = (index: number) => {
    formData.workBusinessHis.splice(index, 1)
  }

  function handlePreview(row: any) {
    console.log(row)
  }

  function handleDelete(row: any, index: number, column: string) {
    console.log(row, index, column)
  }

  function selectFile(column: string) {
    console.log(column)
  }

  return {
    formRef,
    searchConfig,
    formData,
    handleSave,
    handleCreate,
    handleWorkData,
    handleRecordData,
    getDetailData,
    changeChannel,
    optionsToLabel,
    workHeader,
    eleTableHeader,
    selectFile,
    handlePreview,
    recordHeader,
    handleDelete,
    activeTabName,
    changeHashWithoutReloading,
    addWorkInfo,
    removeWorkInfo,

    hasSysAgencyOptions,
    hasCustomerIntendOptions,
    hasEarnestMoneyOptions,
    sourceChannelOptions,
    hasMeetingOptions,
    intendedCountyCodeOptions,
    intendedBrandCategoryCodesOptions,
    shopAgentTypeOptions,
    channelOptions,
    positionStatus,
    investmentType,
    genderOptions,
    educationalQualificationsOptions,
    maritalStatusOptions,
    houseCountyCodeOptions,
    belongMarketClassifyOptions,
    channel1Options,
    hasDecorationCompanyOptions,
    hasCompetitiveProductAgentsOptions,
    currentCategoryOptions,
    companyModelOptions,
    legalPersonRelaOptions,
    franchiseTypeOptions,
    companyApplicationOptions,
    franchiseModeOptions,
    statusOptions,
    recommendationTypes,
    permissionConfig,
    permissionMap,
  }
}
export function useWorkInfoForm() {
  const formRef: Ref<FormInstance | undefined> = ref(undefined)
  const { validate } = useFormValidate(formRef as Ref<FormInstance>)

  /** **** 表单options */

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const workInfoFormData = reactive<WorkInfoFormData>({
    city: '',
    scale: '',
    startDate: '',
    endDate: '',
    yearsOfService: 0,
    position: '',
    numberOfPeopleManaged: '',
    jobDescription: '',
    workBusinessName: '',
    workBusinessStartDate: '',
    workBusinessEndDate: '',
    workBusinessDesc: '',
  })

  // 新增表单数据
  async function handleCreate() {
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    return valid
  }
  async function setDetailData(data: WorkInfoFormData) {
    updateObject(workInfoFormData, data)
  }

  return {
    formRef,
    workInfoFormData,
    handleCreate,
    setDetailData,
  }
}
export function useRecordInfoForm() {
  const { userInfo } = useUserStore()
  const formRef: Ref<FormInstance | undefined> = ref(undefined)
  const { validate } = useFormValidate(formRef as Ref<FormInstance>)

  /** **** 表单options */

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const recordInfoFormData = reactive<RecordInfoFormData>({
    followDt: '',
    type: '',
    situationDesc: '',
    nextStep: '',
    nextStepRemindDt: '',
    followPersonName: userInfo?.fullname,
    followPersonNo: userInfo?.account,
    recordAttachment: [],
  })

  // 新增表单数据
  async function handleCreate() {
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    return valid
  }
  async function setDetailData(data: RecordInfoFormData) {
    updateObject(recordInfoFormData, data)
  }

  return {
    formRef,
    recordInfoFormData,
    handleCreate,
    setDetailData,
  }
}
