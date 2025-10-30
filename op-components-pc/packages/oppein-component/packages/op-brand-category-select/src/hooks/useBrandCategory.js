import { ref, computed, toRefs, watch } from 'vue-demi'
import { getBrandCategoryList } from '../../../request-server/api/uc'
import useVModel from '@/hooks/useVModel'
export function getBrandCategoryData(filtersFunc) {
  const brandCategoryData = ref([])
  const flatData = ref([])

  const getBrandCategory = async function () {
    try {
      const res = await getBrandCategoryList()
      if (res.status && res.data) {
        const resData = res.data.map((item) => {
          const children = item.children.map((child) => {
            return {
              brandCode: item.code,
              brandName: item.name,
              categoryCode: child.code,
              categoryName: child.name,
              pid: child.pid,
              id: child.id,
              brandId: item.id,
              brandCategoryCode: item.code + '-' + child.code,
              brandCategoryName: item.name + '-' + child.name
            }
          })
          return {
            code: item.code,
            id: item.id,
            name: item.name,
            pid: item.pid,
            children
          }
        })
        brandCategoryData.value = filtersFunc ? filtersFunc(resData) : resData
        flatData.value = brandCategoryData.value.reduce((prev, next) => {
          if (next.children && Array.isArray(next.children)) {
            prev.push(...next.children)
          }
          return prev
        }, [])
      }
    } catch (error) {
      console.log(error, '获取品牌品类失败')
    }
  }
  return {
    brandCategoryData,
    flatData,

    getBrandCategory
  }
}

export function useSelect(flatData, props) {
  const currentVal = ref([])
  const echoList = ref([])
  const singleValue = ref('')
  const activeName = ref('')

  const { value } = toRefs(props)
  const [internalValue, setInnerValue] = useVModel(value, [], props.onChange, 'change')

  const selection = computed(() => {
    return flatData.value.filter((item) => currentVal.value.includes(item.brandCategoryCode))
  })

  // 处理异步数据初始化
  watch(
    () => value.value,
    (nval, oval) => {
      if (oval.length === 0 && nval) {
        initData()
      }
    }
  )

  const initData = () => {
    let seletion = [...value.value]
    currentVal.value = seletion
    if (!props.multiple) {
      singleValue.value = seletion.length ? seletion[0] : ''
    }
    echoList.value = JSON.parse(JSON.stringify(selection.value))
    activeName.value = Array.from(new Set([...selection.value.map((item) => item.brandName), ...props.openPannel]))
  }

  const handleSingleSelect = (val) => {
    if (val) {
      currentVal.value = [val]
    }
  }

  const removeItem = (obj, index, immediate = true) => {
    currentVal.value.splice(index, 1)
    if (immediate) {
      echoList.value.splice(index, 1)
    }
  }

  const handleSubmit = () => {
    echoList.value = JSON.parse(JSON.stringify(selection.value))
    setInnerValue(currentVal.value, selection.value)
  }

  return {
    currentVal,
    selection,
    echoList,
    singleValue,
    activeName,

    initData,
    handleSubmit,
    handleSingleSelect,
    removeItem,
    setInnerValue
  }
}
