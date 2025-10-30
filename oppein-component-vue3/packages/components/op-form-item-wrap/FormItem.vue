<script lang="ts">
/* eslint-disable import/first, import/no-duplicates */
import { defineComponent, getCurrentInstance } from 'vue'
import type { SelectOptions } from '@oppein/vue-component-plus'

export default defineComponent({
  name: 'OpFormItemWrap',
})
</script>

<script lang="ts" setup>
import { ElCol, ElFormItem, ElIcon, ElTag, ElTooltip } from 'element-plus'
import { QuestionFilled } from '@element-plus/icons-vue'
import { computed, h, onUnmounted, ref, useSlots, watchEffect, withDefaults } from 'vue'
import type { ComponentInternalInstance, Ref } from 'vue'
import { useFormItemText } from '@oppein-component-plus/hooks'

const props = withDefaults(defineProps<{
  permission?: Permission
  options?: Record<string, string | number>[]
  text?: string
  tagType?: 'primary' | 'success' | 'info' | 'warning' | 'danger'
  md?: number
  lg?: number
  xl?: number
  label?: string
  tips?: string
  prop: string
}>(), {
  tagType: 'primary',
  lg: 8,
  xl: 6,
  md: 12,
})

/**
 * 采集formItemWrap的文本信息，目前用户打印使用
 */
const instance = getCurrentInstance()
const textVal = ref()
function getParentCollapseName(): string | undefined {
  if (!instance) {
    return undefined
  }
  const inst = getInstanceByTypeName(instance, 'ElCollapseItem')
  if (inst && inst?.parent?.props.title) {
    return inst?.parent?.props.title as string
  }
  else {
    return undefined
  }
}
const { subscribe } = useFormItemText()
subscribe(() => {
  return {
    label: props.label || '',
    text: textVal.value,
    group: getParentCollapseName(),
  }
})

/**
 * 权限相关
 */
type Permission = 'r' | 'w' | 'b' | 'n'
const originSlot = useSlots()
const textNode = [
  'ElInput',
  'ElInputNumber',
]

const selectionGroupNode = [
  'ElRadioGroup',
  'ElCheckboxGroup',
  'ElSelect',
]

function getInstanceByTypeName(inst: ComponentInternalInstance, typeName: string): ComponentInternalInstance | null {
  if (inst.parent?.type.name === typeName) {
    return inst
  }
  else if (inst.parent) {
    return getInstanceByTypeName(inst.parent, typeName)
  }
  else {
    return null
  }
}
const parentDisable = computed(() => {
  if (!instance) {
    return false
  }
  const inst = getInstanceByTypeName(instance, 'ElForm')
  if (inst) {
    return inst?.parent?.props.disabled
  }
  else {
    return false
  }
})

const permission = computed(() => {
  if (parentDisable.value && props.permission !== 'n') {
    return 'r'
  }
  else {
    return props.permission
  }
})

/**
 * label生成
 */
const newLabel = computed(() => {
  if (permission.value === 'r') {
    return `${props.label}:`
  }
  return props.label
})

/**
 * 构造slots
 */
const slots: Ref<any[]> = ref([])

function getOptionsVnodeProps(vnode: any) {
  const childrenVNodes = vnode?.children?.default?.() as any[] || []
  if (childrenVNodes.length === 0) {
    return []
  }
  // 如果是el-radio-group或者el-checkbox-group，需要获取子组件的props
  if (vnode.type.name === 'ElRadioGroup' || vnode.type.name === 'ElCheckboxGroup' || vnode.type.name === 'ElSelect') {
    if (!childrenVNodes || childrenVNodes.length === 0) {
      return []
    }
    // 这里分两种情况
    // 1. 通过v-for生成的options
    let _options: SelectOptions = []
    if (childrenVNodes[0].children && childrenVNodes[0].children.length > 0 && childrenVNodes.length === 1) {
      const elOptionsVNodes = childrenVNodes[0]?.children as any[]
      _options = elOptionsVNodes.map(item => item.props)
    }
    // 2. 直接写在el-select里面的el-option
    else {
      _options = childrenVNodes.map(item => item.props)
    }

    return _options.filter(item => !!item)
  }
  return []
}

const textVnodeProps = {
  style: {
    wordBreak: 'break-all',
  },
}
defineExpose({
  textVal,
  label: props.label,
  prop: props.prop,
  permission,
})

