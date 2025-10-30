export default {
  modify: '/workflow/config/flowDefinition/modify',
  buttonList: '/workflow/config/button/list',
  modifyByModelMasterVersion: '/workflow/config/flowDefinition/modifyByModelMasterVersion', // 流程节点配置信息修改（根据模型当前主版本）
  pageFindMultiScript: '/workflow/config/pageFindMultiScript', // 分页查询脚本（用户脚本或条件脚本），
  varTree: '/workflow/config/varTree', // 查询变量树，
  branchConditionInfo: '/workflow/config/flowDefinition/branchConditionInfo', // 获取分支节点配置信息，
  branchConditionSaveByModelMasterVersion: '/workflow/config/flowDefinition/branchConditionSaveByModelMasterVersion', // 分支表达式修改（根据模型当前主版本），
  branchConditionSave: '/workflow/config/flowDefinition/branchConditionSave', // 分支表达式修改
  configLogListSimple: '/workflow/config/log/listSimple', // 获取日志列表
  configLogDetail: '/workflow/config/log/detail/{id}', // 获取日志详情
  getTreeMultiInstance: '/workflow/config/varTree/multiInstance', // 获取多实例节点变量
  testScript: '/workflow/script/testScript', // 脚本测试
};
