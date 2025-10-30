export function changeControlType(type) {
  if (type && ['select', 'checkbox', 'time', 'date', 'number', 'range', 'daterange', 'datetime'].includes(type)) {
    return type
  } else {
    return 'input'
  }
}

export function generateTableFieldName(data, onlyField = true) {
  return onlyField ? `${data.field_name}` : `${data.table_name}#${data.field_name}`
}
