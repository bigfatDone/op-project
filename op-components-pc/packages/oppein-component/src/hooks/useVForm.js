import { hasOwnPropertyCall, getValueByPath, setValueByPath } from '@/helper/utils'
import { ref, onMounted } from 'vue-demi'
import { proxyGetCurrentInstance } from '@/helper/getCurrentInstance'

function initFieldsToArray(config) {
  let fields = Object.keys(config)
  let fieldsArr = {}
  fields.map((field) => {
    fieldsArr[`${field}Arr`] = []
  })
  return {
    fieldsArr,
    fields
  }
}
function arrayStringSplitToObject(valAry, fieldsArr, fields) {
  let ary = []
  valAry.forEach((m, index) => {
    let item = { name: m }
    fields.map((field) => {
      if (fieldsArr[`${field}Arr`].length > index) {
        item[field] = fieldsArr[`${field}Arr`][index]
      }
    })

    ary.push(item)
  })
  return ary
}

export function useVForm(config) {
  const { vnode } = proxyGetCurrentInstance()
  const vFormInst = ref(null)

  const getArrayValFromVForm = (value) => {
    let _tempAry = []
    const { fieldsArr, fields } = initFieldsToArray(config.value)
    if (config.value && fields.length > 0) {
      // 配置了id的绑定关系，则回填到指定属性上
      fields.map((field) => {
        if (hasOwnPropertyCall(config.value, field)) {
          let fieldVal = getValueByPath(vFormInst.value, config.value[field])
          if (fieldVal) {
            fieldsArr[`${field}Arr`] = fieldVal.split(',').trim()
          }
        }
      })
    }
    if (value) {
      const _valAry = value.split(',').trim()
      _tempAry = arrayStringSplitToObject(_valAry, fieldsArr, fields)
    }
    return _tempAry
  }

  const setValToVForm = (list) => {
    const { fieldsArr, fields } = initFieldsToArray(config.value)
    if (list && Array.isArray(list)) {
      list.forEach((m) => {
        fields.forEach((field) => {
          if (hasOwnPropertyCall(m, field)) {
            fieldsArr[`${field}Arr`].push(m[field])
          }
        })
      })
      if (config.value) {
        fields.forEach((field) => {
          if (hasOwnPropertyCall(config.value, field)) {
            setValueByPath(vFormInst.value, config.value[field], fieldsArr[`${field}Arr`].join(','))
          }
        })
      }
    }
  }

  function getWatchMapInstance(instance) {
    if (!instance) {
      return null
    }
    if (hasOwnPropertyCall(instance, 'watchMap')) {
      return instance
    } else {
      return getWatchMapInstance(instance.$parent)
    }
  }

  onMounted(() => {
    vFormInst.value = getWatchMapInstance(vnode.context)
  })

  return {
    vFormInst,

    getArrayValFromVForm,
    setValToVForm
  }
}
