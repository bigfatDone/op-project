export default async function (groupCode) {
  if (!groupCode) {
    return []
  }
  const { status, data } = await this.$http('business/selectLabelGroupList', {
    groupCode
  })
  if (status) {
    return data[0].labelList.reduce((acc, item) => {
      // const key = `${item.typeCode}-${item.typeName}`
      if (!Array.isArray(acc)) {
        acc = []
      }
      if (!acc.some((x) => x.typeCode === item.typeCode)) {
        acc.push({
          typeCode: item.typeCode,
          typeName: item.typeName,
          id: item.id,
          children: []
        })
      }
      acc.forEach((x) => {
        if (x.typeCode === item.typeCode) {
          x.children.push(item)
        }
      })
      return acc
    }, {})
  }
  return []
}
