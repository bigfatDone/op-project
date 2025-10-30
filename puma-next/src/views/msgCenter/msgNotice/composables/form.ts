import { computed, ref } from 'vue'
import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'

export function useMsgcenterSmsNoticeForm() {

  /** **** 表单options */
    
    
    
    
    
    
    
    
    
    

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
label: "traceId",
property: "traceId",
type: "input",
},
    {
label: "系统",
property: "sysPlatform",
type: "input",
},
    {
label: "模块",
property: "sysModule",
type: "input",
},
    {
label: "节点",
property: "sysNode",
type: "input",
},
    {
label: "手机号",
property: "receiverId",
type: "input",
},
    {
label: "标题",
property: "title",
type: "input",
},
    {
label: "内容",
property: "content",
type: "input",
},
    {
label: "推送结果",
property: "pushResult",
type: "input",
},
    {
label: "创建时间",
property: "createDt",
type: "input",
},
    {
label: "最后更新时间",
property: "lastUpdateDt",
type: "input",
},
  ])

  return {
    searchConfig,

  }
}