const stop = watchEffect(() => {
  const nodes: any[] = []
  if (permission.value === 'r') {
    if (props.text) {
      textVal.value = props.text
      nodes.push(h('div', textVnodeProps, props.text))
    }

    else if (originSlot.default) {
      (originSlot.default?.() as any[]).forEach((vnode) => {
        // FIXME: 这里可以拓展取值逻辑，通过formRef的fields获取,里面有一个fieldValue，但是前提是el-form必须绑定model属性
        if (!vnode.props) {
          return
        }
        const isArrayVal = !!vnode.props.modelValue && Array.isArray(vnode.props.modelValue)
        const hasModelValue = vnode.props && Object.hasOwnProperty.call(vnode.props, 'modelValue')
        if (hasModelValue && !vnode.props.modelValue) {
          textVal.value = ''
          nodes.push(h('div', ''))
        }
        else if (hasModelValue && isArrayVal && vnode.props.modelValue.length === 0) {
          textVal.value = ''
          nodes.push(h('div', ''))
        }
        // 如果是文本框，直接展示文本
        else if (textNode.includes(vnode.type.name)) {
          textVal.value = vnode.props.modelValue
          nodes.push(h('div', textVnodeProps, vnode.props.modelValue))
        }
        // 如果传入了options，需要展示options对应的label
        else if (props.options) {
          // 如果vnode.props.modelValue是数组或者vnode.props存在multiple，需要展示成el-tag组件
          const isMultiple = Object.hasOwnProperty.call(vnode.props, 'multiple')
          if (isArrayVal || isMultiple) {
            let arrVal: string[] | number[] = []
            // 如果modelValue是数组，直接赋值
            if (isArrayVal) {
              arrVal = vnode.props.modelValue
            }
            // 如果modelValue是字符串，需要转成数组, 目前默认用逗号分隔
            else {
              arrVal = vnode.props.modelValue.split(',')
            }
            const labelVNodes: any[] = []
            const labels: string[] = []
            arrVal.forEach((item) => {
              const label = props.options?.find(option => option.value === item)?.label
              labelVNodes.push(h(ElTag, { type: props.tagType, style: { marginRight: '4px' } }, () => label))
              labels.push(String(label))
            })
            textVal.value = labels.join(',')
            nodes.push(h('div', labelVNodes))
          }
          else {
            const label = props.options?.find(item => item.value === vnode.props.modelValue)?.label
            textVal.value = String(label || '')
            nodes.push(h('div', textVnodeProps, label))
          }
        }
        // 如果是选择组件，需要展示options对应的label
        else if (selectionGroupNode.includes(vnode.type.name)) {
          const propsOptions = getOptionsVnodeProps(vnode)
          if (isArrayVal) {
            const labelVNodes: any[] = []
            const labels: string[] = []

            vnode.props.modelValue.forEach((item: any) => {
              const label = propsOptions.find(option => option.value === item)?.label
              labelVNodes.push(h(ElTag, { type: props.tagType, style: { marginRight: '4px' } }, () => label))
              labels.push(String(label))
            })
            textVal.value = labels.join(',')
            nodes.push(h('div', labelVNodes))
          }
          else {
            const label = propsOptions.find((option: any) => option.value === vnode.props.modelValue)?.label
            textVal.value = String(label || '')
            nodes.push(h('div', label))
          }
        }
        // 其他情况，直接展示vnode，并且带上readonly属性
        else {
          textVal.value = undefined
          nodes.push(h(vnode, { ...vnode.props, readonly: true }))
        }
      })
    }

    slots.value = nodes
  }
  else {
    slots.value = originSlot.default?.() || []
  }
}, {
  flush: 'post',
})

onUnmounted(() => {
  stop()
})

const children = () => slots.value
</script>

<template>
  <ElCol v-if="permission !== 'n'" :xs="24" :sm="24" :md="md" :lg="lg" :xl="xl">
    <ElFormItem v-bind="$attrs" :label="newLabel" :prop="prop">
      <template #label>
        <template v-if="tips">
          {{ newLabel }}
          <ElTooltip
            :content="tips"
            placement="top-start"
          >
            <ElIcon><QuestionFilled /></ElIcon>
          </ElTooltip>
        </template>
        <slot v-else name="label" />
      </template>
      <children />
      <template #error>
        <slot name="error" />
      </template>
    </ElFormItem>
  </ElCol>
</template>
