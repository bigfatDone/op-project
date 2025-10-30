import { ref, toRefs } from 'vue-demi'
import useVModel from '@/hooks/useVModel'
import { getChannelList } from '~pkg/request-server/api/uc'
export function getChannelData() {
  const channelData = ref([])
  const flatData = ref([])

  function setCascaderData(tree, code = '', label = '') {
    tree.forEach((i) => {
      const _code = code + i.dictValue
      const _label = label + '-' + i.dictLabel
      if (Array.isArray(i.children) && i.children.length > 0) {
        setCascaderData(i.children, _code, _label)
      } else {
        delete i.children
        flatData.value.push({
          label: _label.substring(1),
          value: _code,
          ...i
        })
      }
    })
    return tree
  }

  const getChannel = async () => {
    const res = await getChannelList()
    if (res.status && res.data) {
      channelData.value = setCascaderData(res.data)
    }
  }

  return {
    channelData,
    flatData,

    getChannel
  }
}

export function useSelect(props) {
  const { value } = toRefs(props)
  const [internalValue, setInnerValue] = useVModel(value, '', props.onChange, 'change')
  const selected = ref([])
  const lastValue = ref('')

  const initData = () => {
    if (!value.value || value.value.length === 0) {
      return
    }
    if (props.multiple) {
      selected.value = value.value.map((item) => item.split(''))
    } else {
      selected.value = value.value[0].split('')
      lastValue.value = selected.value[2]
    }
  }

  const handleSelect = (val, options) => {
    if (props.multiple) {
      const _vals = val.map((item) => item.join(''))
      setInnerValue(_vals, val)
    } else {
      const _val = [val.join('')]
      setInnerValue(_val, val)
      lastValue.value = val[2]
    }
  }

  return {
    selected,
    lastValue,

    initData,
    handleSelect
  }
}
