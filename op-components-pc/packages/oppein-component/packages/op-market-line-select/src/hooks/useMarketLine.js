import { ref, toRefs, computed } from 'vue-demi'
import useVModel from '@/hooks/useVModel'
import { getMarketLineList, getMarketLineTree } from '~pkg/request-server/api/uc'
export function getMarketLine() {
  const options = ref([])
  const flatData = ref([])
  const treeData = ref([])

  function setCascaderData(tree) {
    tree.forEach((i) => {
      if (Array.isArray(i.children) && i.children.length > 0) {
        setCascaderData(i.children)
      } else {
        flatData.value.push({
          label: i.name,
          value: i.id
        })
        delete i.children
      }
    })
    return tree
  }

  const getData = async (classify) => {
    if (!classify) {
      options.value = []
      return []
    }
    const res = await getMarketLineList({
      orgBelongMarketClassify: classify
    })
    if (res.status && res.data) {
      options.value = setCascaderData(res.data)
    }
    return options.value
  }

  const getTreeData = async (classifys = []) => {
    const res = await getMarketLineTree()
    const _classifys = classifys.map((item) => item.toLocaleUpperCase())
    if (res.status && res.data) {
      treeData.value = res.data.filter((item) => _classifys.includes(item.belongMarketClassify))
    }
    return treeData.value
  }

  return {
    options,
    flatData,
    treeData,

    getData,
    getTreeData
  }
}

export function useSelect(props) {
  const { value } = toRefs(props)
  const [internalValue, setInnerValue] = useVModel(value, '', props.onChange, 'change')
  const selected = ref([])
  const lastValue = ref('')

  function checkIsMultipleVal(val) {
    return val && val.some((x) => Array.isArray(x))
  }

  const initData = (options) => {
    if (!value.value || value.value.length === 0) {
      return
    }
    // TODO: 这里要做值的初始化
  }

  const handleSelect = (val) => {
    if (checkIsMultipleVal(val)) {
      const _vals = val.map((item) => item[item.length - 1])
      setInnerValue(_vals, val)
    } else {
      const _vals = [val[val.length - 1]]
      setInnerValue(_vals, val)
      lastValue.value = val[val.length - 1]
    }
  }

  return {
    selected,
    lastValue,

    initData,
    handleSelect
  }
}
