import { useFormValidate } from '@oppein-component-plus/hooks'
import { updateObject } from '@oppein-component-plus/utils'
import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import type { FormInstance } from 'element-plus'
import { ElLoading, ElMessage } from 'element-plus'
import type { Ref } from 'vue'
import { computed, reactive, ref } from 'vue'
import {
  brandCategories,
  currentInvestmentStatus,
  investmentChannels,
  investmentType,
} from '/@/views/groupInvestment/intentionCustomerManage/constract/dic'

import { isArray } from 'lodash-es'
import { createAreaAssignManage, readAreaAssignManageDetail, updateAreaAssignManage } from '../api'

export interface FormData {
  id: string
  year: string
  belongMarketClassify: string
  belongMarketClassifyName: string
  name: string
  channel: string
  type: string
  brandCategoryName: string[]
  brandCategoryCode: string[]
  brand: string[]
  category: string[]
  province: string
  provinceCode: string
  city: string
  cityCode: string
  county: string
  countyCode: string
  marketLevelName: string
  belongLineName: string
  belongClassifySalesName: string
  telephone: string
  netStaffNo: string
  netStaffName: string
  offlineStaffNo: string
  offlineStaffName: string
  status: string
  startDt: string
  endDt: string
}

export function useAreaAssignManageForm() {
  const formRef: Ref<FormInstance | null> = ref(null)
  const { validate } = useFormValidate(formRef)

  /** **** 表单options */
  const yearOptions = computed(() => {
    // 枚举值为“今年年份、明年年份”
    let list = []
    for (let i = -1; i < 1; i++) {
      list.push({
        label: dayjs().subtract(i, 'year').format('YYYY'),
        value: dayjs().subtract(i, 'year').format('YYYY'),
      })
    }
    return list
  })

  const belongMarketClassifyOptions = ref<SelectOptions>([])

  const channelOptions = ref<SelectOptions>(investmentChannels)

  const typeOptions = ref<SelectOptions>(investmentType)

  const brandCategoryCodeOptions = ref<SelectOptions>(brandCategories)

  const statusOptions = ref<SelectOptions>(currentInvestmentStatus)

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  const formData = reactive<FormData>({
    id: '',
    year: '',
    belongMarketClassify: '',
    belongMarketClassifyName: '',
    name: '',
    channel: '',
    type: '',
    brandCategoryName: [],
    brandCategoryCode: [],
    brand: [],
    category: [],
    province: '',
    provinceCode: '',
    city: '',
    cityCode: '',
    county: '',
    countyCode: '',
    marketLevelName: '',
    belongLineName: '',
    belongClassifySalesName: '',
    telephone: '',
    netStaffNo: '',
    netStaffName: '',
    offlineStaffNo: '',
    offlineStaffName: '',
    status: '',
    startDt: '',
    endDt: '',
  })
  const netStafUsers = ref([])
  const offlineStaffUsers = ref([])
  watch(netStafUsers, (nVal) => {
    if (isArray(nVal)) {
      formData.netStaffName = nVal.map((item: any) => item.name).join(',')
      formData.netStaffNo = nVal.map((item: any) => item.account).join(',')
    }
  })
  watch(offlineStaffUsers, (nVal) => {
    if (isArray(nVal)) {
      formData.offlineStaffName = nVal.map((item: any) => item.name).join(',')
      formData.offlineStaffNo = nVal.map((item: any) => item.account).join(',')
    }
  })
  function changeBrandCategory(val: any) {
    if (val && val?.length) {
      let names: any[] = [],
        brands: any[] = [],
        categories: any[] = []
      val.forEach((item: any) => {
        const peek: any = brandCategoryCodeOptions.value.find((i: { value: any }) => i.value == item)
        names.push(peek.label)
        brands.push(peek.brandAndCategory[0].label)
        categories.push(peek.brandAndCategory[1].value)
      })
      formData.brandCategoryName = names
      formData.brand = brands
      formData.category = categories
    } else {
      formData.brandCategoryName = []
      formData.brand = []
      formData.category = []
    }
  }
  // 获取详情页数据
  async function getDetailData(id: string) {
    // FIXME: 根据需求处理详情对接
    const res = await readAreaAssignManageDetail(id)
    if (res.status) {
      if (res.data.netStaffName) {
        let netStaffName = res.data.netStaffName.split(',')
        let netStaffNo = res.data.netStaffNo.split(',')
        netStafUsers.value = netStaffName.map((item: string, index: number) => {
          return {
            name: item,
            account: netStaffNo[index],
          }
        })
      }
      if (res.data.offlineStaffName) {
        let offlineStaffName = res.data.offlineStaffName.split(',')
        let offlineStaffNo = res.data.offlineStaffNo.split(',')
        offlineStaffUsers.value = offlineStaffName.map((item: string, index: number) => {
          return {
            name: item,
            account: offlineStaffNo[index],
          }
        })
      }
      const specialData = ['brandCategoryName', 'brandCategoryCode', 'brand', 'category']
      specialData.forEach((key: string) => {
        if (key == 'brandCategoryName' && res.data[key]) {
          res.data[key] = res.data[key].split(',')
        }
        if (key == 'brandCategoryCode' && res.data[key]) {
          res.data[key] = res.data[key].split(',')
        }
        if (key == 'brand' && res.data[key]) {
          res.data[key] = res.data[key].split(',')
        }
        if (key == 'category' && res.data[key]) {
          res.data[key] = res.data[key].split(',')
        }
      })
      updateObject(formData, res.data)
    }
  }
  async function setDetailData(data: FormData) {
    updateObject(formData, data)
  }

  // 表单编辑保存数据
  async function handleSave(): Promise<boolean> {
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      const loading = ElLoading.service({
        lock: true,
        text: 'Loading...',
        background: 'rgba(0, 0, 0, 0.1)',
      })
      const peek: any = channelOptions.value.find((item) => item.value == formData.channel)
      let paramsData: any = {
        ...JSON.parse(JSON.stringify(formData)),
        provinceCode: Number(formData.provinceCode),
        cityCode: Number(formData.cityCode),
        countyCode: Number(formData.countyCode),
        marketLevel: formData.marketLevelName,
        belongLine: formData.belongLineName,
        belongClassifySale: formData.belongClassifySalesName,
        name: `${peek.label}-${formData.province}-${formData.city}-${formData.county}`,
      }
      if (formData.brandCategoryName) {
        paramsData.brandCategoryName = paramsData.brandCategoryName?.join(',')
        paramsData.brandCategoryCode = paramsData.brandCategoryCode?.join(',')
        paramsData.brand = paramsData.brand?.join(',')
        paramsData.category = paramsData.category?.join(',')
      }
      const res = await updateAreaAssignManage(paramsData)
      if (res.status) {
        ElMessage.success('编辑区域分配配置成功')
      }
      loading.close()
    }
    return valid
  }

  // 新增表单数据
  async function handleCreate(): Promise<boolean> {
    console.log(formData)
    // FIXME: 自行根据具体的后端接口修改逻辑
    const valid = await validate()
    if (valid) {
      const loading = ElLoading.service({
        lock: true,
        text: 'Loading...',
        background: 'rgba(0, 0, 0, 0.1)',
      })
      const peek: any = channelOptions.value.find((item) => item.value == formData.channel)
      let paramsData: any = {
        ...JSON.parse(JSON.stringify(formData)),
        provinceCode: Number(formData.provinceCode),
        cityCode: Number(formData.cityCode),
        countyCode: Number(formData.countyCode),
        marketLevel: formData.marketLevelName,
        belongLine: formData.belongLineName,
        belongClassifySale: formData.belongClassifySalesName,
        name: `${peek.label}-${formData.province}-${formData.city}-${formData.county}`,
      }
      if (formData.brandCategoryName) {
        paramsData.brandCategoryName = paramsData.brandCategoryName?.join(',')
        paramsData.brandCategoryCode = paramsData.brandCategoryCode?.join(',')
        paramsData.brand = paramsData.brand?.join(',')
        paramsData.category = paramsData.category?.join(',')
      }
      const res = await createAreaAssignManage(paramsData)
      if (res.status) {
        ElMessage.success('新增区域分配配置成功')
      }
      loading.close()
    }
    return valid
  }

  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '招商年份',
      property: 'year',
      type: 'select',
      options: yearOptions.value,
    },
    {
      label: '所属事业部',
      property: 'belongMarketClassify',
      type: 'select',
      options: belongMarketClassifyOptions.value,
    },
    {
      label: '招商渠道',
      property: 'channel',
      type: 'select',
      options: channelOptions.value,
    },
    {
      label: '招商类型',
      property: 'type',
      type: 'select',
      options: typeOptions.value,
    },
    {
      label: '欲投资品牌品类',
      property: 'brandCategoryCode',
      type: 'select',
      options: brandCategoryCodeOptions.value,
    },
    {
      label: '所属省份',
      property: 'provinceCode',
      type: 'region',
    },
    {
      label: '所属地级市',
      property: 'cityCode',
      type: 'region',
    },
    {
      label: '所属县级',
      property: 'countyCode',
      type: 'region',
    },
    {
      label: '市场级别',
      property: 'marketLevelName',
      type: 'input',
    },
    {
      label: '所属线别',
      property: 'belongLineName',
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
      label: '网络招商专员姓名',
      property: 'netStaffName',
      type: 'input',
    },
    {
      label: '网络招商专员工号',
      property: 'netStaffNo',
      type: 'input',
    },
    {
      label: '线下招商专员姓名',
      property: 'offlineStaffName',
      type: 'input',
    },
    {
      label: '线下招商专员工号',
      property: 'offlineStaffNo',
      type: 'input',
    },
    {
      label: '当前招商情况',
      property: 'status',
      type: 'select',
      options: statusOptions.value,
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
      label: '区域编号',
      property: 'id',
      type: 'input',
    },
  ])

  return {
    formRef,
    searchConfig,
    formData,
    handleSave,
    handleCreate,
    getDetailData,
    setDetailData,
    netStafUsers,
    offlineStaffUsers,

    yearOptions,
    belongMarketClassifyOptions,
    channelOptions,
    typeOptions,
    brandCategoryCodeOptions,
    statusOptions,
    changeBrandCategory,
  }
}
