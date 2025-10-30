import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

// 应用列表
const GET_ALL_APP_LIST = ajax().get('/appcenter/app/app/listAll')
// 子应用列表
const GET_ALL_SUB_APP_LIST = ajax().get('/appcenter/app/subApp/listAll')
// 应用列表查询（分页）
const GET_APP_LIST = ajax().post('/appcenter/app/app/pageCriteriaQuery')
// 创建引用
const CREATE_APP = ajax().post('/appcenter/app/app/create')
// 应用修改
const MODIFY_APP = ajax().put('/appcenter/app/app/modify')
// 子应用创建
const CREATE_SUB_APP = ajax().post('/appcenter/app/subApp/create')
// 子应用修改
const MODIFY_SUB_APP = ajax().put('/appcenter/app/subApp/modify')
// 子应用关联配置修改
const MODIFY_SUB_APP_CONFIG = ajax().put('/appcenter/app/subApp/config/modify')
// 子应用列表查询（分页）
const GET_SUB_APP_LIST = ajax().post('/appcenter/app/subApp/pageCriteriaQuery')
// 子应用平台枚举查询
const SUB_APP_PLATFORM = ajax().get('/appcenter/app/subApp/platform')
// 子应用配置列表查询
const GET_SUB_APP_CONFIG = ajax().post('/appcenter/app/subApp/config/pageCriteriaQuery')
// 公共配置 --- 配置类型
const GET_CONFIG_TYPE_LIST = ajax().get('/appcenter/app/commonConfig/configType')
// 子应用建档配置列表查询
const ARCHIVE_DICT_LIST = ajax().get('/appcenter/app/getArchiveDictList')
// 子应用访问渠道列表
const GET_SUB_APP_CHANNEL_LIST = ajax().get('/appcenter/app/channelList')
// 子应用建档配置修改
const MODIFY_SUB_APP_ARCHIVE = ajax().put('/appcenter/app/archiveDict')
// 子应用归属品牌品类列表查询
const GET_SUB_APP_CATEGORY_BRAND = ajax().get('/appcenter/app/getBrandCategoryList')
// 子应用品牌品类修改
const MODIFY_SUB_APP_BRAND_CATEGORY = ajax().put('/appcenter/app/brandCategory')
// 公共配置列表查询
const APP_COMMON_CONFIG_LIST = ajax().post('/appcenter/app/commonConfig/pageCriteriaQuery')
// 公共配置修改
const MODIFY_COMMON_CONFIG = ajax().put('/appcenter/app/commonConfig/modify')
// 公共配置创建
const CREATE_COMMON_CONFIG = ajax().post('/appcenter/app/commonConfig/create')
// 错误编码管理----统一错误编码信息修改
const MODIFY_ERROR_CODE = ajax().put('/appcenter/uniformError/modify')
// 错误编码管理----统一错误编码信息列表（分页）
const GET_ERROR_CODE_LIST = ajax().post('/appcenter/uniformError/pageCriteriaQuery')
// 错误编码管理----统一错误编码信息创建
const ADD_ERROR_CODE = ajax().post('/appcenter/uniformError/create')
const GET_SERVER_LIST = ajax().get('/appcenter/uniformError/listService')
export default {
  getAllAppList(params) {
    return new Promise((resolve, reject) => {
      request(GET_ALL_APP_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getAllSubAppList(params) {
    return new Promise((resolve, reject) => {
      request(GET_ALL_SUB_APP_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getAppList(params) {
    return new Promise((resolve, reject) => {
      request(GET_APP_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createApp(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_APP, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyApp(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_APP, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createSubApp(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_SUB_APP, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifySubApp(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_SUB_APP, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifySubAppConfig(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_SUB_APP_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getSubAppList(params) {
    return new Promise((resolve, reject) => {
      request(GET_SUB_APP_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getSubAppPlatform(params) {
    return new Promise((resolve, reject) => {
      request(SUB_APP_PLATFORM, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getSubAppConfig(params) {
    return new Promise((resolve, reject) => {
      request(GET_SUB_APP_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getConfigTypeList(params) {
    return new Promise((resolve, reject) => {
      request(GET_CONFIG_TYPE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getArchiveDictList(params) {
    return new Promise((resolve, reject) => {
      request(ARCHIVE_DICT_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getSubAppChannelList(params) {
    return new Promise((resolve, reject) => {
      request(GET_SUB_APP_CHANNEL_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifySubAppArchive(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_SUB_APP_ARCHIVE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getSubAppBrandCategory(params) {
    return new Promise((resolve, reject) => {
      request(GET_SUB_APP_CATEGORY_BRAND, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifySubAppBrandCategory(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_SUB_APP_BRAND_CATEGORY, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getAppCommonConfigList(params) {
    return new Promise((resolve, reject) => {
      request(APP_COMMON_CONFIG_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createCommonConfig(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_COMMON_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyCommonConfig(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_COMMON_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getErrorCodeList(params) {
    return new Promise((resolve, reject) => {
      request(GET_ERROR_CODE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addErrorCode(params) {
    return new Promise((resolve, reject) => {
      request(ADD_ERROR_CODE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyErrorCode(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_ERROR_CODE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getServerList(params) {
    return new Promise((resolve, reject) => {
      request(GET_SERVER_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
