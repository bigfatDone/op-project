import type { MaybeRefOrGetter, Ref } from 'vue'
import { computed, h, onUnmounted, reactive, ref, unref } from 'vue'
import type { FormInstance, FormItemRule, FormRules } from 'element-plus'
import { ElNotification } from 'element-plus'
import type { ValidateFieldsError } from 'async-validator'
import type { Fn } from '@vueuse/core'
import { useEventBus } from '@vueuse/core'

export interface FormItemTextInfo {
  label: string
  text: string
  group?: string
}

const formItemBus = useEventBus('formItemText')
const formTextInfoArr: Ref<FormItemTextInfo[]> = ref([])

export type Permission = 'r' | 'w' | 'b' | 'n'

/**
 * 表单权限控制, 通过传入的表单数据生成完整的权限控制对象
 * @param form
 * @returns
 */
export function useFormPermission<T extends Record<string, any>>(form: MaybeRefOrGetter<T>) {
  const keyList = Object.keys(unref(form)) as Array<keyof T>
  const _permission: Record<keyof T, Permission> = {} as Record<keyof T, Permission>

  keyList.forEach((key) => {
    _permission[key] = 'w'
  })

  const permission = reactive(_permission) as Record<keyof T, Permission>
  function getField(key: keyof T) {
    return {
      readonly() { permission[key] = 'r' },
      write() { permission[key] = 'w' },
      required() { permission[key] = 'b' },
      none() { permission[key] = 'n' },
      isReadonly: permission[key] && permission[key] === 'r',
      isWrite: permission[key] && permission[key] === 'w',
      isRequired: permission[key] && permission[key] === 'b',
      isNone: permission[key] && permission[key] === 'n',
    }
  }

  const requiredRules = computed(() => {
    const _rules: Record<keyof T, FormItemRule[]> = {} as Record<keyof T, FormItemRule[]>
    for (const key in permission) {
      if (permission[key] === 'b') {
        if (!_rules[key]) {
          _rules[key] = []
        }
        _rules[key].push({ required: true, message: '必填' })
      }
    }
    return _rules
  })

  function createRules(baseRules: FormRules<T>) {
    const rules = computed(() => {
      const _rules: Record<keyof T, FormItemRule[]> = {} as Record<keyof T, FormItemRule[]>
      // 合并 baseRules 和 requiredRules
      Object.keys(baseRules).forEach((key: keyof T) => {
        _rules[key] = baseRules[key] as FormItemRule[]
      })

      Object.keys(requiredRules.value).forEach((key: keyof T) => {
        if (_rules[key]) {
          _rules[key] = _rules[key].concat(requiredRules.value[key as keyof T])
        }
        else {
          _rules[key] = requiredRules.value[key as keyof T]
        }
      })
      return _rules
    })
    return rules
  }

  return {
    permission,
    requiredRules,
    getField,
    createRules,
  }
}

