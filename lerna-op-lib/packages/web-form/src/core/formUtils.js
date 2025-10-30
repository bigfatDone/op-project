import { Notification } from 'element-ui'
let notifications = {} //用来获取弹窗的实例，以对对应弹窗进行操作
function handleFormValidateError(errors, showNotify) {
  let errorMsg = []
  errors &&
    errors.forEach(e => {
      let fieldLabel = ''
      if (e.field) {
        if (e.field.indexOf('-') != -1) {
          fieldLabel = e.field.substr(e.field.indexOf('-') + 1)
        } else {
          fieldLabel = e.field
        }
      }
      errorMsg.push(`${fieldLabel} ${e.msg}`)
    })
  if (errorMsg.length > 0) {
    if (document.getElementsByName('online-form')[0]) {
      let frmInst = document.getElementsByName('online-form')[0].__vue__
      let jsonObj = frmInst.$refs.onlineForm.$refs
      for (let key in jsonObj) {
        if (jsonObj[key]) {
          let textContent = jsonObj[key].$el.textContent
          for (let i = 0; i < errorMsg.length; i++) {
            if (textContent.indexOf(errorMsg[i]) != -1) {
              if (document.getElementsByClassName(key)[0]) {
                document.getElementsByClassName(key)[0].style.color = 'red'
              }
              break
            }
          }
        }
      }
    }
    if (showNotify) {
      handleErrorNotify(errorMsg)
    }
    return errorMsg
  }
}
function closeAllNotification() {
  for (let key in notifications) {
    notifications[key].close()
    delete notifications[key]
  }
}

// 错误弹窗提示
function handleErrorNotify(errorMsg) {
  closeAllNotification()
  let notifi = Notification.error({
    title: '系统提示',
    dangerouslyUseHTMLString: true,
    message: `请正确的填写以下表单内容：<br/>${errorMsg.join('<br/>')}`,
    duration: 0,
  })
  notifications[notifi.id] = notifi
}

/**
 * 获取动态表单数据
 * @param {*} validate 是否自动校验
 * @param {*} refId 多个onlineform时，可指定获取对应refId的表单
 * @param {*} showNotify 是否展示系统提示框
 * @returns
 */
export const getOnlineFormData = (validate, options = {}) => {
  const { refId = null, showNotify = true } = options
  return new Promise((resolve, reject) => {
    let formElementAry = document.getElementsByName('online-form')
    let frmFrame = document.getElementById('frmFrame')
    if ((!formElementAry || formElementAry.length != 1) && frmFrame) {
      if (frmFrame && frmFrame.length > 0) {
        var frm = frmFrame[0]
        var isCallBack = false
        var cancelTimeout = false

        var isTimeOut = false
        // 子页面是否收到了消息
        var isRoger = false
        frm.contentWindow.postMessage('saveData', '*')
        window.addEventListener('message', function (e) {
          if (e.data && e.data.constructor == Object) {
            if (e.data.type == 'saveData' && !isCallBack) {
              isCallBack = true
              if (e.data.state && !isTimeOut) {
                let iframeData = {
                  businessKey: e.data.businessKey,
                  sysCode: e.data.sysCode,
                }
                if (e.data.vars) {
                  iframeData.vars = e.data.vars
                }
                resolve(iframeData)
              }
            } else if (e.data.type == 'cancelTimeout') {
              cancelTimeout = true
            } else if (e.data.type == 'roger' && !isRoger) {
              isRoger = true
            }
          }
        })

        // 只要子页面引入了hotent.helper.js，父页面发送了消息后，子页面会马上回复`roger`。
        // 这里设置0.5秒后未收到`roger`消息则认为子页面未引入hotent.helper.js，此时直接reject。
        setTimeout(function () {
          if (!isRoger) {
            reject(6)
          }
        }, 500)

        // 设置10秒超时机制，如果超时则不再往下执行
        setTimeout(function () {
          if (!isCallBack && !cancelTimeout) {
            isTimeOut = true
            reject('URL表单处理业务数据超时.')
          }
        }, 10000)
      } else {
        reject('未获取到在线表单或者URL表单.')
      }
    } else {
      let frmInst = null
      if (formElementAry.length === 1) {
        frmInst = formElementAry[0].__vue__
      } else if (formElementAry.length > 1 && refId) {
        for (let i = 0; i <= formElementAry.length - 1; i++) {
          if (formElementAry[i].__vue__.$attrs.refId === refId) {
            frmInst = formElementAry[i].__vue__
          }
        }
      }
      if (!frmInst || !frmInst._isVue) {
        console.error('使用了在线表单，但是表单为空或者加载失败.')
        resolve(null)
      }
      //处理handsontable子表数据
      let refs = frmInst.$refs['onlineForm'].$refs
      let hotData = true
      if (refs) {
        for (const ref in refs) {
          if (refs.hasOwnProperty(ref) && ref.indexOf('hottable.') == 0) {
            const refEle = refs[ref]
            hotData = refEle.getHotTableData(true)
            if (hotData && Array.isArray(hotData)) {
              const names = ref.split('.')
              if (hotData && Array.isArray(hotData)) {
                frmInst.data[names[1]][names[2]] = [...hotData]
              } else {
                frmInst.data[names[1]][names[2]] = []
              }
            }
          }
        }
      }
      if (!validate) {
        resolve(JSON.stringify(frmInst.data))
        return
      }
      frmInst.$root.$validator.validateAll('custom-form').then(result => {
        if (hotData === false) {
          //hottable子表数据校验失败
          reject('hottable子表数据校验失败')
          return
        }
        if (result) {
          resolve(JSON.stringify(frmInst.data))
        } else {
          const message = handleFormValidateError(frmInst.$root.$validator.errors.items, showNotify)
          reject(message)
        }
      })
    }
  })
}

