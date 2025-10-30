import subsidyMarketing from "@/api/subsidyMarketing";
import { ref } from "vue-demi";
function getCanConfigField(config, permissionPathList, result) {
  if (Array.isArray(config)) {
    config.forEach(c => getCanConfigField(c, permissionPathList, result));
  } else {
    if (
      config.permissionPath &&
      permissionPathList.some(x => x === config.permissionPath)
    ) {
      result.push(config);
    } else if (config.list || config.columns) {
      const _list = config.list || config.columns;
      getCanConfigField(_list, permissionPathList, result);
    }
  }
}
// 获取字段列表
function getFields(formConfig) {
  const fieldList = [];
  handleFormConfig(formConfig, fieldList);
  return fieldList;

  function handleFormConfig(config, result) {
    if (Array.isArray(config)) {
      config.forEach(c => handleFormConfig(c, result));
    } else {
      if (config.fieldPath && config.permissionPath) {
        result.push(config);
      } else if (config.isLayout || config.list || config.columns) {
        const _list = config.list || config.columns || [];
        handleFormConfig(_list, result);
      }
    }
  }
}
// 获取表格列表
function getTables(formConfig) {
  // console.log(formConfig)
  const tableList = [];
  handleFormConfig(formConfig, tableList);
  return tableList;

  function handleFormConfig(config, result) {
    if (Array.isArray(config)) {
      config.forEach(c => handleFormConfig(c, result));
    } else {
      if (config.ctrlType && config.ctrlType.indexOf("sub") > -1) {
        result.push(config);
      } else if (config.isLayout || config.list || config.columns) {
        const _list = config.list || config.columns || [];
        handleFormConfig(_list, result);
      }
    }
  }
}

export function useFormConfig(flowSelection) {
  /**
   * 根据项目id获取表单配置数据
   * @param {*} id 项目id
   * @returns
   */
  async function getFormConfigByProjectId(id) {
    const res = await subsidyMarketing.getProjectJson({
      id
    });
    let formConfig = [];
    let mainFields = [];
    let subFields = [];
    let tableInfo = [];
    if (res.status) {
      formConfig = JSON.parse(res.data.data.formData);
    }
    const fields = getFields(formConfig);
    tableInfo = getTables(formConfig);
    mainFields = fields.filter(
      x => !x.parentNodeType || x.parentNodeType !== "sub"
    );
    subFields = fields.filter(
      x => x.parentNodeType && x.parentNodeType === "sub"
    );

    return {
      formConfig,
      mainFields,
      subFields,
      tableInfo
    };
  }
  /**
   * 根据项目id获取项目类型列表
   * @param {*} id
   * @returns
   */
  async function getProjectTypeListFromFormConfig(id) {
    const res = await subsidyMarketing.getProjectJson({
      id
    });
    let projectTypeList = [];
    if (res.status) {
      const formConfig = JSON.parse(res.data.data.formData);
      const _list = [];

      // 广告补贴拿dyfo_ad_subsidy_assp_biz.ad_type
      if (flowSelection.value.businessType == "4") {
        getCanConfigField(
          formConfig,
          ["dyfo_ad_subsidy_assp_biz.ad_type"],
          _list
        );
      }
      // 装修样品补贴拿dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu
      if (flowSelection.value.businessType == "9") {
        getCanConfigField(
          formConfig,
          ["dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu"],
          _list
        );
      }
      // 卖场补贴拿dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu
      if (flowSelection.value.businessType == "10") {
        getCanConfigField(
          formConfig,
          ["dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu"],
          _list
        );
      }
      // 特批补贴拿dyfo_tpsq_biz_item.te_pi_xian_mu
      if (flowSelection.value.businessType == "14") {
        getCanConfigField(
          formConfig,
          ["dyfo_tpsq_biz_item.te_pi_xian_mu"],
          _list
        );
      }

      if (_list[0] && _list[0].options && _list[0].options.options) {
        projectTypeList = _list[0].options.options.map(item => {
          return {
            label: item.value,
            value: item.key
          };
        });
      }
    }
    return projectTypeList;
  }

  return {
    getFormConfigByProjectId,
    getProjectTypeListFromFormConfig
  };
}
