export default {
  pageFindByCriteria: '/workflow/model/master/pageFindByCriteria', // 查询主版本模型分页列表
  pageFindByModelKeyCriteria: '/workflow/model/{modelKey}/pageFindByModelKeyCriteria', // 查询同一模型所有版本分页列表
  get: '/workflow/model/{modelId}/get',
  delete: '/workflow/model/{id}', // 删除基本信息和模型
  copy: '/workflow/model/copy', // 复制流程模型
  create: '/workflow/model/create', // 新建基本信息和模型
  modify: '/workflow/model/modify', // 修改基本信息
  modifyModelAndSetBpmn: '/workflow/model/modifyModelAndSetBpmn', // 修改基本信息和模型
  deploy: '/workflow/model/{modelId}/deploy', // 模型部署
  createNewVersion: '/workflow/model/createNewVersion', // 创建模型新版本
  versionList: '/workflow/model/{modelKey}/version/list', // 模型版本列表
  switch: '/workflow/model/{modelId}/masterVersion/switch', // 切换为主版本
  config: '/workflow/model/{modelInfoId}/config', // 详情
  dataAuth: '/workflow/auth/dataAuth', // 创建数据权限
  AuthPageFindByCriteria: '/workflow/auth/authDesc/pageFindByCriteria', // 分页查询流程数据权限描述信息
  dataAuthDelete: '/workflow/auth/authDesc', // 删除流程授权记录

  brandConditionInfoFromModel:"/workflow/model/branchConditionInfo", // 流程模型获取分支节点配置信息
  branchConditionSaveByModelId:"/workflow/model/branchConditionSave", // 流程模型保存分支表达式
};
