export default {
  pageFindByCriteria: '/workflow/process/processDefinition/pageFindByCriteria', // 查询流程定义分页列表
  start: '/workflow/process/start', // 查询流程定义分页列表
  diagram: '/workflow/process/{processDefinitionId}/diagram', // 获取流程图
  configData: '/workflow/process/{processDefinitionId}/configData', // 获取流程定义的配置展示信息
  active: '/workflow/process/{deploymentId}/active', // 流程激活
  suspend: '/workflow/process/{deploymentId}/suspend', // 流程挂起
  delete: '/workflow/process/{deploymentId}/delete' // 删除流程定义
};
