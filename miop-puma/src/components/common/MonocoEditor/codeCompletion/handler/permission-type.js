function getPermissionType(tableObj) {
  const tablePath = tableObj.name
  const fieldsType = getFieldsPermissionType(tableObj.children)
  return `
  ${tablePath}:{
    ${fieldsType}
  }
`
}

function getFieldsPermissionType(fileds) {
  return fileds.map((item) => `${item.name}:'w'|'r'|'b'|'n'`).join('\n')
}

export function handlePermissionType(boDataDef) {
  const tableList = boDataDef
  let typeStr = `interface FiledsPermission {
    ${tableList.map((table) => getPermissionType(table)).join('\n')}
  };`
  console.log(typeStr)
  return typeStr
}

export function handleTableControlPermissionType(boDataDef) {
  const tableList = boDataDef
  let typeStr = `interface TablePermission {
    ${tableList.map((table) => {
      return `${table.name}:{
        add?: boolean,
        del?: boolean,
        hidden?: boolean,
        required?: boolean,
      }`
    })}
}`
  return typeStr
}
