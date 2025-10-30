export default function handleBoDataType(boDataDef) {
  let mainTable = [],
    subTable = []
  for (let table of boDataDef) {
    if (table.nodeType === 'main') {
      mainTable.push(table)
    } else {
      subTable.push(table)
    }
  }

  let tpyeStr = `interface BoData {
    ${mainTable.map((table) => getTableType(table, subTable)).join('\n')}
  };`
  return tpyeStr
}

function getTableType(tableObj, subTableList) {
  const tablePath = tableObj.path
  let mainRelateSub = []
  subTableList.forEach((subTable) => {
    if (subTable.path.indexOf(tablePath) > -1) {
      mainRelateSub.push(subTable)
    }
  })
  const fieldsType = getFieldsType(tableObj.children)
  const getSubTableType = `
    ${mainRelateSub
      .map((subTable) => {
        const subPath = subTable.path.split('.')[1]
        return `${subPath}:{${getFieldsType(subTable.children)}}[]`
      })
      .join('\n')}
  `
  return `
    ${tablePath}: {
      ${fieldsType}
      ${getSubTableType}
    }
  `
}

function getFieldsType(fileds) {
  const _str = fileds.map((item) => `${item.name}:${judgeDataType(item.columnType)}`).join('\n')
  return _str
}

function judgeDataType(type) {
  if (type === 'number') {
    return 'number'
  } else {
    return 'string'
  }
}
