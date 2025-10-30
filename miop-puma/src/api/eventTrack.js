import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

// 项目列表查询
const GET_PROJECT_LIST = ajax().post('/appcenter/project/page')
// 项目列表删除
const DELETED_PROJECT = ajax().post('/appcenter/project/delete')
// 项目列表新增
const ADD_PROJECT = ajax().post('/appcenter/project')
// 项目列表名称修改
const RENAME_PROJECT = ajax().post('/appcenter/project/rename')
// 项目修改
const MODIFT_PROJECT = ajax().put('/appcenter/project/modify')

/************************* 应用 *******************************/
// 修改项目应用
// 分页查询项目APP信息
const GET_PROJECT_APP_LIST = ajax().post('/appcenter/project/app/page')
// 删除一个/多个项目应用
const PROJECT_DELETED_APP = ajax().post('/appcenter/project/app/delete')
// 新增项目应用
const CREATE_PROJECT_APP = ajax().post('/appcenter/project/app/create')
// 查询所有已关联的应用id
const GET_PROJECT_RELATE_SUB_APP_IDS = ajax().get('/appcenter/project/app/list-all-appid')

/************************* 分组 *******************************/
// 分组应用列表查询
const GET_GROUP_LIST = ajax().post('/appcenter/group/page')
// 新增分组
const CREATE_GROUP = ajax().post('/appcenter/group/create')
// 修改分组名称
const RENAME_GROUP = ajax().post('/appcenter/group/rename')
// 删除分组
const DELETED_GROUP = ajax().get('/appcenter/group/delete')
// 分组管理列表查询
const GET_GROUP_ITEM_LIST = ajax().post('/appcenter/group-item/page')
// 分组管理配置列表删除
const DELETE_GROUP_ITEM = ajax().post('appcenter/group-item/delete')
// 分组管理列表新增
const ADD_GROUPD_ITEM = ajax().post('/appcenter/group-item/create')

/*************************【元素】*******************************/
// 新增元素
const CREATE_ELEMENT = ajax().post('/appcenter/element/create')
// 修改元素
const UPDATE_ELEMENT = ajax().post('/appcenter/element/update')
// 修改元素名称
const RENAME_ELEMENT = ajax().post('/appcenter/element/rename')
// 删除元素
const DELETED_ELEMENT = ajax().post('/appcenter/element/delete')
// 分页查询元素信息
const GET_ELEMENT_PAGE = ajax().post('/appcenter/element/page')
// 分页查询元素信息
const GET_ELEMENT_INFO = ajax().get('/appcenter/element/info')

/*************************【页面】*******************************/
// 页面列表
const GET_PAGEVIEW_LIST = ajax().post('/appcenter/page-view/page')
// 新增页面
const CREATE_PAGEVIEW = ajax().post('/appcenter/page-view/create')
// 修改页面
const UPDATE_PAGEVIEW = ajax().post('/appcenter/page-view/update')
// 修改页面名称
const RENAME_PAGEVIEW = ajax().post('/appcenter/page-view/rename')
// 删除页面
const DELETED_PAGEVIEW = ajax().post('/appcenter/page-view/delete')

/*************************【属性配置】*******************************/
// 列表
const GET_ATTR_CONF_LIST = ajax().post('/appcenter/et/attrConf/page')
const CREATE_ATTR_CONF = ajax().post('/appcenter/et/attrConf/create')
const UPDATE_ATTR_CONF = ajax().post('/appcenter/et/attrConf/update')
const DELETE_ATTR_CONF = ajax().post('/appcenter/et/attrConf/:id/delete')

export default {
  getProjectList(params) {
    return new Promise((resolve, reject) => {
      request(GET_PROJECT_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addProject(params) {
    return new Promise((resolve, reject) => {
      request(ADD_PROJECT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyProject(params) {
    return new Promise((resolve, reject) => {
      request(MODIFT_PROJECT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  renameProject(params) {
    return new Promise((resolve, reject) => {
      request(RENAME_PROJECT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deleteProject(params) {
    return new Promise((resolve, reject) => {
      request(DELETED_PROJECT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getProjectAppList(params) {
    return new Promise((resolve, reject) => {
      request(GET_PROJECT_APP_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deleteProjectApps(params) {
    return new Promise((resolve, reject) => {
      request(PROJECT_DELETED_APP, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getProjectRelateIds(params) {
    return new Promise((resolve, reject) => {
      request(GET_PROJECT_RELATE_SUB_APP_IDS, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  projectCreateApp(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_PROJECT_APP, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getGroupList(params) {
    return new Promise((resolve, reject) => {
      request(GET_GROUP_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getGroupItemList(params) {
    return new Promise((resolve, reject) => {
      request(GET_GROUP_ITEM_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addGroupItem(params) {
    return new Promise((resolve, reject) => {
      request(ADD_GROUPD_ITEM, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deleteGroupItem(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_GROUP_ITEM, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createGroup(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_GROUP, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  renameRroup(params) {
    return new Promise((resolve, reject) => {
      request(RENAME_GROUP, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deletedGroup(params) {
    return new Promise((resolve, reject) => {
      request(DELETED_GROUP, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getElementPage(params) {
    return new Promise((resolve, reject) => {
      request(GET_ELEMENT_PAGE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createElement(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_ELEMENT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateElement(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_ELEMENT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  renameElement(params) {
    return new Promise((resolve, reject) => {
      request(RENAME_ELEMENT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getElementInfo(params) {
    return new Promise((resolve, reject) => {
      request(GET_ELEMENT_INFO, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deletedElement(params) {
    return new Promise((resolve, reject) => {
      request(DELETED_ELEMENT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getPageViewList(params) {
    return new Promise((resolve, reject) => {
      request(GET_PAGEVIEW_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createPageView(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_PAGEVIEW, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updatePageView(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_PAGEVIEW, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  renamePageView(params) {
    return new Promise((resolve, reject) => {
      request(RENAME_PAGEVIEW, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deletedPageView(params) {
    return new Promise((resolve, reject) => {
      request(DELETED_PAGEVIEW, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getAttrConfList(params) {
    return new Promise((resolve, reject) => {
      request(GET_ATTR_CONF_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createAttrConf(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_ATTR_CONF, params).then((res) => {
        if (res.status) {
          resolve(res)
        } else {
          reject(res)
        }
      })
    })
  },
  updateAttrConf(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_ATTR_CONF, params).then((res) => {
        if (res.status) {
          resolve(res)
        } else {
          reject(res)
        }
      })
    })
  },
  deletedAttrConf(id) {
    return new Promise((resolve, reject) => {
      request(DELETE_ATTR_CONF, {
        id,
      }).then((res) => {
        if (res.status) {
          resolve(res)
        } else {
          reject(res)
        }
      })
    })
  },
}
