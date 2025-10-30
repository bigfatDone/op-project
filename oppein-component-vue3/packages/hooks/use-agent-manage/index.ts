import type { MaybeRef } from 'vue'
import { computed, ref, unref } from 'vue'
import type { DictData, MarketChannelData, MarketLineData } from '@oppein-component-plus/services'
import { request } from '@oppein-component-plus/services'
import { useDictData } from '../use-dict'

// TODO: 要增加默认排序，第一第二第三事业部排在最前面
/**
 *  获取事业线逻辑
 * @param filter
 * @param sort
 * @returns
 */
export function useClassify(filter?: MaybeRef<string[]>, sort?: MaybeRef<string[]>) {
  const { getDictData, returnDictData } = useDictData(['ROOT_market_classify'])

  getDictData()

  const { ROOT_market_classify } = returnDictData()

  const classifyList = computed(() => {
    let options = []
    if (!filter) {
      options = ROOT_market_classify.value
    }
    else {
      const codes = unref(filter)
      console.log('codes', codes)
      options = ROOT_market_classify.value.filter((item: any) => codes.includes(item.value))
    }
    options = options.sort((a: DictData, b: DictData) => {
      if (!sort)
        return 0
      const sortArr = unref(sort)
      return sortArr.indexOf(a.code) - sortArr.indexOf(b.code)
    })

    return options
  })

  return {
    classifyList,
  }
}

/**
 *  获取商场线别逻辑
 * @param classifys
 * @returns
 */
export function useMarketLine(classifys?: MaybeRef<string[] | string>) {
  // 获取线别数据
  const marketLineTreeData = ref<MarketLineData[]>([])
  // 递归处理所有children节点的disabled
  function setDisabledData(data: MarketLineData[]) {
    data.forEach((item) => {
      if (item.children) {
        setDisabledData(item.children)
      }
      item.disabled = item.type !== 'CLASSIFY'
    })
    return data
  }

  async function getTreeData() {
    const { status, data } = await request<MarketLineData[], any>('SELECT_LINE_TREE_LIST', {})
    if (status) {
      marketLineTreeData.value = data
    }

    return marketLineTreeData.value
  }

  const marketLineTreeDataWithClassify = computed(() => {
    let _classifys = unref(classifys)
    if (typeof _classifys === 'string') {
      _classifys = [_classifys]
    }
    if (_classifys && _classifys.length) {
      return marketLineTreeData.value.filter(item => _classifys.includes(item.belongMarketClassify))
    }
    return marketLineTreeData.value
  })

  const onlyLineData = computed(() => {
    return setDisabledData(JSON.parse(JSON.stringify(marketLineTreeDataWithClassify.value)))
  })

  return {
    marketLineTreeData,
    marketLineTreeDataWithClassify,
    onlyLineData,
    getTreeData,
  }
}

type FlatChannelData = Omit<MarketChannelData, 'children'>
export function useMarketChannel() {
  const channelData = ref<MarketChannelData[]>([])
  const flatData = ref<FlatChannelData[]>([])

  function setCascaderData(tree: MarketChannelData[], code: string = '', label: string = '') {
    tree.forEach((i) => {
      const _code = code + i.dictValue
      const _label = `${label}-${i.dictLabel}`
      i.value = _code
      i.label = _label.substring(1)
      if (i.children && Array.isArray(i.children) && i.children.length > 0) {
        setCascaderData(i.children, _code, _label)
      }
      else {
        flatData.value.push({
          label: _label.substring(1),
          value: _code,
          ...i,
        })
      }
    })
    return tree
  }

  const getChannel = async () => {
    const { status, data } = await request<MarketChannelData[], any>('GET_DICT_CHANNEL_HIERARCHY_CONFIGURE_TREE_LIST')
    if (status) {
      channelData.value = setCascaderData(data)
    }
  }

  return {
    channelData,
    flatData,

    getChannel,
  }
}
