import { computed, ref, toRefs, watch, nextTick } from 'vue-demi'
import { parseStrToObj } from '../core/index'
import { OPTIONS, GT, GE, LT, LE, shouldHasMax, shouldHasMin } from '../core/constract'
import useVModel from '@/hooks/useVModel'
export function useIntervalsVal(props) {
  const options = ref([])
  const minDiasbled = ref(false)
  const maxDiasbled = ref(false)
  options.value = props.optionFilter ? props.optionFilter(JSON.parse(JSON.stringify(OPTIONS))) : OPTIONS

  const { value } = toRefs(props)
  const intervalsVal = ref({
    type: '',
    value: ['', '']
  })
  const [internalValue, setInnerValue] = useVModel(value, '', props.onChange, 'change')
  const text = computed(() => {
    if (intervalsVal.value.type && intervalsVal.value.value.some((x) => !!x)) {
      const signLabel = options.value.filter((x) => x.value === intervalsVal.value.type)
      return `${intervalsVal.value.value[0]} ${signLabel[0].label} ${intervalsVal.value.value[1]}`
    } else {
      return ''
    }
  })

  const handleSignChange = (val) => {
    if (val === GT || val === GE) {
      maxDiasbled.value = true
      minDiasbled.value = false
      intervalsVal.value.value[1] = ''
    } else if (val === LT || val === LE) {
      minDiasbled.value = true
      maxDiasbled.value = false
      intervalsVal.value.value[0] = ''
    } else {
      maxDiasbled.value = false
      minDiasbled.value = false
    }
  }

  const handleError = (type) => {
    let message = ''
    // 判断最小值不能大于最大值
    const [min, max] = intervalsVal.value.value
    const hasMinAndMaxVal = min && max && intervalsVal.value.type
    const judgeMaxLessThanMin = hasMinAndMaxVal && Number(max) <= Number(min)
    // 判断最小值不能小于props的预设值
    const judgeValLessThanPropsMin = props.min && min && shouldHasMin(intervalsVal.value.type) && min < props.min
    const judgeValGreaterThanPropsMax = props.max && max && shouldHasMax(intervalsVal.value.type) && max > props.max

    // 如果需要有最大值，则一定要有值
    if (shouldHasMax(intervalsVal.value.type) && !max) {
      message = `必须填入最大值，并且值不能小于等于0`
    }

    if (judgeMaxLessThanMin) {
      if (type === 'min') {
        intervalsVal.value.value = ['', max]
      } else if (type === 'max') {
        intervalsVal.value.value = [min, '']
      } else if (type === 'sign') {
        intervalsVal.value.value = ['', '']
      }
      message = '最小值不能大于最大值'
    }

    if (props.onValError && message) {
      props.onValError(
        intervalsVal.value,
        {
          type: intervalsVal.value.type,
          value: [min, max]
        },
        message
      )
    }
  }

  watch(
    () => value.value,
    (nval, oval) => {
      if ((!oval || oval.type) && nval) {
        const _obj = parseStrToObj(nval, props.infiniteStr)
        // 这里要处理第一次手动选择下拉框的情况
        if (_obj.value.every((x) => !x)) {
          intervalsVal.value.value = _obj.value
        } else {
          intervalsVal.value = _obj
        }
        handleSignChange(intervalsVal.value.type)
      }
    },
    {
      immediate: true
    }
  )

  return {
    options,
    intervalsVal,
    text,
    minDiasbled,
    maxDiasbled,

    setInnerValue,
    handleSignChange,
    handleError
  }
}
