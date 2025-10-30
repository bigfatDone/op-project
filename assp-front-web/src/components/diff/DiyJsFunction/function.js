const commonFunction = [
  {
    label: "节点id",
    desc: "",
    value: `_me.nodeId`
  },
  {
    label: "表单只读",
    desc: "",
    value: "_me.readOnly"
  },
  {
    label: "请求方法",
    desc: "",
    value: `_me.$req(url, method, params).then(function(res){

});`
  },
  {
    label: "全局watch方法",
    desc: "",
    value: `_me.$watch(key,function(val,oval){

});`
  },
  {
    label: "当前路由path",
    desc: "",
    value: `_me.$route.path`
  },
  {
    label: "当前用户账号",
    desc: "",
    value: `currentUser.account`
  },
  {
    label: "当前用户名称",
    desc: "",
    value: `currentUser.fullname`
  }
];
// const ruleFcuntion = [
//   {
//     label: "通过选择器检查form中对应的值是否都存在",
//     desc: "",
//     value: `_me.$ruleUtils.checkValueExist(_me, []);`
//   },
//   {
//     label: "将回显规则返回的数据设置到表单",
//     desc: "",
//     value: "_me.$ruleUtils.setRuleValueToForm(_me.data, val);"
//   },
//   {
//     label: "规则回显校验",
//     desc: "",
//     value: "_me.$ruleUtils.checkCallbackRules([],_me,[]);"
//   },
//   {
//     label: "规则比较",
//     desc: "",
//     value: "_me.$ruleUtils.checkCompareRules(_me.data);"
//   }
// ];

// const permissionFunction = [
//   {
//     label: "设置子表操作权限",
//     desc: "",
//     value: `_me.handleSubTablePermission(tableName, configList);`
//   },
//   {
//     label: "设置子表数据操作权限",
//     desc: "",
//     value: `_me.setRowControlPermission(subTableName, customHandle);`
//   }
// ];

// const formFunction = [
//   {
//     label: "获取表单控件实例",
//     desc: "",
//     value: `_me.$form.getActiveFormControlInst(key).then(function(inst){

// });`
//   }
// ];

const functionTree = [
  {
    label: "公共函数和变量",
    children: commonFunction
  }
  // {
  //   label: "权限控制函数",
  //   children: permissionFunction
  // },
  // {
  //   label: "表单相关函数",
  //   children: formFunction
  // },
  // { label: "规则相关函数", children: ruleFcuntion }
];

export default functionTree;
