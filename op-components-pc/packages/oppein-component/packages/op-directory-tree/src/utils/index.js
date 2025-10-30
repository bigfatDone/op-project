const getTreeMap = (treeArray, parentId) => {
  return treeArray.reduce((prev, { label, value, children }) => {
    return {
      ...prev,
      [value]: { label, value, parentId },
      ...(children && children.length > 0 ? getTreeMap(children, value) : {})
    }
  }, {})
}

export const findNodeParentList = (treeArray, id) => {
  const treeMap = getTreeMap(treeArray)

  const result = [id]

  let node = treeMap[id]

  while (treeMap[node.parentId]) {
    const parentNode = treeMap[node.parentId]
    result.unshift(parentNode.value)
    node = parentNode
  }

  return result
}