/**
 *  校验表单
 * @param {*} options
 * @returns
 */
export const validateForm = options => {
  const { refId = null, showNotify = true } = options
  return new Promise((resolve, reject) => {
    let formElementAry = document.getElementsByName('online-form')
    let frmInst = null
    if (formElementAry.length === 1) {
      frmInst = formElementAry[0].__vue__
    } else if (formElementAry.length > 1 && refId) {
      for (let i = 0; i <= formElementAry.length - 1; i++) {
        if (formElementAry[i].__vue__.$attrs.refId === refId) {
          frmInst = formElementAry[i].__vue__
        }
      }
    }
    if (!frmInst || !frmInst._isVue) {
      reject('使用了在线表单，但是表单为空或者加载失败.')
    }
    //处理handsontable子表数据
    frmInst.$root.$validator.validateAll('custom-form').then(result => {
      if (result) {
        resolve(true)
      } else {
        handleFormValidateError(frmInst.$root.$validator.errors.items, showNotify)
        reject(false)
      }
    })
  })
}

const getOnlineFormInst = (options = {}) => {
  const { refId = null, showNotify = true } = options
  let formElementAry = document.getElementsByName('online-form')
  let frmInst = null
  if (formElementAry.length === 1) {
    frmInst = formElementAry[0].__vue__
  } else if (formElementAry.length > 1 && refId) {
    for (let i = 0; i <= formElementAry.length - 1; i++) {
      if (formElementAry[i].__vue__.$attrs.refId === refId) {
        frmInst = formElementAry[i].__vue__
      }
    }
  }
  if (!frmInst || !frmInst._isVue) {
    console.error('使用了在线表单，但是表单为空或者加载失败.')
  } else {
    return frmInst
  }
}

export const updateOnlineFormData = data => {
  const inst = getOnlineFormInst()
  if (data && typeof data === 'object') {
    inst.data = Object.assign(inst.data, data)
  }
}

// 获取控件所在表单对应的实例对象
export const getOnlineFormInstance = instance => {
  if (!instance) {
    throw 'VueComponent实例为空.'
  }
  if (instance.$el.getAttribute && instance.$el.getAttribute('name') === 'online-form') {
    return instance
  } else if (instance.$root && instance.$root._uid == instance._uid) {
    throw `查找VueComponent实例树时找到根节点都未找到name为online-form的实例.`
  } else if (instance.$parent) {
    return utils.getOnlineFormInstance(instance.$parent)
  }
}

// 获取diyJs所在的上下文实例
export const getDiyJsContext = instance => {
  return getOnlineFormInstance(instance).$parent
}

/**
 *
 * @param {*} key 表单绑定的modelName： data.tableName.fieldName
 * @returns 控件实例
 */
export const getActiveFormControlInst = key => {
  return new Promise(resolve => {
    setTimeout(() => {
      const selector = `[model-name='${key}']`
      const dom = document.querySelector(selector)
      let inst = null
      if (dom && dom.__vue__) {
        inst = dom.__vue__
      }
      resolve(inst)
    }, 30)
  })
}

/**
 * 对比两个FormData是否相等, 如果不相等，高亮差异字段
 * @param {*} formData
 * @param {*} oldFormData
 * @param {boolean} highlight 是否高亮差异字段
 * @returns {{status: boolean, diff: string[]}} 是否相等
 */
export const checkFormDataDiffrence = (formData, oldFormData, highlight = true) => {
  // 对比数据
  // 获取数据不一致的key, 目前只考虑主表
  const oldData = JSON.parse(oldFormData)
  const newData = JSON.parse(formData)

  // 比较差异
  const diff = {}
  compareObjects(newData, oldData, diff, '')

  // 输出差异
  console.log('差异的属性和值：', diff)
  const keys = Object.keys(diff)
  // 高亮
  if (highlight) {
    const eleKeys = keys.map(key => 'data.' + key)
    removeHighlightEle('.op-check-diff__error-mask')
    highlightEle(eleKeys, 'op-check-diff__error-mask')
  }
  return {
    status: keys.length === 0,
    diff: keys,
  }
}

