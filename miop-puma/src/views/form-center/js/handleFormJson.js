import controlsConfig from '@/components/formCenter/controlsConfig'
export const ruleTypeConfig = [
  {
    key: 'condition_fields',
    name: '条件规则',
  },
  {
    key: 'callback_fields',
    name: '回显规则',
  },
  {
    key: 'compare_fields',
    name: '比较规则',
  },
]
export const getRuleConfig = () => {
  let _obj = {}
  ruleTypeConfig.forEach((item) => {
    _obj[item.key] = []
  })
  return _obj
}
export function pushGridTypeKey(list) {
  const _keyList = []
  list.forEach((item) => {
    if (controlsConfig.isLayoutComponents(item.ctrlType)) {
      // TODO: 兼容子表
      if (item.columns) {
        item.columns.forEach((i) => {
          _keyList.push(...i.list)
        })
      } else if (item.list) {
        item.list.forEach((i) => {
          _keyList.push(i)
        })
      }
    } else {
      _keyList.push(item)
    }
  })
  return _keyList
}

export const getRuleDefinitionList = (list, definitions, defList) => {
  if (Array.isArray(list)) {
    list.forEach((item) => {
      if (controlsConfig.isLayoutComponents(item.ctrlType)) {
        if (item.ctrlType === 'accordion') {
          item.columns.forEach((col) => {
            const def = {
              label: col.span,
              list: [],
            }
            defList.push(def)
            getRuleDefinitionList(col.list, def.list, defList)
          })
        } else if (item.ctrlType === 'grid' || item.ctrlType === 'flex') {
          definitions.push(...pushGridTypeKey([item]))
        } else if (item.ctrlType === 'subDiv' || item.ctrlType === 'subtable') {
          const def = {
            label: item.desc,
            list: [],
          }
          defList.push(def)
          getRuleDefinitionList(item.list, def.list, defList)
        }
      } else {
        definitions.push(item)
      }
    })
  } else {
    defList[0].list.push(list)
  }
}
