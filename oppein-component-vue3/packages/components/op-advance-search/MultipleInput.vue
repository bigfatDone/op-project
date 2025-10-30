<script setup lang=ts>
import { computed } from 'vue'
import { CircleCloseFilled, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useVModel } from '@vueuse/core'
import type { Condition, SearchConfig, SelectOptions } from './types'
import { SIGN_ENUM } from './types'

const props = defineProps<{
  andCondition: Condition[]
  defaultKeys?: string[]
  formConfig: SearchConfig[]
}>()
const emit = defineEmits(['update:andCondition'])

const andCondition = useVModel(props, 'andCondition', emit)

function setDefaultKeys() {
  if (props.defaultKeys && props.defaultKeys.length > 0) {
    for (const key of props.defaultKeys) {
      handleCommand(key)
    }
  }
}

const keySelectList = computed(() => {
  const list = props.formConfig?.filter(item => item.type !== 'region')
  return list.map((item) => {
    return {
      label: item.label,
      value: item.property,
    }
  }).filter((item) => {
    return !andCondition.value.some(c => c.property === item.value)
  })
})

const allFieldOptions = computed(() => {
  const optionsMap: Record<string, SelectOptions> = {}
  props.formConfig.forEach((item) => {
    if (item.type === 'select' && item.options) {
      optionsMap[item.property] = item.options
    }
  })

  return optionsMap
})

function getFieldOptions(key: string) {
  return allFieldOptions.value?.[key] || []
}

function removeCondition(index: number) {
  if (andCondition.value.length === 1) {
    ElMessage.warning('至少需要一个快速搜索')
    return
  }
  andCondition.value.splice(index, 1)
}

function handleCommand(val: string) {
  const fieldItem = props.formConfig?.find(item => item.property === val)
  if (andCondition.value.length >= 8) {
    ElMessage.warning('最多只能添加8个快速搜索')
    return
  }
  andCondition.value.push({
    property: val,
    value: '',
    label: fieldItem?.label,
    operationOptions: [],
    operation: fieldItem?.type === 'date' ? SIGN_ENUM.RANGE : SIGN_ENUM.CONTAIN,
    type: fieldItem?.type || 'input',
  })
}

const lastIndex = computed(() => andCondition.value.length - 1)
function handleSpan(col: number, index: number) {
  let span = 1
  if (col === 24) {
    span = 0
  }
  return index === lastIndex.value ? col - span : col
}

setDefaultKeys()
</script>

<template>
  <el-col :lg="16" :md="24" :sm="24" :xl="16" :xs="24">
    <el-row :gutter="10">
      <slot />
      <el-col v-for="(c, index) of andCondition" :lg="handleSpan(8, index)" :md="handleSpan(24, index)" :sm="handleSpan(24, index)" :xl="handleSpan(6, index)" :xs="handleSpan(24, index)" class="remove-group" style="position:relative; margin-bottom: 0.25em;">
        <div class="remove-icon remove-group-hover" @click="removeCondition(index)">
          <el-icon style="background-color: white;">
            <CircleCloseFilled />
          </el-icon>
        </div>
        <el-tooltip effect="dark" :content="c.label" placement="top">
          <el-input v-if="c.type === 'input'" v-model="c.value" :placeholder="`请输入${c.label}`" clearable />
          <el-input-number v-else-if="c.type === 'number'" v-model="c.value" style="width: 100%;" :min="0" :max="10000" label="label" clearable />
          <el-select v-else-if="c.type === 'select'" v-model="c.value" :placeholder="`请选择${c.label}`" clearable>
            <el-option v-for="item in getFieldOptions(c.property)" :key="item.label" :label="item.label" :value="item.value" />
          </el-select>
          <el-date-picker
            v-else-if="c.type === 'date'"
            v-model="c.value" clearable type="daterange" ange-separator="至"
            start-placeholder="开始日期"
            style="width:100%;box-sizing: border-box;"
            end-placeholder="结束日期"
            value-format="x"
          />
        </el-tooltip>
      </el-col>
      <el-col :span="1">
        <el-dropdown type="primary" trigger="click" @command="handleCommand">
          <el-button plain :icon="Plus" />
          <template #dropdown>
            <el-dropdown-menu>
              <el-scrollbar max-height="300px">
                <el-dropdown-item
                  v-for="item of keySelectList" :command="item.value"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-scrollbar>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-col>
    </el-row>
  </el-col>
</template>

<style lang="postcss">
.remove-icon {
  position: absolute;
  right: 0;
  top: -6px;
  z-index: 10;
  cursor: pointer;
  display: none;
}
.remove-group:hover .remove-group-hover {
  display: block;
}
</style>
