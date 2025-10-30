<script lang="ts" setup>
import { OpRegionSelect } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { watch } from 'vue'
const props = defineProps(['modelValue', 'disabled'])
const emit = defineEmits(['update:modelValue'])
const dialogVisible = ref(false)
const regionCode = ref<any>(null)
const currentRegionList = ref<any[]>([])
const currentSelectRegion = ref<any>({})
function getRegionData(data: any) {
  currentSelectRegion.value = {
    pids: data.pids,
    pidsName: data.pidsName,
  }
}
function handleAddRegion(dialogStatus: any) {
  const hadRegion = currentRegionList.value.find((x) => x.pids === currentSelectRegion.value.pids)
  if (!currentSelectRegion.value.pids) {
    ElMessage('请选择发布省份')
    return
  } else if (hadRegion) {
    ElMessage('请勿选择相同发布省份')
    return
  } else {
    currentRegionList.value.push(currentSelectRegion.value)
  }
  dialogVisible.value = dialogStatus
  regionCode.value = null
  emit('update:modelValue', currentRegionList.value)
}
function closeRegion(item: any) {
  currentRegionList.value.splice(currentRegionList.value.indexOf(item), 1)
  emit('update:modelValue', currentRegionList.value)
}
function getRegionName(region: any) {
  if (!region) return
  return region.slice(3)
}
watch(
  props.modelValue,
  (newVal) => {
    if (newVal) {
      currentRegionList.value = currentRegionList.value.concat(props.modelValue)
    }
  },
  {
    immediate: true,
  }
)
</script>

<template>
  <div class="regionDialog">
    <div>
      <template v-if="currentRegionList.length > 0">
        <el-tag v-for="(item, index) in currentRegionList" :key="index" class="mr-1" :closable="!disabled" @close="closeRegion(item)">
          {{ getRegionName(item.pidsName) }}
        </el-tag>
      </template>

      <el-button :disabled="disabled" icon="el-icon-plus" type="primary" @click="dialogVisible = true">添加</el-button>
    </div>
    <el-dialog v-model="dialogVisible" title="选择发布省份" width="600px">
      <op-region-select v-model="regionCode" :level="2" :mutiple-val="true" @on-pick="getRegionData" />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="handleAddRegion(true)">继续添加</el-button>
          <el-button type="primary" @click="handleAddRegion(false)">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
