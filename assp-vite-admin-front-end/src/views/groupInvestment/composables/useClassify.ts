import { useUserStore } from '~/src/store/modules/user'
import { useAclStore } from '~/src/store/modules/acl'
import { computed } from 'vue'
import { useDictData } from '@oppein-component-plus/hooks'

// 事业线排序
const fixedClassify = ['OP-YG0', 'OP-CG0', 'OP-DJG1', 'OP-MM0', 'OB-OBL1', 'OP-RZ0', 'OP-JSMC0']
export function useClassify() {
  const { getBelongClassify } = useUserStore()
  const { hasRole } = useAclStore()
  const { getDictData, returnDictData } = useDictData(['ROOT_market_classify'])
  getDictData()
  const { ROOT_market_classify } = returnDictData()
  async function checkDictDataGet() {
    if (belongClassifyList.value.length > 0) {
      return true
    } else {
      await getDictData()
      return true
    }
  }

  const classifyLineList = computed(() => {
    return ROOT_market_classify.value
  })
  const classifyList = computed(() => {
    const _list: any[] = classifyLineList.value.reduce((prev: any, next: any) => {
      prev.push({
        value: next.value,
        label: next.label,
      })
      return prev
    }, [])
    const peeks: any = []
    fixedClassify.forEach((item) =>
      _list.some((i: any) => {
        if (i.value == item) {
          peeks.push(i)
          return true
        }
        return false
      })
    )
    const others: any = _list.filter((item: any) => !fixedClassify.some((i: any) => i == item.value))
    return [...peeks, ...others]
  })
  const belongClassifyList = computed(() => {
    let _list: any[] = []
    if (['asspAdmin', 'AsspInvestmentAdmin'].some((item) => hasRole(item))) {
      _list = classifyList.value
    } else {
      _list = classifyList.value.filter((x) => {
        return getBelongClassify.includes(x.value)
      })
    }
    return _list
  })
  const hasInvestmentAuthority = () => {
    return hasRole('AsspInvestmentCommissioner')
  }
  const hasInvestmentAdmin = () => {
    return ['asspAdmin', 'AsspInvestmentAdmin'].some((item) => hasRole(item))
  }
  const hasGroupInvestmentAdmin = () => {
    return ['asspAdmin', 'AsspInvestmentAdmin', 'asspGroupAdmin'].some((item) => hasRole(item))
  }
  return {
    classifyList,
    belongClassifyList,
    hasInvestmentAuthority,
    hasInvestmentAdmin,
    hasGroupInvestmentAdmin,
    checkDictDataGet,
  }
}
