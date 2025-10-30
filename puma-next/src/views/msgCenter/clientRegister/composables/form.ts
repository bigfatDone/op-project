import { computed, ref } from 'vue'
import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'

export function useMsgCenterAppForm() {

  /** **** 表单options */
    
    
    
    
    
    
    
    
    
    
    

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
label: "主键id",
property: "id",
type: "input",
},
    {
label: "用户id",
property: "userId",
type: "input",
},
    {
label: "用户名",
property: "userName",
type: "input",
},
    {
label: "手机号",
property: "phone",
type: "input",
},
    {
label: "终端",
property: "terminal",
type: "input",
},
    {
label: "终端系统",
property: "terminalOS",
type: "input",
},
    {
label: "终端系统版本",
property: "terminalOSVersion",
type: "input",
},
    {
label: "客户端id",
property: "clientId",
type: "input",
},
    {
label: "客户端别名",
property: "clientAlias",
type: "input",
},
    {
label: "创建时间",
property: "createDt",
type: "input",
},
    {
label: "最后修改时间",
property: "lastUpdateDt",
type: "input",
},
  ])

  return {
    searchConfig,

  }
}
