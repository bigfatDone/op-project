<script setup lang="ts">
import { ArrowRight } from '@element-plus/icons-vue'
import { computed } from 'vue'
import { ElIcon, ElTag } from 'element-plus'
import type { FieldPanelConfig } from './types.ts'

type Size = 'small' | 'default' | 'large'

const props = withDefaults(defineProps<{
  placeholder: string
  isMultiple?: boolean
  disabled?: boolean
  size?: Size
  config?: FieldPanelConfig
}>(), {
  isMultiple: true,
  disabled: false,
  size: 'default',
  config: () => ({
    label: 'name',
    value: 'id',
  }),
})

const emit = defineEmits(['open'])
const list = defineModel<Record<string, any>[]>({ default: () => [] })

const placeholder = computed(() => {
  const _placeholder = `${list.value.length ? '切换商场' : '请选择商场'}`
  return props.placeholder ? props.placeholder : _placeholder
})

function handleOpen() {
  if (props.disabled) {
    return
  }
  emit('open')
}
</script>

<template>
  <div :class="[`panel-${size}`]" class="mb-2 w-full relative">
    <div
      v-if="isMultiple"
      class="field-panel panel  pr-[24px]!"
      :class="{ 'field-panel--disabled': disabled }"
      @click="handleOpen"
    >
      <template v-if="list.length">
        <ElTag
          v-for="(item) in list"
          :key="item[config.value]"
        >
          {{ item[config.label] }}
        </ElTag>
      </template>
      <div v-else :class="[`placeholder-${size}`]" class="placeholder">
        {{ placeholder }}
      </div>
    </div>
    <div v-else class="field-panel flex items-center cursor-pointer" @click="handleOpen">
      <ElTag v-for="(item, index) of list" :key="index" plain>
        {{ item[config.label] }}
      </ElTag>
      <span class="ml-2 text-gray-500 font-400">{{ placeholder }}</span>
      <ElIcon><ArrowRight /></ElIcon>
    </div>
  </div>
</template>

<style scoped lang="postcss">
.field-panel {
  @apply gap-[4px] flex flex-wrap h-[calc(100%-4px)] box-border cursor-pointer p-[2px] box-border w-full;
  border: solid 1px var(--el-border-color);
  color: var(--el-input-text-color, var(--el-text-color-regular));
  font-size: 14px;
  border-radius: var(--el-input-border-radius, var(--el-border-radius-base));
}
.field-panel--disabled {
  cursor: not-allowed;
  background-color: #efefef;
}
.panel-small {
  min-height: var(--el-component-size-small);
  font-size: 12px;
}
.panel-default {
  min-height: var(--el-component-size);
}
.panel-large {
  min-height: var(--el-component-size-large);
}
.placeholder {
  line-height: 1;
  font-size: 14px;
  color: var(--el-input-placeholder-color);
  @apply px-2 box-border;
}
.placeholder-small {
  font-size: 12px;
  height: var(--el-component-size-small);
  line-height: var(--el-component-size-small);
}
.placeholder-default {
  height: var(--el-component-size);
  line-height: var(--el-component-size);
}
.placeholder-large {
  height: var(--el-component-size-large);
  line-height: var(--el-component-size-large);
}
</style>