export function useSubFormPermission<T extends Record<string, any>, K extends string>(form: MaybeRefOrGetter<T>, key: K) {
  const keyList = Object.keys(unref(form)) as Array<keyof T>
  const _permission: Record<keyof T, Permission> = {} as Record<keyof T, Permission>

  keyList.forEach((key) => {
    _permission[key] = 'w'
  })

  /** ***** 以下是子表逻辑  */
  const subPermission = reactive([]) as Record<keyof T, Permission>[]
  function getSubField(key: keyof T, index: number) {
    if (!subPermission[index]) {
      subPermission[index] = { ...unref(_permission) }
    }
    return {
      readonly() { subPermission[index][key] = 'r' },
      write() { subPermission[index][key] = 'w' },
      required() { subPermission[index][key] = 'b' },
      none() { subPermission[index][key] = 'n' },
      isReadonly: subPermission[index][key] && subPermission[index][key] === 'r',
      isWrite: subPermission[index][key] && subPermission[index][key] === 'w',
      isRequired: subPermission[index][key] && subPermission[index][key] === 'b',
      isNone: subPermission[index][key] && subPermission[index][key] === 'n',
    }
  }
  const subRequiredRules = computed(() => {
    /**
     * 根据传入的key和form生成子表的必填规则，例如传入的key = 'subList', form = {subVal: '', text: ''},则生成如下规则
     * {
     *  subList: [
     *    {
     *       subVal: [{ required: true, message: '必填' }],
     *    },
     *    {
     *    },
     *  ]
     * }
     */
    const _rules: Record<K, Record<keyof T, FormItemRule[]>[]> = {} as Record<K, Record<keyof T, FormItemRule[]>[]>
    _rules[key] = []
    for (const [index, _permission] of subPermission.entries()) {
      for (const _key in _permission) {
        if (_permission[_key] === 'b') {
          const ruleItem: Record<keyof T, FormItemRule[]> = {} as Record<keyof T, FormItemRule[]>
          ruleItem[_key] = [{ required: true, message: '必填' }]
          if (!_rules[key][index]) {
            _rules[key][index] = ruleItem
          }
          else {
            _rules[key][index][_key] = [{ required: true, message: '必填' }]
          }
        }
        else {
          if (!_rules[key][index]) {
            _rules[key][index] = {} as Record<keyof T, FormItemRule[]>
          }
        }
      }
    }
    return _rules
  })

  /**
   * 根据baseRules生成子表的校验规则
   * @param baseRules
   * @returns
   */
  function createSubRules(baseRules: FormRules<T>) {
    const rules = computed(() => {
      let _rules: Record<K, Record<keyof T, FormItemRule[]>[]> = {} as Record<K, Record<keyof T, FormItemRule[]>[]> // 合并 baseRules 和 requiredRules

      /**
       * 根据传入的baseRules生成子表的校验规则
       * 例如传入的baseRules = {subVal: [{ max: 10, message: '长度不超过10个字符' }], text: [{min: 4, message: '长度不能少于4个字符'}]}
       * 生成如下结构
       * {
       *  subList: [
       *    {
       *       subVal: [{ required: true, message: '必填' },{ max: 10, message: '长度不超过10个字符' }],
       *       text: [{min: 4, message: '长度不能超过4个字符'}]
       *    },
       *    {
       *       subVal: [{ max: 10, message: '长度不超过10个字符' }],
       *        text: [{min: 4, message: '长度不能超过4个字符'}]
       *    },
       *  ]
       * }
       */
      _rules = unref(subRequiredRules)
      for (const [index, _subRule] of subRequiredRules.value[key].entries()) {
        for (const _key in _subRule) {
          if (_rules[key][index][_key]) {
            _rules[key][index][_key] = _rules[key][index][_key].concat(baseRules[_key] as FormItemRule[])
          }
          else {
            _rules[key][index][_key] = baseRules[_key] as FormItemRule[]
          }
        }
      }
      return _rules
    })
    return rules
  }

  return {
    subPermission,
    subRequiredRules,
    getSubField,
    createSubRules,
  }
}

interface FormValidateConfig {
  duration?: number
}

/**
 * 表单校验
 * @param formRef
 * @param config
 * @returns
 */
export function useFormValidate(formRef: Ref<FormInstance | null>, config: FormValidateConfig = {}) {
  const formProps = computed(() => formRef.value?.fields.map((item) => {
    return {
      prop: item.prop,
      label: item.label,
    }
  }))

  async function validate() {
    if (!formRef.value) {
      return false
    }

    const valid = await formRef.value.validate((isValid, invalidFields) => {
      if (!isValid) {
        showMsgBox(invalidFields)
      }
    })
    return valid
  }

  function scrollToField(prop: string | undefined) {
    if (!formRef.value || !prop) {
      return
    }
    formRef.value.scrollToField(prop)

    // highlight field
    const field = formRef.value.fields.find(item => item.prop === prop)
    const fieldEl = field?.$el

    if (fieldEl) {
      fieldEl.style.backgroundColor = '#ffcccc'
      setTimeout(() => {
        fieldEl.style.backgroundColor = ''
      }, 2000)
    }
  }

  async function showMsgBox(fields: ValidateFieldsError | undefined) {
    const { duration } = config
    if (!fields) {
      return
    }
    const errorList = Object.values(fields).map((item) => {
      return item.map((field) => {
        const label = formProps.value?.find(prop => prop.prop === field.field)?.label
        return {
          prop: field.field,
          label,
          fieldValue: field.fieldValue,
          message: field.message,
        }
      })
    })

    const msgVNode = h('div', errorList.map((item) => {
      return h('div', item.map((field) => {
        return h('div', { onClick: () => scrollToField(field.prop), style: { marginTop: '6px', marginBottom: '6px', cursor: 'pointer' } }, `${field.label}: ${field.message}`)
      }))
    }))
    ElNotification({
      title: '表单校验失败',
      message: msgVNode,
      type: 'error',
      duration: duration === undefined ? 5000 : duration,
    })
  }

  return {
    validate,
  }
}

export function useFormItemText() {
  let off: Fn | null = null

  function subscribe(formItemInfo: () => FormItemTextInfo) {
    off = formItemBus.on(() => {
      formTextInfoArr.value.push(formItemInfo())
    })
  }

  function emit() {
    formTextInfoArr.value = []
    formItemBus.emit()
  }

  onUnmounted(() => {
    if (off) {
      off()
    }
  })

  return {
    subscribe,
    emit,
    off,
    formTextInfoArr,
  }
}
