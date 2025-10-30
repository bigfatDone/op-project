import type { SelectOptions } from '@oppein/vue-component-plus'
import { ref } from 'vue'
import type { FlowRelation } from '~/src/api/marketSubsidy'
import { getReportFlowRelation } from '~/src/api/marketSubsidy'

export function useReportFlowRelation() {
  const selection = ref({
    classify_code: '',
    type: '',
    process_key: '',
  })

  const relationList = ref<FlowRelation[]>([])

  // 事业线列表
  const classifyCodeOptions = computed(() => {
    return relationList.value.reduce((prev, next) => {
      if (prev.findIndex((item) => item.value === next.businessOnlineId) === -1) {
        prev.push({
          label: next.businessOnline,
          value: next.businessOnlineId,
        })
      }
      return prev
    }, [] as SelectOptions<string>)
  })

  // 根据所选的事业线获取填报类型
  const typeOptions = computed(() => {
    return relationList.value
      .filter((item) => item.businessOnlineId === selection.value.classify_code)
      .reduce((prev, next) => {
        if (prev.findIndex((item) => item.value === String(next.businessType)) === -1) {
          prev.push({
            label: next.businessTypeName,
            value: String(next.businessType),
          })
        }
        return prev
      }, [] as SelectOptions<string>)
  })

  const allTypeOptions = computed(() => {
    return relationList.value.reduce((prev, next) => {
      if (prev.findIndex((item) => item.value === String(next.businessType)) === -1) {
        prev.push({
          label: next.businessTypeName,
          value: String(next.businessType),
        })
      }
      return prev
    }, [] as SelectOptions<string>)
  })

  // 根据所选的事业线和填报类型获取流程
  const processKeyOptions = computed(() => {
    return relationList.value
      .filter((item) => item.businessOnlineId === selection.value.classify_code && String(item.businessType) === selection.value.type)
      .map((item) => {
        return {
          label: item.flowDefName,
          value: item.flowDefKey,
        }
      })
  })

  getReportFlowRelation().then((res) => {
    if (res.state) {
      // 处理事业线列表
      relationList.value = res.value
    }
  })

  function onClassifyCodeChange() {
    selection.value.type = ''
    selection.value.process_key = ''
  }

  function onTypeChange() {
    selection.value.process_key = ''
  }

  return {
    selection,

    classifyCodeOptions,
    typeOptions,
    processKeyOptions,
    allTypeOptions,

    onClassifyCodeChange,
    onTypeChange,
  }
}
