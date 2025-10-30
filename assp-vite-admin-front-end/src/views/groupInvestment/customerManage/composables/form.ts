import { computed, ref } from 'vue'
import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'

export function useCustomerManageForm() {

  /** **** 表单options */
    const belongMarketClassifyOptions = ref<SelectOptions>([])

    const channelOptions = ref<SelectOptions>([])

    
    
    
    
    
    

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
label: "所属事业部",
property: "belongMarketClassify",
type: "select",
options: belongMarketClassifyOptions.value,
},
    {
label: "招商渠道",
property: "channel",
type: "select",
options: channelOptions.value,
},
    {
label: "所属省份",
property: "provinceCode",
type: "region",
},
    {
label: "所属地级市",
property: "cityCode",
type: "region",
},
    {
label: "所属县级",
property: "countyCode",
type: "region",
},
    {
label: "加盟时间",
property: "time",
type: "date",
},
    {
label: "客户编码",
property: "id",
type: "input",
},
    {
label: "品牌-品类",
property: "brandCategoryName",
type: "input",
},
  ])

  return {
    searchConfig,

    belongMarketClassifyOptions,
    channelOptions,
  }
}
