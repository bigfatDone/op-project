<script setup lang="ts">
import { ElButton, ElCheckbox, ElCheckboxGroup, ElDropdown, ElDropdownMenu, ElMessage } from 'element-plus'
import { Tools } from '@element-plus/icons-vue'
import { VueDraggable } from 'vue-draggable-plus'
import { computed, nextTick, onMounted, ref } from 'vue'

const props = defineProps<{
  tableRef: any
}>()

const emit = defineEmits(['ready', 'submit'])

const displayColumns = ref<string[]>([])
const opTableVNode = ref<any>()

const columnList = ref<any>([])
const displayedColumnList = computed(() => {
  return opTableVNode.value?.displayedColumnList
})

function handleClick() {
  if (displayColumns.value.length === 0) {
    ElMessage.error(`最少保留一项！`)
    return false
  }

  opTableVNode.value?.submitColumnDisplay(displayColumns.value, columnList.value)
  emit('submit', displayColumns.value, props.tableRef)
}

function resetColumns() {
  if (opTableVNode.value?.propsColumnList) {
    columnList.value = [...opTableVNode.value?.propsColumnList]
  }
}

function setDisplayColumns() {
  if (displayedColumnList.value) {
    displayColumns.value = [...displayedColumnList.value()]
  }
  if (opTableVNode.value?.columnList) {
    columnList.value = [...opTableVNode.value?.columnList]
  }
}

onMounted(() => {
  nextTick(() => {
    if (props.tableRef) {
      opTableVNode.value = props.tableRef
    }
    else {
      console.warn('OpHeaderConfig: 必须传入tableRef')
    }
    setDisplayColumns()
    emit('ready', displayColumns.value, props.tableRef)
  })
})
</script>

<template>
  <ElDropdown trigger="click">
    <slot name="button">
      <ElButton :icon="Tools">
        列设置
      </ElButton>
    </slot>
    <template #dropdown>
      <ElDropdownMenu class="drop-container">
        <ElCheckboxGroup v-model="displayColumns" class="column-display-checkbox">
          <template v-if="columnList">
            <VueDraggable v-model="columnList" :animation="600" ghost-class="ghost" draggable=".movable" class="grid-area">
              <ElCheckbox
                v-for="(item, index) of columnList"
                :key="`${item.prop}-${index}`"
                :class="!item.fixed ? 'movable' : 'no-drag'"
                style="height: auto; margin:6px 0;"
                :value="item.prop"
              >
                <div style="max-width:200px;word-break: break-all; word-wrap: break-word;white-space: normal;">
                  {{ item.label }}
                </div>
              </ElCheckbox>
            </VueDraggable>
          </template>
        </ElCheckboxGroup>
        <div class="btn-area">
          <ElButton type="primary" @click="handleClick">
            确定
          </ElButton>
          <ElButton @click="resetColumns">
            恢复默认顺序
          </ElButton>
        </div>
      </ElDropdownMenu>
    </template>
  </ElDropdown>
</template>

<style lang="postcss">
.config-icon {
  font-size: 16px;
  cursor: pointer;
}
.drop-container {
  padding: 10px 8px;
  .column-display-checkbox {
    padding-bottom: 10px;
    padding-left: 10px;
    max-width: 1000px;
    min-width: 800px;
  }
  .grid-area {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
  .btn-area {
    padding-top: 10px;
    border-top: 1px solid #efefef;
    text-align: center;
  }
  .no-drag {
    cursor: no-drop !important;
    .el-checkbox__label {
      color: black;
    }
  }
}
</style>
