import Vue from 'vue'
import utils from '@/core/hotent-ui-util.js'
import { Message } from 'element-ui'
import { reqWebApi } from '@/request/index'
function _setValue(value, type) {
  return type === 'array' ? (value ? [value] : null) : value
}

const CustomQuery = {
  _inst: null,
  setInst(vm) {
    this._inst = vm
  },
  /**
   * 通过别名获取关联查询定义
   */
  get: alias => {
    return new Promise((resolve, reject) => {
      if (!alias) {
        reject('alias can not be null.')
      }
      let _query = null
      // 通过vuex加载关联查询对象
      const unwatchMethod = CustomQuery._inst.$store.watch(
        state => state.webFormDynamicConfig.customQueryData,
        val => {
          if (val) {
            _query = val[alias]
          }
          if (_query) {
            setTimeout(() => {
              // 获取到指定别名的关联查询后即移除watch
              unwatchMethod && unwatchMethod()
            }, 10)
            resolve(_query)
          }
        },
        { deep: true, immediate: true }
      )
      setTimeout(() => {
        // vuex缓存的数据中没找到关联查询时，查询后台
        !_query && CustomQuery._inst.$store.dispatch('webFormDynamicConfig/getCustomQuery', alias)
        // 15秒后未找到关联查询时，移除watch并显示错误信息。
        setTimeout(() => {
          if (!_query) {
            unwatchMethod()
            reject()
            CustomQuery._throwException(`未找到别名为${alias}的关联查询`)
          }
        }, 15000)
      }, 10)
    })
  },
  /**
   * 通过别名获取对话框
   */
  getDialog: alias => {
    return new Promise((resolve, reject) => {
      if (!alias) {
        reject('alias can not be null.')
      }
      let _query = null
      // 通过vuex加载关联查询对象
      const unwatchMethod = CustomQuery._inst.$store.watch(
        state => state.webFormDynamicConfig.customDialogData,
        val => {
          if (val) {
            _query = val[alias]
          }
          if (_query) {
            setTimeout(() => {
              // 获取到指定别名的关联查询后即移除watch
              unwatchMethod && unwatchMethod()
            }, 10)
            resolve(_query)
          }
        },
        { deep: true, immediate: true }
      )
      setTimeout(() => {
        // vuex缓存的数据中没找到关联查询时，查询后台
        !_query && CustomQuery._inst.$store.dispatch('webFormDynamicConfig/getCustomDialog', alias)
        // 15秒后未找到关联查询时，移除watch并显示错误信息。
        setTimeout(() => {
          if (!_query) {
            unwatchMethod()
            reject()
            CustomQuery._throwException(`未找到别名为${alias}的关联查询`)
          }
        }, 15000)
      }, 10)
    })
  },
  /**
   * 传入输入建议字符串，返回查询到的数据
   */
  loadAutoComplete: (alias, params) => {
    return new Promise((resolve, reject) => {
      CustomQuery.get(alias).then(
        query => {
          // 执行关联查询
          CustomQuery._doQuery(query, params, '3').then(data => {
            resolve(data)
          })
        },
        () => {
          reject()
        }
      )
    })
  },
  /**
   * 传入关联查询别名和查询参数，返回查询到的数据
   */
  load: (alias, params) => {
    return new Promise((resolve, reject) => {
      CustomQuery.get(alias).then(
        query => {
          // 执行关联查询
          CustomQuery._doQuery(query, params, '1').then(data => {
            resolve(data)
          })
        },
        () => {
          reject()
        }
      )
    })
  },

  /**
   * 传入对话框别名和查询参数，返回查询到的数据
   */
  loadDialog: (alias, params) => {
    return new Promise((resolve, reject) => {
      CustomQuery.getDialog(alias).then(
        query => {
          // 执行关联查询
          CustomQuery._doQuery(query, params, '2', data => {
            resolve(data)
          })
        },
        () => {
          reject()
        }
      )
    })
  },
  _throwException: msg => {
    Message.error(msg)
    throw msg
  },
  // 处理POST请求时的参数
  _handlePostData: (query, queryParams) => {
    if (!query.dataParam || query.dataParam.constructor != String) {
      return queryParams
    }
    // 构建上下文数据对象
    let ctx = {}
    queryParams &&
      queryParams.forEach(element => {
        ctx[element.key] = element.value
      })
    const exp = utils.parseExp(query.dataParam, ctx)
    try {
      return JSON.parse(exp)
    } catch (e) {
      CustomQuery._throwException(`POST参数不是有效的JSON格式${query.dataParam}`)
    }
  },
  // 处理GET请求的URL（GET请求的查询参数追加到URL后面）
  _handleGetUrl: (url, queryParams) => {
    if (!url) {
      CustomQuery._throwException('Restful类型的url地址为空')
    }
    let urlParamsAry = []
    queryParams &&
      queryParams.forEach(q => {
        urlParamsAry.push(`${q.key}=${q.value}`)
      })
    const linkWord = url.indexOf('?') == -1 ? '?' : '&'
    return `${url}${linkWord}${urlParamsAry.join('&')}`
  },
  /**
   *
   * @param {*} query
   * @param {*} params
   * @param {*} type 1: select，2: dialog, 3: autoComplete
   * @returns
   */
  _doQuery: async (query, params, type) => {
    params = params || {}
    // 复制一份关联查询对象
    query = { ...query }
    // 关联数据始终查询第一页
    const page = 1
    // 关联数据查询参数
    let queryParams = []
    if (query.conditionField) {
      try {
        const conditionFields = JSON.parse(query.conditionField)
        // 构建查询参数
        if (conditionFields && conditionFields.constructor == Array && conditionFields.length > 0) {
          conditionFields.forEach(c => {
            // 默认按照固定值构建查询参数
            let obj = {
              key: c.field,
              value: _setValue(c.defaultValue, c.valueType),
            }
            // 参数传入时获取传入的params中的同名参数值
            // type : 1 - 参数传入, 2 - 固定值
            if (c.type != '2') {
              if (params.hasOwnProperty(c.field)) {
                obj.value = _setValue(params[c.field], c.valueType)
              }
            }
            queryParams.push(obj)
          })
        }
      } catch (e) {
        CustomQuery._throwException(`条件字段的JSON格式错误：${e}`)
      }
    }
    // 构建查询地址
    let queryUrl = query.requestUrl

    // 处理url地址中的${服务名}
    queryUrl = utils.parseUrl(queryUrl)

    let requestMethod = query.requestType || 'POST'

    // 处理接口参数
    let requestParams = {}
    if (type == 1) {
      queryParams.forEach(obj => {
        requestParams[obj.key] = obj.value
      })
    }
    if (type == 2) {
      queryParams.forEach(obj => {
        requestParams[obj.key] = obj.value
      })
      requestParams = Object.assign(params, requestParams)
    } else if (type == 3) {
      queryParams.forEach(obj => {
        requestParams[obj.key] = params
      })
    }

    // 调用自定义接口
    let response = await reqWebApi(queryUrl, requestMethod, requestParams)
    // 处理接口返回的数据
    let data
    if (type == 2) {
      data = CustomQuery._handleDialogResponse(response.data, query.resultField)
    } else {
      data = CustomQuery._handleResponse(response.data, query.resultField)
    }
    return data
  },
  _handleDialogResponse: (data, query) => {
    if (!data) {
      console.warn('返回的数据为空')
      return []
    }
    if (data.constructor == String) {
      try {
        data = JSON.parse(data)
      } catch (e) {
        CustomQuery._throwException(`将返回值解析为JSON对象时出错了：${e}`)
      }
    }
    let result = { records: [] }
    if (data.constructor == Object) {
      if (data && data.records) {
        result.records = data.records
        //如果有分页
        if (data.pages) {
          result.pageResult = {
            pageNo: data.pages,
            pageSize: data.size,
            total: data.total,
          }
        }
      }
    } else if (data.constructor == Array) {
      // 已经是数组类型时，不再通过rowsKey提取
      result.records = data
    } else {
      CustomQuery._throwException(`返回的数据无法解析:${data}`)
    }
    return result
  },
  _handleResponse: (data, rowsKey) => {
    if (!data) {
      console.warn('返回的数据为空')
      return []
    }
    if (data.constructor == String) {
      try {
        data = JSON.parse(data)
      } catch (e) {
        CustomQuery._throwException(`将返回值解析为JSON对象时出错了：${e}`)
      }
    }
    let _data = Array.isArray(data.records) ? data.records : data
    if (_data.constructor == Object) {
      // 如果没有指定提取key，则将返回值包装为列表
      if (!rowsKey) {
        return [_data]
      }
      try {
        return utils.getValueByPath(_data, rowsKey)
      } catch (e) {
        CustomQuery._throwException(`从返回的数据中提取数组时出错了：${e}`)
      }
    } else if (_data.constructor == Array) {
      // 已经是数组类型时，不再通过rowsKey提取
      return _data
    } else {
      CustomQuery._throwException(`返回的数据无法解析:${_data}`)
    }
  },
}

export default CustomQuery
