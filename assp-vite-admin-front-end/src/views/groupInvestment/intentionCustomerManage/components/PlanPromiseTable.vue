<script lang="ts" setup>
import { Plus } from '@element-plus/icons-vue'
import { useDictData } from '@oppein-component-plus/hooks'
import { OpColumn, OpRegionSelect, OpTable } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { computed, ref } from 'vue'
import * as optionsListAll from '../constract/dic'

defineOptions({
  name: 'PlanPromiseTable',
})

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  getDisabled: {
    type: Boolean || undefined,
    default: () => {},
  },
})
const emit = defineEmits(['update:modelValue'])

const { getDictData, returnDictData } = useDictData(['ROOT_ASSP_reform_type', 'ROOT_ASSP_shop_channel', 'ROOT_ASSP_new_shop_type'])
getDictData()
const { ROOT_ASSP_reform_type, ROOT_ASSP_shop_channel, ROOT_ASSP_new_shop_type } = returnDictData()
const columns = ref({
  storeAddress: null,
  storeAddressCode: null,
  detailedStoreAddress: null,
  renovationTypeName: null,
  renovationType: null,
  storeNatureName: null,
  storeNature: null,
  storeChannelName: null,
  storeChannel: null,
  storeTypeName: null,
  storeType: null,
  staffingRequirements: null,
  plannedStoreArea: undefined,
  minStoreAreaRequirement: undefined,
  openingOrRenovationDeadline: null,
  displayDesignDeadline: null,
  sampleCompletionDeadline: null,
  annualMinReturnTarget: undefined,
})
const optionsList: any = ref({
  brandCategories: optionsListAll.brandCategories,
  reformtype: ROOT_ASSP_reform_type,
  storeNature: optionsListAll.storeNature,
  shopChannel: ROOT_ASSP_shop_channel,
  shopType: ROOT_ASSP_new_shop_type,
})
watchEffect(() => {
  console.log(props.modelValue, 1)
})
const tableData: any = computed({
  get() {
    return props.modelValue
  },
  set(val) {
    emit('update:modelValue', val)
  },
})
function handleClick(type: string, scope?: { $index: number }) {
  if (type == 'add') {
    if (tableData.value.length >= 20) {
      ElMessage.warning('最多添加20条')
      return
    }
    tableData.value.push(JSON.parse(JSON.stringify(columns.value)))
  } else if (type == 'delete') {
    tableData.value.splice(scope?.$index, 1)
  }
}
function chooseRegionData(pid: { pidsName: any }, index: string | number) {
  console.log(pid, index)
  tableData.value[index].storeAddress = pid.pidsName
}
function changeSelect(value: any, index: string | number, name: string | number, alias: string | number) {
  const peek = optionsList.value[alias].find((item: { value: any }) => item.value == value)
  if (peek) {
    tableData.value[index][name] = peek.label
  } else {
    tableData.value[index][name] = ''
  }
}
</script>
<template>
  <div>
    <div class="table-title">布局计划/承诺</div>
    <div style="margin-top: 15px">
      <op-table :data="tableData" :max-height="300" style="margin-left: 150px; width: 90%">
        <op-column align="center" label="序号" type="index" width="50" />
        <op-column align="center" label="店面地址" width="350">
          <template #header>
            <div>
              <span style="color: red">*</span>
              <span>店面地址</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.storeAddressCode'"
              :rules="{
                required: true,
                message: '请选择',
                trigger: ['blur', 'change'],
              }"
            >
              <op-region-select
                v-model="tableData[scope.$index].storeAddressCode"
                :disabled="getDisabled"
                :level="3"
                @choose-region-data="(pid: any) => chooseRegionData(pid, scope.$index)"
              />
            </el-form-item>
          </template>
        </op-column>
        <op-column align="center" label="店面详细地址" width="250">
          <template #header>
            <div>
              <span style="color: red">*</span>
              <span>店面详细地址</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.detailedStoreAddress'"
              :rules="{
                required: true,
                message: '请输入内容',
                trigger: ['blur', 'change'],
              }"
            >
              <el-input
                v-model="tableData[scope.$index].detailedStoreAddress"
                :autosize="{ minRows: 1, maxRows: 3 }"
                :disabled="getDisabled"
                maxlength="100"
                placeholder="请输入内容"
                type="textarea"
              />
            </el-form-item>
          </template>
        </op-column>
        <op-column align="center" label="整改类型" width="150">
          <template #header>
            <div>
              <span style="color: red">*</span>
              <span>整改类型</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.renovationType'"
              :rules="{
                required: true,
                message: '请选择',
                trigger: ['blur', 'change'],
              }"
            >
              <el-select
                v-model="tableData[scope.$index].renovationType"
                clearable
                :disabled="getDisabled"
                filterable
                placeholder="请选择"
                @change="
                  (value: any) => {
                    changeSelect(value, scope.$index, 'renovationTypeName', 'reformtype')
                  }
                "
              >
                <el-option v-for="item in optionsList.reformtype" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column align="center" label="店面性质" width="150">
          <template #header>
            <div>
              <span style="color: red">*</span>
              <span>店面性质</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.storeNature'"
              :rules="{
                required: true,
                message: '请选择',
                trigger: ['blur', 'change'],
              }"
            >
              <el-select
                v-model="tableData[scope.$index].storeNature"
                clearable
                :disabled="getDisabled"
                filterable
                placeholder="请选择"
                @change="
                  (value: any) => {
                    changeSelect(value, scope.$index, 'storeNatureName', 'storeNature')
                  }
                "
              >
                <el-option v-for="item in optionsList.storeNature" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column align="center" label="店面渠道" width="150">
          <template #header>
            <div>
              <span>店面渠道</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item label-width="0" :prop="'potentialStoreLayoutList.' + scope.$index + '.storeChannel'">
              <el-select
                v-model="tableData[scope.$index].storeChannel"
                clearable
                :disabled="getDisabled"
                filterable
                placeholder="请选择"
                @change="
                  (value: any) => {
                    changeSelect(value, scope.$index, 'storeChannelName', 'shopChannel')
                  }
                "
              >
                <el-option v-for="item in optionsList.shopChannel" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column align="center" label="店面类型" width="150">
          <template #header>
            <div>
              <span style="color: red">*</span>
              <span>店面类型</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.storeType'"
              :rules="{
                required: true,
                message: '请选择',
                trigger: ['blur', 'change'],
              }"
            >
              <el-select
                v-model="tableData[scope.$index].storeType"
                clearable
                :disabled="getDisabled"
                filterable
                placeholder="请选择"
                @change="
                  (value: any) => {
                    changeSelect(value, scope.$index, 'storeTypeName', 'shopType')
                  }
                "
              >
                <el-option v-for="item in optionsList.shopType" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </template>
        </op-column>
        <op-column align="center" label="人员配置要求" width="250">
          <template #header>
            <div>
              <span>人员配置要求</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item label-width="0" :prop="'potentialStoreLayoutList.' + scope.$index + '.staffingRequirements'">
              <el-input
                v-model="tableData[scope.$index].staffingRequirements"
                :autosize="{ minRows: 1, maxRows: 3 }"
                :disabled="getDisabled"
                maxlength="1000"
                placeholder="请输入内容"
                type="textarea"
              />
            </el-form-item>
          </template>
        </op-column>
        <op-column align="center" label="计划开店面积(m²)" width="150">
          <template #header>
            <div>
              <span style="color: red">*</span>
              <span>计划开店面积(m²)</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.plannedStoreArea'"
              :rules="{
                required: true,
                message: '请输入内容',
                trigger: ['blur', 'change'],
              }"
            >
              <el-input-number
                v-model="tableData[scope.$index].plannedStoreArea"
                :disabled="getDisabled"
                :max="9999999.99"
                :min="1"
                :precision="2"
              />
            </el-form-item>
          </template>
        </op-column>
        <op-column align="center" label="最低店面面积要求(m²)" width="160">
          <template #header>
            <div>
              <span style="color: red">*</span>
              <span>最低店面面积要求(m²)</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.minStoreAreaRequirement'"
              :rules="{
                required: true,
                message: '请输入内容',
                trigger: ['blur', 'change'],
              }"
            >
              <el-input-number
                v-model="tableData[scope.$index].minStoreAreaRequirement"
                :disabled="getDisabled"
                :max="9999999.99"
                :min="1"
                :precision="2"
              />
            </el-form-item>
          </template>
        </op-column>
        <op-column align="center" label="开店/整改截止时间" width="180">
          <template #header>
            <div>
              <span style="color: red">*</span>
              <span>开店/整改截止时间</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.openingOrRenovationDeadline'"
              :rules="{
                required: true,
                message: '请选择',
                trigger: ['blur', 'change'],
              }"
            >
              <el-date-picker
                v-model="tableData[scope.$index].openingOrRenovationDeadline"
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
        <op-column align="center" label="展示设计点将截止时间" width="180">
          <template #header>
            <div>
              <span>展示设计点将截止时间</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item label-width="0" :prop="'potentialStoreLayoutList.' + scope.$index + '.displayDesignDeadline'">
              <el-date-picker
                v-model="tableData[scope.$index].displayDesignDeadline"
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
        <op-column align="center" label="完成下样截止时间" width="180">
          <template #header>
            <div>
              <span style="color: red">*</span>
              <span>完成下样截止时间</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.sampleCompletionDeadline'"
              :rules="{
                required: true,
                message: '请选择',
                trigger: ['blur', 'change'],
              }"
            >
              <el-date-picker
                v-model="tableData[scope.$index].sampleCompletionDeadline"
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
        <op-column align="center" label="本年度最低回款目标(万元)" width="180">
          <template #header>
            <div>
              <span style="color: red">*</span>
              <span>本年度最低回款目标(万元)</span>
            </div>
          </template>
          <template #default="scope">
            <el-form-item
              label-width="0"
              :prop="'potentialStoreLayoutList.' + scope.$index + '.annualMinReturnTarget'"
              :rules="{
                required: true,
                message: '请输入内容',
                trigger: ['blur', 'change'],
              }"
            >
              <el-input-number
                v-model="tableData[scope.$index].annualMinReturnTarget"
                :disabled="getDisabled"
                :max="9999999.99"
                :min="1"
                :precision="2"
              />
            </el-form-item>
          </template>
        </op-column>
        <op-column align="center" fixed="right" label="操作" width="120">
          <template #default="scope">
            <el-button :disabled="getDisabled" size="small" type="text" @click="handleClick('delete', scope)">删除</el-button>
          </template>
        </op-column>
      </op-table>
      <el-button
        :disabled="getDisabled"
        :icon="Plus"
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
