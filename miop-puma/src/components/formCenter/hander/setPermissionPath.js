/**
 * 给表单配置json添加permissionPath
 * @param {*} content 表单配置json
 * @returns
 */
export function setPermissionPath(content) {
  for (let item of content.list) {
    // 非布局字段增加permissionPath
    if (!item.isLayout) {
      item.permissionPath = `${item.tableName}.${item.name}`
    } else {
      // 如果是字表布局，进行递归处理
      if (item.ctrlType === 'subtable' || item.ctrlType === 'subDiv' || item.ctrlType === 'flex') {
        setPermissionPath(item)
      } else if (
        item.ctrlType === 'accordion' ||
        item.ctrlType === 'grid' ||
        item.ctrlType === 'tab' ||
        item.ctrlType === 'page'
      ) {
        item.columns.forEach((col) => {
          setPermissionPath(col)
        })
      }
    }
  }
  return JSON.stringify(content)
}
