import { ref, computed, watch, nextTick } from '@vue/composition-api'
import uc from '@/api/uc'
export function useShopList(listFunc) {
  const loading = ref(false)
  const searchValue = ref('')
  const flowClassifyCode = ref('')
  const pageNo = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  const shopList = ref([])
  const finished = ref(false)

  function getWebFormSessionData() {
    let user = {}
    let orgId = ''
    // 先获取个人用户是否有
    if (sessionStorage.getItem('currentUser')) {
      user = JSON.parse(sessionStorage.getItem('currentUser'))
      orgId = user.attributes && user.attributes.orgId
    }

    if (sessionStorage.getItem('webformSession')) {
      const webformSession = JSON.parse(sessionStorage.getItem('webformSession'))
      flowClassifyCode.value = webformSession.flowClassifyCode
      if (webformSession.orgId) {
        orgId = webformSession.orgId
      }
    }
    return {
      user,
      orgId,
    }
  }

  async function getShopListByPagation() {
    const { orgId } = getWebFormSessionData()

    const params = {
      searchStr: searchValue.value,
      shopIsPhysicalShop: 1,
      shopBelongMarketClassify: flowClassifyCode.value,
      pageNo: pageNo.value,
      pageSize: pageSize.value,
      orgId: orgId,
      shopClosed: 0,
    }
    let res
    if (listFunc) {
      res = await listFunc(params)
    } else {
      res = await uc.getShopPageListByConToPost(params)
    }
    loading.value = false
    if (res.status) {
      shopList.value = res.data.records.map(item => {
        item.id = item.shopId
        item.realShopAddress = item.shopRegionPNames + item.shopAddress
        return item
      })
      total.value = res.data.total
    }
  }

  async function getShopListByPull() {
    const { orgId } = getWebFormSessionData()

    const params = {
      searchStr: searchValue.value,
      shopIsPhysicalShop: 1,
      shopBelongMarketClassify: flowClassifyCode.value,
      pageNo: pageNo.value,
      pageSize: pageSize.value,
      orgId: orgId,
      shopClosed: 0,
    }
    let res
    if (listFunc) {
      res = await listFunc(params)
    } else {
      res = await uc.getShopPageListByConToPost(params)
    }
    loading.value = false
    if (res.status) {
      const resData = res.data.records.map(item => {
        item.id = item.shopId
        item.realShopAddress = item.shopRegionPNames + item.shopAddress
        return item
      })
      if (pageNo.value == 1) {
        shopList.value = resData
      } else {
        shopList.value = shopList.value.concat(resData)
      }
      if (res.data.current == res.data.pages || res.data.records.length == 0) {
        finished.value = true
      } else {
        finished.value = false
        pageNo.value += 1
      }
    }
  }
  return {
    searchValue,
    pageNo,
    pageSize,
    total,

    loading,
    flowClassifyCode,
    shopList,
    finished,

    getShopListByPull,
    getShopListByPagation,
  }
}

export function useShopSelect() {
  const selected = ref([])
  const singleVal = ref()
  const mutipleVal = ref([])

  function selectSingle(item, disabled) {
    if (disabled) return
    selected.value = [item]
    singleVal.value = item.shopNo
  }

  function selectMultiple(item) {
    const mutipleValNos = selected.value.map(item => item.shopNo)
    const index = mutipleValNos.indexOf(item.shopNo)
    if (index > -1) {
      selected.value.splice(index, 1)
    } else {
      selected.value.push(item)
    }
    mutipleVal.value = selected.value.map(item => item.shopNo)
  }

  return {
    singleVal,
    mutipleVal,
    selected,

    selectSingle,
    selectMultiple,
  }
}

export function useTableSelect(list, single) {
  const selected = ref([])
  const singleVal = ref()
  const selectorTable = ref(null)
  // 同步已选数据在Table中的选中状态
  function syncCheckedStatus() {
    singleVal.value = null
    if (single) {
      selected.value.length === 1 && (singleVal.value = selected.value[0].shopNo)
    } else {
      if (!selectorTable.value || !selectorTable.value.selection) {
        throw '未获取到数据列表，无法选择数据。'
      }
      selectorTable.value.clearSelection()
      selected.value.length > 0 &&
        nextTick(() => {
          list.value.some(n => {
            if (selected.value.some(m => m.shopNo === n.shopNo)) {
              selectorTable.value.toggleRowSelection(n, true)
            }
          })
        })
    }
  }

  function handleAllTableSelect(val) {
    const currentTableData = list.value
    // selects是所有分页的选择数据，currentTableData是当前分页的数据，
    if (val.length === currentTableData.length) {
      // 当val的长度等于当前分页的数据长度时，说明当前分页的数据全部选中
      // 此时需要将所有分页的数据都选中
      selected.value = [...selected.value, ...currentTableData]
      // 去重
      selected.value = selected.value.filter((item, index, self) => {
        return self.findIndex(n => n.shopNo === item.shopNo) === index
      })
    } else {
      // 当val的长度不等于当前分页的数据长度时，说明当前分页的数据没有全部选中
      // 此时需要将所有分页的数据都取消选中
      selected.value = selected.value.filter(item => {
        return currentTableData.findIndex(n => n.shopNo === item.shopNo) === -1
      })
    }
  }

  function handleRowClick(row) {
    debugger
    if (row.disabled) return
    if (single) {
      selected.value = [row]
      singleVal.value = row.shopNo
    } else {
      if (!selectorTable.value || !selectorTable.value.selection) {
        throw '未获取到数据列表，无法选择数据。'
      }
      let _tag = true
      selectorTable.value.selection.forEach(m => {
        if (m === row) {
          // 已选中该行时，取消选中状态
          selectorTable.value.toggleRowSelection(row, false)
          _tag = false
        }
      })
      // 非取消选中情况下，将当前行设置为选中状态
      _tag && selectorTable.value.toggleRowSelection(row)
      handleSelect(row)
    }
  }

  function handleSelect(item) {
    if (item.disabled) return
    const mutipleValNos = selected.value.map(item => item.shopNo)
    const index = mutipleValNos.indexOf(item.shopNo)
    if (index > -1) {
      selected.value.splice(index, 1)
    } else {
      selected.value.push(item)
    }
  }

  function removeItem(item) {
    const index = selected.value.findIndex(i => i.shopNo === item.shopNo)
    if (index > -1) {
      selected.value.splice(index, 1)
    }
    syncCheckedStatus()
  }

  function clearAllSelected() {
    selected.value = []
    syncCheckedStatus()
  }

  // watch
  watch(
    () => list.value,
    newVal => {
      if (newVal && newVal.length > 0) {
        syncCheckedStatus()
      }
    }
  )
  return {
    singleVal,
    selected,
    selectorTable,
    handleAllTableSelect,
    handleRowClick,
    handleSelect,
    clearAllSelected,
    removeItem,
  }
}