/**
 *  对比两个formData的差异
 * @param {*} newObj
 * @param {*} oldObj
 * @param {*} diff
 * @param {*} path
 */
export function compareObjects(newObj, oldObj, diff, path) {
  for (const key in newObj) {
    if (newObj.hasOwnProperty(key) && oldObj.hasOwnProperty(key)) {
      const currentPath = path ? `${path}.${key}` : key
      if (typeof newObj[key] === 'object' && typeof oldObj[key] === 'object') {
        if (Array.isArray(newObj[key]) && Array.isArray(oldObj[key])) {
          // TODO: 数组比对容易出问题，暂时不处理
          // if (JSON.stringify(newObj[key]) !== JSON.stringify(oldObj[key])) {
          //   diff[currentPath] = {
          //     oldValue: oldObj[key],
          //     newValue: newObj[key],
          //   }
          // }
        } else {
          compareObjects(newObj[key], oldObj[key], diff, currentPath)
        }
      } else if ((!emptyVal(newObj[key]) || !emptyVal(oldObj[key])) && !valEquals(newObj[key], oldObj[key])) {
        // 这里使用 != ，是因为动态表单存在将数字自动转成字符串的情况
        // TODO: 这里还要判断，如果是时间格式的数据，要转成时间戳再比较
        diff[currentPath] = {
          oldValue: oldObj[key],
          newValue: newObj[key],
        }
      }
    }
  }
}

function emptyVal(val) {
  // 判断 0、null、undefine、NaN 为动态表单空值
  return val == 0 || Number.isNaN(val) || val === undefined || val === null
}

function valEquals(val1, val2) {
  if (val1 == val2) {
    return true
  } else {
    // 如果可以转成数字，则先转成数字
    if (typeof val1 === 'string' && !isNaN(Number(val1))) {
      val1 = Number(val1)
    }
    if (typeof val2 === 'string' && !isNaN(Number(val2))) {
      val2 = Number(val2)
    }
    // 如果能转成时间戳，再比较
    if (typeof val1 === 'string' && !isNaN(Date.parse(val1))) {
      val1 = Date.parse(val1)
    }
    if (typeof val2 === 'string' && !isNaN(Date.parse(val2))) {
      val2 = Date.parse(val2)
    }
    return val1 == val2
  }
}

/**
 *  高亮元素
 * @param {*} keys 字段路径组，eg: [data.dyfo_ad_subsidy_assp_ba.org_code]
 * @param {*} className 高亮类名
 */
export function highlightEle(keys = [], className) {
  const fieldKeys = keys.filter(key => key.indexOf('.sub_') === -1)
  const subFieldKeys = keys.filter(key => key.indexOf('.sub_') !== -1)

  // 高亮字段
  const fieldEles = []
  const fieldEleList = document.querySelectorAll('[model-name]')
  for (let ele of fieldEleList) {
    if (fieldKeys.includes(ele.getAttribute('model-name'))) {
      fieldEles.push(ele)
    }
  }
  const formItemList = fieldEles.map(item => getModelFormItem(item))

  formItemList.forEach(ele => {
    const maskDiv = document.createElement('div')
    maskDiv.className = className
    ele.style.position = 'relative'
    ele.style.zIndex = '1'
    ele.insertBefore(maskDiv, ele.firstChild)
  })

  // 高亮子表
  for (let key of subFieldKeys) {
    const tableKey = key.replace('data.', '')
    const subTableId = 'xh_tablegd_' + tableKey
    const tableEle = document.getElementById(subTableId)
    const maskDiv = document.createElement('div')
    maskDiv.className = className
    maskDiv.style.left = 0
    const containerEle = tableEle.parentElement.parentElement.parentElement
    containerEle.style.position = 'relative'
    containerEle.style.zIndex = '1'
    containerEle.insertBefore(maskDiv, containerEle.firstChild)
  }
}

/**
 * 移除高亮元素
 * @param {string} querySelector 高亮元素的选择器
 */
export function removeHighlightEle(querySelector) {
  const maskDoms = document.querySelectorAll(querySelector)
  for (let dom of maskDoms) {
    dom.remove()
  }
}

/**
 *  移除所有高亮元素
 */
export function removeAllHighlightEle() {
  const classNames = ['.op-check-rule__error-mask', '.op-check-diff__error-mask', '.op-check-rule__condition']
  classNames.forEach(className => {
    removeHighlightEle(className)
  })
}

/**
 * 获取动态表单项el-form-item元素
 * @param {*} ele
 * @returns
 */
export function getModelFormItem(ele) {
  if (!ele.parentElement) {
    return null
  }
  if (ele.parentElement.classList.value.split(' ').includes('el-form-item')) {
    return ele.parentElement
  } else {
    return getModelFormItem(ele.parentElement)
  }
}
