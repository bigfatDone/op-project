interface formUtils {
  /**
   * 获取控件实例
   * @param {*} key 表单绑定的modelName： data.tableName.fieldName
   * @returns 控件实例
   */
  getActiveFormControlInst:(key:string) => Promise<any>
}


interface ruleUtils {
  /**
   * 通过选择器检查form中对应的值是否都存在
   * const obj = {
   *    selector: {
   *      key1: '1',
   *      key2: '2'
   *    },
   *    test: {
   *      key3: ''
   *    }
   * }
   *
   * checkValueExist(obj, [selector.key1, test.key3]) // false
   * @param {*} formContext 表单对象
   * @param {string[]} selectors 选择器, 要包含data.
   * @returns
   */
  checkValueExist:(formContext:any, selectors:string[])=> boolean

  /**
   * 将规则返回的数据设置到表单
   * @param {*} formData 表单数据对象,_me.data
   * @param {*} val 规则接口返回数据
   */
  setRuleValueToForm:(formData:any, val:any) => void

  /**
   * 规则回显校验
   * @param {string[]} selectors 表单data key组合，data.tableName.fieldName
   * @param {*} context 动态表单上下文
   * @param {string[]} requireSelectors 只有当该参数里面的所有字段都有值，才执行规则接口
   * @param {object} valHandler
   * {
   *    data.tableName.fieldName: function(val) {
   *       // do someing
   *       return val
   *    }
   * }
   */
  checkCallbackRules:(selectors: string[], context:any, requireSelectors:string[], valHandler: function) => void

  /**
   * 规则比较，返回规则接口的数据
   * @param {any} formData 表单数据: _me.data
   */
  checkCompareRules:(formdata) => any
}

interface Permission {
  fields: FiledsPermission,
  table: TablePermission
}

interface SubPermissionConfig {
  nodeId: string,
  permission: {
    add?: boolean,
    del?: boolean,
    hidden?: boolean,
    required?: boolean,
  }
}

interface FormInstance {
  data: BoData
  nodeId: string
  readOnly: boolean
  permission: Permission
  $form: formUtils
  $ruleUtils: ruleUtils
  $req: (url:string, method: 'get'|'post', param: any)=> Promise<{
    status: boolean,
    data: any,
    code: string,
    message: string
  }>

  /**
   * 设置子表操作权限
   * @param {string} subTableName 子表表名
   * @param {SubPermissionConfig[]} configList 配置信息
   */
  handleSubTablePermission: (subTableName: string, configList:SubPermissionConfig[]) => void

  /**
   * 设置子表数据操作权限
   * @param {*} subTableName 子表表名
   * @param {Function} cusmerHandle    自定义函数function(subList, nodeId, boData){}, 优先执行function, function中处理每一项子表数据，sub_row_readonly=true代表数据只读，sub_row_no_delete=true代表数据不可删除
   *                      subList: subTableName对应的子表数据
   *                      nodeId: 当前任务的nodeId,只有任务详情存在nodeId
   *                      boData: 整个表单的数据
   * @param {String} cusmerHandle form/task，task代表处理所有节点任务详情，form代表动态表单单独使用和流程实例详情
   */
  setRowControlPermission: (subTableName: string, customHandle:function) => void
}

declare let _me: FormInstance
;
