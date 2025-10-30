import { ref, toRefs, computed } from 'vue-demi'
import useVModel from '@/hooks/useVModel'
import { revertTree2List } from '@/helper/utils'
export function getOptionsData(api, params) {
  const options = ref([])
  const flatData = ref([])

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

  const getData = async () => {
    const res = await api({ ...params })
    if (res.status) {
      options.value = setCascaderData(res.data)
    }

    return options.value
  }

  return {
    options,
    flatData,

    getData
  }
}

export function useSelect(props, mapConfig = { id: 'id' }) {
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
    const arr = revertTree2List(options, value.value[0], mapConfig)
    selected.value = arr
  }

  /**
   *
   * @param {*} val 选中值
   * @param {*} item 选中项
   */
  const handleSelect = (val, item) => {
    if (checkIsMultipleVal(val)) {
      const _vals = val.map((item) => item[item.length - 1])
      setInnerValue(_vals, val, item)
    } else {
      const _vals = [val[val.length - 1]]
      setInnerValue(_vals, val, item)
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
