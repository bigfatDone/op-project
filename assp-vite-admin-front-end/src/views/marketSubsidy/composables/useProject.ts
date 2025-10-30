import type { SelectOptions } from '@oppein/vue-component-plus'
import groupBy from 'lodash/groupBy'
import { computed, ref } from 'vue'
import { useUserStore } from '~/src/store/modules/user'
import type { FlowRelativeSelection } from './types'
import type { FlowRelation, PermissionLineCo } from '/@/api/marketSubsidy'
import * as subsidyMarket from '/@/api/marketSubsidy'

/**
 * 制度和流程选择逻辑，包括制度选择、年份选择、项目类型选择、流程选择
 * @returns
 */
export function useSystemSelect() {
  const { getBelongClassify: allBelongClassify, isYXZNBM } = useUserStore()

  const subsidyFlowRelation = ref<FlowRelation[]>([])
  const classifyLineList = ref<PermissionLineCo[]>([])
  const flowReady = ref(false)
  const classifyReady = ref(false)
  subsidyMarket.shopFlowSelectList().then((res) => {
    subsidyFlowRelation.value = res.rows
    flowReady.value = true
  })
  subsidyMarket.getPermissionLineCo().then((res) => {
    if (res.status) {
      const _list = [...res.data]
      _list.push({
        belongMarketClassify: 'OP-JTGG',
        name: '集团公共事业部',
      })

      classifyLineList.value = _list
      classifyReady.value = true
    }
  })

  const isReady = computed(() => flowReady.value && classifyReady.value)

  // TODO: 这里少了一个业务逻辑，就是如果选择补贴类型，要先去找关系维护是否已经配置了对应的年份，如果有就按照关系维护的年份过滤，没有就返回所有年份
  // 不然到了2024年，就没有了2022年这个选项了
  const yearList = [
    {
      year: `${new Date().getFullYear() - 2}`,
    },
    {
      year: `${new Date().getFullYear() - 1}`,
    },
    {
      year: `${new Date().getFullYear()}`,
    },
    {
      year: `${new Date().getFullYear() + 1}`,
    },
  ]
  const selection = ref<FlowRelativeSelection>({
    businessOnlineId: '',
    businessType: undefined,
    year: '',
    projectType: [],
    bpmConfId: '',
  })

  // 聚合营销补贴关系数据
  const flowListByBusinessId = computed(() => {
    const _list = groupBy(subsidyFlowRelation.value, 'businessOnlineId')
    return _list[selection.value.businessOnlineId] || []
  })

  // 根据关系维护和跟人所属事业线过滤可以选择的事业线
  const classifyList = computed(() => {
    const _list = classifyLineList.value.reduce((prev, next) => {
      // next.belongMarketClassify 的值在subsidyFlowRelation中有对应的businessOnlineId
      if (subsidyFlowRelation.value.find((x) => x.businessOnlineId == next.belongMarketClassify)) {
        prev.push({
          value: next.belongMarketClassify,
          label: next.belongDepartmentName || next.name,
        })
      }
      return prev
    }, [] as SelectOptions<string>)
    // 营销职能部门所有事业线都能选择
    if (allBelongClassify.length > 0 && !isYXZNBM) {
      return _list.filter((item) => allBelongClassify.includes(item.value as string))
    } else {
      return _list
    }
  })

  /**
   * 可选补贴类型
   */
  const subsidyTypes = computed(() => {
    const _list: SelectOptions<number> = flowListByBusinessId.value.reduce((prev, next) => {
      if (prev.every((x) => x.value !== next.businessType)) {
        prev.push({
          label: next.businessType == 11 ? '通用补贴(集团)' : next.businessTypeName,
          value: next.businessType,
        })
      }
      return prev
    }, [] as SelectOptions<number>)
    return _list
  })

  /**
   * 全部补贴类型
   */
  const allSubsidyTypes = computed(() => {
    const _list = subsidyFlowRelation.value.reduce((prev, next) => {
      if (prev.every((x) => x.value !== next.businessType)) {
        prev.push({
          label: next.businessType == 11 ? '通用补贴(集团)' : next.businessTypeName,
          value: next.businessType,
        })
      }
      return prev
    }, [] as SelectOptions<number>)
    return _list
  })

  /**
   * 根据所属事业线、补贴类型和年份确定唯一的流程
   */
  const selectedFlow = computed(() => {
    const item = subsidyFlowRelation.value.find(
      (item) =>
        item.year === selection.value.year &&
        item.businessOnlineId === selection.value.businessOnlineId &&
        String(item.businessType) === String(selection.value.businessType)
    )
    return item || null
  })

  const canCreateActive = computed(() => {
    return classifyList.value.length > 0
  })

  return {
    isReady,
    selection,
    selectedFlow,
    canCreateActive,
    subsidyFlowRelation,
    classifyLineList,

    subsidyTypes,
    allSubsidyTypes,
    classifyList,
    yearList,
  }
}
