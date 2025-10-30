<script lang="ts" setup>
import { OpColumn, OpTable } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { computed, ref, watchEffect } from 'vue'
import * as optionsListAll from '../constract/dic'

defineOptions({
  name: 'ThrowPromiseTable',
})

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  permissionMap: {
    type: Object,
    default: () => ({}),
  },
  getDisabled: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['update:modelValue'])

const columns = ref({
  placementDeadline: null,
  minPlacementAmount: undefined,
  placementType: null,
})
const optionsList = ref({
  throwType: optionsListAll.throwType,
})
watchEffect(() => {
  console.log('ThrowPromiseTable modelValue:', props.modelValue)
  // 确保 modelValue 是一个数组
  if (!Array.isArray(props.modelValue)) {
    emit('update:modelValue', [])
  }
})
const tableData: any = computed({
  get() {
    if (props.modelValue && props.modelValue.length > 0) {
      props.modelValue.forEach((i: any) => {
        i.minPlacementAmount || (i.minPlacementAmount = undefined)
      })
    }
    return props.modelValue
  },
  set(val) {
    emit('update:modelValue', val)
  },
})
function handleClick(type: string, scope?: { $index: any }) {
  if (type == 'add') {
    if (tableData.value.length >= 20) {
      ElMessage.warning('最多添加20条')
      return
    }
    const newData = [...tableData.value, JSON.parse(JSON.stringify(columns.value))]
    tableData.value = newData
  } else if (type == 'delete') {
    const newData = [...tableData.value]
    newData.splice(scope?.$index, 1)
    tableData.value = newData
  }
}
</script>
<template>
  <div>
    <div class="table-title">广告投放计划/承诺</div>
    <div style="margin-top: 15px">
      <op-table :data="tableData" :max-height="300" style="margin-left: 150px; width: 50%">
        <op-column label="序号" type="index" width="50" />
        <op-column label="投放截止日期">
          <template #header>
            <div>
              <span>投放截止日期</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item label-width="0" :prop="'potentialAdvertisingList.' + scope.$index + '.placementDeadline'">
              <el-date-picker
                v-model="tableData[scope.$index].placementDeadline"
                :disabled="getDisabled"
                format="YYYY-MM-DD"
                placeholder="选择日期"
                style="width: 95%"
                type="date"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </template>
        </op-column>
        <op-column label="投放最低金额(万元)">
          <template #header>
            <div>
              <span>投放最低金额(万元)</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item label-width="0" :prop="'potentialAdvertisingList.' + scope.$index + '.minPlacementAmount'">
              <el-input-number
                v-model="tableData[scope.$index].minPlacementAmount"
                :disabled="getDisabled"
                :max="9999999.99"
                :min="1"
                :precision="2"
              />
            </el-form-item>
          </template>
        </op-column>
        <op-column label="投放类型">
          <template #header>
            <div>
              <span>投放类型</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item label-width="0" :prop="'potentialAdvertisingList.' + scope.$index + '.placementType'">
              <el-select v-model="tableData[scope.$index].placementType" clearable :disabled="getDisabled" filterable placeholder="请选择">
                <el-option v-for="item in optionsList.throwType" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column fixed="right" label="操作" width="120">
          <template #default="scope">
            <el-button :disabled="getDisabled" size="small" type="text" @click="handleClick('delete', scope)">删除</el-button>
          </template>
        </op-column>
      </op-table>
      <el-button
        :disabled="getDisabled"
        icon="el-icon-plus"
        size="small"
        style="margin: 15px 0 0 150px"
        type="primary"
        @click="handleClick('add')"
      >
        新增
      </el-button>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.table-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 10px;
  margin-left: 42px;
  margin-top: 15px;
}
::v-deep {
  .column-row .column-cell .cell {
    padding-bottom: 5px;
  }
  .el-table th div {
    line-height: 20px;
    height: 20px;
  }
}
</style>
