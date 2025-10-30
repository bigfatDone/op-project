/**
 *
 * @param {*} item
 * @param {*} isBigHome  大家居
 * @param {*} isRelated 关联数据或者多渠道
 * @returns
 */
export const _getBgName = (item, isBigHome, isRelated) => {
  if (isBigHome) {
    return item.IsNewProduct ? '新品' : item.ProductStatus === '拟淘汰' ? '在售' : item.ProductStatus
  } else if (isRelated) {
    let name = item.IsBigHome ? item.ProductStatus : item?.ProductChannelStatuses[0]?.ProductStatus
    name = name === '拟淘汰' ? '在售' : name
    const isNewProduct = item.IsBigHome ? item.IsNewProduct : item?.ProductChannelStatuses[0]?.IsNewProduct
    return isNewProduct ? '新品' : name
  } else {
    return item?.ProductChannelStatuses[0]?.IsNewProduct
      ? '新品'
      : item?.ProductChannelStatuses[0]?.ProductStatus === '拟淘汰'
      ? '在售'
      : item?.ProductChannelStatuses[0]?.ProductStatus
  }
}

/**
 *
 * @param {*} item
 * @param {*} isBigHome  大家居
 * @param {*} isRelated 关联数据或者多渠道
 * @returns
 */

export const _getBgColor = (item, isBigHome, isRelated) => {
  const colorMap = {
    在售: '#30BAEF',
    拟淘汰: '#30BAEF',
    淘汰: '#EA4D4D'
  }
  if (isBigHome) {
    if (item.IsNewProduct) {
      return '#4AD7A6'
    } else {
      const name = item.ProductStatus
      return colorMap[name]
    }
  } else if (isRelated) {
    if (item.IsBigHome) {
      if (item.IsNewProduct) {
        return '#4AD7A6'
      } else {
        const name = item.ProductStatus
        return colorMap[name]
      }
    } else if (item?.ProductChannelStatuses[0]?.IsNewProduct) {
      return '#4AD7A6'
    } else {
      const name = item?.ProductChannelStatuses[0]?.ProductStatus
      return colorMap[name]
    }
  } else if (item?.ProductChannelStatuses[0]?.IsNewProduct) {
    return '#4AD7A6'
  } else {
    const name = item?.ProductChannelStatuses[0]?.ProductStatus
    return colorMap[name]
  }
}

/**
 * 排序
 * @param {*} arr
 * @param {*} key
 * @param {*} order
 * @returns
 */
export const arrSortByKey = (arr, key, order) => {
  return arr.sort((a, b) => {
    const val1 = a[key]
    const val2 = b[key]
    if (order) {
      return val1 - val2
    } else {
      return val2 - val1
    }
  })
}
