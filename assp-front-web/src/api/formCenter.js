import Ajax from "@/services/convertors/ajax-config";
import { request } from "@/services/index";
const ajax = config => new Ajax(config);

// 建模模块
// 建模分页查询
const GET_MODEL_LIST = ajax().post(
  "dynamicform/bizDefinition/pageFindByCriteria"
);
// 根据ids获取多个建模数据
const GET_MODEL_DEFINITION = ajax().post("dynamicform/bizDefinition/findByIds");
const GET_FORM_DEFINITION = ajax().get(
  "dynamicform/formDefinition/getById/:id"
);

// 表单
// 表单列表
const GET_FORM_LIST = ajax().post(
  "dynamicform/formDefinition/pageFindByCriteria"
);
// 新建表单配置
const CREATE_FORM_DEFINITION = ajax().post("dynamicform/formDefinition/create");
// 修改表单配置
const MODIFY_FORM_DEFINITION = ajax().put("dynamicform/formDefinition/modify");
// 表单发布
const PUBLISH_FORM = ajax().put(
  "dynamicform/formDefinition/publishFormInstance"
);
// 根据id获取表单绑定的建模关系
const GET_FORM_BO_LIST = ajax().get(
  "dynamicform/formBizRela/getByFormDefinitionId"
);
// 获取表单实例key
const GET_FORM_INST_BY_KEY = ajax().get(
  "dynamicform/formInstance/findMainVersionByFormKey/:formKey"
);
// 保存html和divjs
const SAVE_HTML_AND_JS = ajax().put("dynamicform/formInstance/saveFormJs");
export default {
  getModeList(params) {
    return new Promise((resolve, reject) => {
      request(GET_MODEL_LIST, params).then(res => {
        if (res.status) {
          resolve(res.data);
        } else {
          reject(res);
        }
      });
    });
  },
  getModelDefinition(ids) {
    return new Promise((resolve, reject) => {
      request(GET_MODEL_DEFINITION, {
        ids
      }).then(res => {
        if (res.status) {
          resolve(res.data);
        } else {
          reject(res);
        }
      });
    });
  },
  getFormDefinition(params) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_DEFINITION, {
        id: params
      }).then(res => {
        if (res.status) {
          resolve(res.data);
        } else {
          reject(res);
        }
      });
    });
  },

  getFormList(params) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_LIST, params).then(res => {
        if (res.status) {
          resolve(res.data);
        } else {
          reject(res);
        }
      });
    });
  },
  getFormBoList(params) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_BO_LIST, {
        formDefinitionId: params
      }).then(res => {
        if (res.status) {
          resolve(res.data);
        } else {
          reject(res);
        }
      });
    });
  },
  createFormDefinition(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_FORM_DEFINITION, params).then(res => {
        if (res.status) {
          resolve(res.data);
        } else {
          reject(res);
        }
      });
    });
  },
  modifyFormDefinition(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_FORM_DEFINITION, params).then(res => {
        if (res.status) {
          resolve(res.data);
        } else {
          reject(res);
        }
      });
    });
  },
  pushlishForm(id) {
    return new Promise((resolve, reject) => {
      request(PUBLISH_FORM, {
        id
      }).then(res => {
        if (res.status) {
          resolve(res.data);
        } else {
          reject(res);
        }
      });
    });
  },
  getFormInstByKey(formKey) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_INST_BY_KEY, {
        formKey
      }).then(res => {
        if (res.status) {
          resolve(res.data);
        } else {
          reject(res);
        }
      });
    });
  },
  saveHtmlandJs(params) {
    return new Promise((resolve, reject) => {
      request(SAVE_HTML_AND_JS, params).then(res => {
        if (res.status) {
          resolve(res.data);
        } else {
          reject(res);
        }
      });
    });
  }
};
