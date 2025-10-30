// 工具函数库

/**
 * 扁平数组转化为树形结构
 * @param {Array} data 依据的key属性
 * @param {String} id children数据的id的key ，例如：'id'
 * @param {String} pid children数据的父id的key，例如'parentId'
 */
export const toTree = (data: Array<any>, id: string, pid: string) => {
  const treeList = data.slice(0)
  const formartFun = (ys: { [x: string]: any; children: any[] }, json: any[]) => {
    let len = json.length
    while (len > 0) {
      len--
      const oo = json[len]
      if (ys[id] === oo[pid]) {
        ys.children = ys.children || []
        ys.children.push(oo)
        ys.children.sort((a: { sort: number }, b: { sort: number }) => a.sort - b.sort)
        json.splice(len, 1)
      }
    }
  }
  for (const item of data) {
    formartFun(item, treeList)
  }
  treeList[0].children.sort((a: { sort: number }, b: { sort: number }) => a.sort - b.sort)
  return treeList //返回整一棵树，包括根节点
}

/**
 * 树形结构转化为扁平数组
 * @param {Array} tree 属性结构数据
 */
export const flattenTree = (tree: any[]) => {
  const flatArray: any[] = []

  const flatten = (node: { children: any[] }) => {
    flatArray.push(node)
    if (node.children && node.children.length > 0) {
      node.children.forEach((child: any) => flatten(child))
    }
  }

  tree.forEach((node: any) => flatten(node))

  return flatArray
}
/**
 * 过滤树形结构只保留isShow为1的节点
 * @param {Array} tree 属性结构数据
 */
export const filterTree = (tree: any[]) => {
  return tree.filter(node => {
    if (node.isShow === 1) {
      if (node.children && node.children.length > 0) {
        node.children = filterTree(node.children)
      }
      return true
    }
    return false
  })
}
