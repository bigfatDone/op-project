import { optionsControl } from './contract.mjs'
import { warn } from './log.mjs'

export function eq() {
  const handler = (v1, v2) => {
    return v1 === v2
  }

  return [
    'eq',
    handler,
  ]
}

export function handleJson() {
  const handler = (context) => {
    return JSON.stringify(context, null, 2)
  }
  return [
    'json',
    handler,
  ]
}

/**
 * 判断数组是否有值
 * @returns
 */
export function hasArrayValue() {
  const handler = (array) => {
    if (Array.isArray(array) && array.length > 0) {
      return true // 如果数组不为空，执行块内代码
    }
    else {
      return false // 如果数组为空，执行块外代码
    }
  }
  return [
    'hasArrayValue',
    handler,
  ]
}

/**
 * 生成表单项options
 * @returns
 */
export function createOptions() {
  function handler(item) {
    const { property, options, type } = item
    let returnVal = ''
    if (type === 'select' || options) {
      const _options = options || []
      const optionDefine = `const ${property}Options = ref<SelectOptions>(${JSON.stringify(_options)})\n`
      returnVal += optionDefine
    }

    return returnVal
  }

  return [
    'createOptions',
    handler,
  ]
}

/**
 * 生成表单配置
 * {
 *     "label": "",
 *     "property": "",
 *     "type": "",
 *     "options": [],
 *     "dict": "",
 *     "search": false
 *   }
 * @returns
 */
export function createSearchConfig() {
  const handler = (item) => {
    const { label, property, options, search } = item
    let { type } = item
    // 如果search为false或者type为upload，则不生成
    if (search === false || type === 'upload') {
      return ''
    }
    if (!type && options) {
      type = 'select'
    }
    else if (optionsControl.includes(type)) {
      type = 'select'
    }
    else if (!type) {
      type = 'input'
    }

    const labelStr = `\nlabel: "${label}",`
    const propertyStr = `\nproperty: "${property}",`
    const typeStr = `\ntype: "${type}",`
    const optionsStr = `\noptions: ${property}Options.value,`
    const searchStr = `\nsearch: ${search},`
    let returnVal = '{'
    returnVal += labelStr
    returnVal += propertyStr
    if (type) {
      returnVal += typeStr
    }
    if (type === 'select') {
      returnVal += optionsStr
    }
    if (search !== undefined) {
      returnVal += searchStr
    }
    returnVal += '\n},'
    return returnVal
  }

  return [
    'createSearchConfig',
    handler,
  ]
}

/**
 *  判断当前formConfig是否有某种类型的控件
 * @returns
 */
export function hasFieldType() {
  const handler = (formConfig, type) => {
    return formConfig.some(item => item.type === type)
  }

  return [
    'hasFieldType',
    handler,
  ]
}

export function createFormItem() {
  function handler(item, activeName = '') {
    const { label, property, type, extra, collapse } = item
    if (activeName && activeName !== 'no-collapse' && (!collapse || collapse !== activeName)) {
      return ''
    }
    else {
      let wrapStartStr = ``
      wrapStartStr = `<OpFormItemWrap label="${label}" prop="${property}" :permission="permission.${property}">\t`
      const wrapEndStr = '</OpFormItemWrap>\t'
      let controlStr = ''
      if (type === 'input') {
        controlStr = `<el-input v-model="formData.${property}" clearable placeholder="请输入${label}" />`
      }
      else if (type === 'radio') {
        controlStr = `
        <el-radio-group v-model="formData.${property}">
          <el-radio v-for="item of ${property}Options" :value="item.value" :label="item.label"></el-radio>
        </el-radio-group>
        `
      }
      else if (type === 'checkbox') {
        controlStr = `
        <el-checkbox-group v-model="formData.${property}">
          <el-checkbox v-for="item of ${property}Options" :value="item.value" :label="item.label"></el-checkbox>
        </el-checkbox-group>
        `
      }
      else if (type === 'select') {
        controlStr = `
         <el-select v-model="formData.${property}" placeholder="请选择${label}" style="width:100%;" clearable>
            <el-option v-for="item of ${property}Options" :label="item.label" :value="item.value" />
          </el-select>
        `
      }
      else if (type === 'number') {
        controlStr = `<el-input-number v-model="formData.${property}" :min="1" :max="10" />`
      }
      else if (type === 'date') {
        controlStr
        = `<el-date-picker
          v-model="formData.${property}"
          clearable style="width:94%;" type="daterange" ange-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="x"
        />`
      }
      else if (type === 'region') {
        controlStr = `<OpRegionSelect v-model="formData.${property}" />`
      }
      else if (type === 'upload') {
        if (!extra || !extra.businessType) {
          warn(property, 'upload组件的extra.businessType不能为空')
        }
        const businessType = !extra || !extra.businessType ? '' : extra.businessType
        controlStr = `<OpFileUpload v-model="formData.${property}" business-type="${businessType}"/>`
      }
      return wrapStartStr + controlStr + wrapEndStr
    }
  }

  return [
    'createFormItem',
    handler,
  ]
}

export function createDisplays() {
  const handler = (tableConfig) => {
    const list = tableConfig.map(item => item.valueProperty || item.prop)
    const displayList = list.filter(x => !!x)
    return JSON.stringify(displayList)
  }

  return [
    'createDisplays',
    handler,
  ]
}

export function createSmartQuery() {
  const handler = (apiStr, key) => {
    // 通过#分割，api地址#executor
    const apiArr = apiStr.split('#')
    const api = apiArr[0]
    const executor = apiArr[1] || ''
    const result = {
      api,
      executor,
    }
    return result[key]
  }

  return [
    'createSmartQuery',
    handler,
  ]
}
