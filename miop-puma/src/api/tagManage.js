import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

// 分页查询标签对象列表
const GET_TAG_OBJ_LIST = ajax().post('/bsplatform/tagObject/pages')
// 分页查询标签列表
const GET_TAG_LIST = ajax().post('/bsplatform/tag/pageCriteriaQuery')
// 业务系统列表
// TODO: 这个要放到公共getter，并且缓存
const GET_SYS_PLATFORM = ajax().get('/bsplatform/app/listAll')
// 适用业务对象类型列表
const GET_UNIQUE_TYPE_LIST = ajax().get('/bsplatform/tag/businessType/list')
// 创建标签
const CREATE_TAG = ajax().post('/bsplatform/tag/create')
// 标签详情
const GET_TAG_DETAIL = ajax().get('/bsplatform/tag/:id/get')
// 更新标签
const MODIFY_TAG = ajax().put('/bsplatform/tag/self/modify')
// 分页查询标签值
const GET_VALUE_TAG_LIST = ajax().post('/bsplatform/tag/value/pageCriteriaQuery')
// 标签值修改
const MODIFY_VALUE_TAG = ajax().put('/bsplatform/tag/value/modify')
// 添加标签值
const ADD_VALUE_TAG = ajax().post('/bsplatform/tag/value/add')
// 标签值删除
const DELETE_VALUE_TAG = ajax().delete('/bsplatform/tag/value/:id/delete')
// 根据条件分页查询标签文章示例列表
const GET_INFO_LIST = ajax().post('/bsplatform/tagValueInfo/queryByPage')
// 标签删除
const DELETE_TAG = ajax().delete('/bsplatform/tag/:id/delete')
export default {
  getTagObjList(params) {
    return new Promise((resolve, reject) => {
      request(GET_TAG_OBJ_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getTagList(params) {
    return new Promise((resolve, reject) => {
      request(GET_TAG_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getSysPlatform(params) {
    return new Promise((resolve, reject) => {
      request(GET_SYS_PLATFORM, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getUniqueKeyTypeList(params) {
    return new Promise((resolve, reject) => {
      request(GET_UNIQUE_TYPE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createTag(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_TAG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getTagDetail(id) {
    return new Promise((resolve, reject) => {
      request(GET_TAG_DETAIL, {
        id: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyTag(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_TAG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getValueTagList(params) {
    return new Promise((resolve, reject) => {
      request(GET_VALUE_TAG_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyValueTag(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_VALUE_TAG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addValueTag(params) {
    return new Promise((resolve, reject) => {
      request(ADD_VALUE_TAG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deleteValueTag(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_VALUE_TAG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getInfoList(params) {
    return new Promise((resolve, reject) => {
      request(GET_INFO_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deleteTag(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_TAG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
