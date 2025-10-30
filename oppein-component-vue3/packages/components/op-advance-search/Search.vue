<script setup lang="ts">
import { computed, ref, unref } from 'vue'
import type { PromiseComponentProps } from '@oppein-component-plus/hooks/dist/index.d.mts'
import { CirclePlusFilled, Minus } from '@element-plus/icons-vue'
import { ElButton, ElCol, ElConfigProvider, ElDatePicker, ElDialog, ElIcon, ElInput, ElInputNumber, ElMessage, ElOption, ElRow, ElSelect } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { OpRegionSelect } from '../op-region-select'
import { type Condition, type DialogParams, type FormConfigRegion, SIGN_ENUM, type SearchConfig, type SearchDialogResult, type SelectOptions } from './types'

const props = defineProps<PromiseComponentProps<SearchDialogResult, DialogParams>>()

const dialogOverflowVisible = ref(true)

const signForNoVal = ['empty', 'notEmpty', 'today', 'thisWeek', 'thisMonth', 'lastMonth']

const searchConfig = computed<SearchConfig[]>(() => {
  return props.args[0]
})

// 参数选择
const keySelectList = computed(() => {
  return props.args[0].map((item) => {
    return {
      label: item.label,
      value: item.property,
    }
  })
})

const allFieldOptions = computed(() => {
  const optionsMap: Record<string, SelectOptions> = {}
  props.args[0].forEach((item) => {
    if (item.type === 'select' && item.options) {
      optionsMap[item.property] = item.options
    }
  })

  return optionsMap
})

function getFieldOptions(key: string) {
  return allFieldOptions.value?.[key] || []
}

function handleKeySelectChange(val: string, condition: Condition) {
  condition.operation = ''
  condition.value = ''
  const item = searchConfig.value.find(item => item.property === val)
  if (item?.type) {
    condition.type = item.type
  }
  if (item && item.operationOptions) {
    condition.operationOptions = item.operationOptions
  }
  else {
    condition.operationOptions = []
  }
}

// region相关特殊逻辑
function getLevel(property: string) {
  const item = searchConfig.value.find(item => item.property === property)
  if (item && item.type === 'region') {
    return (item as FormConfigRegion).level || 4
  }
  return 4
}

// 参数处理
const andCondition = ref<Condition[]>([])
const orCondition = ref<Condition[]>([])
// 初始化参数
function initCondition() {
  if (props.args[1]?.and) {
    andCondition.value = [...props.args[1].and]
  }
  if (props.args[1]?.or) {
    orCondition.value = [...props.args[1].or]
  }
}
initCondition()

function resetCondition() {
  andCondition.value = []
  orCondition.value = []
}

function addCondition(type: 'and' | 'or') {
  if (type === 'and') {
    andCondition.value.push({
      property: '',
      operation: '',
      value: '',
      operationOptions: [],
      type: '',
    })
  }
  else {
    orCondition.value.push({
      property: '',
      operation: '',
      value: '',
      operationOptions: [],
      type: '',
    })
  }
}
function removeCondition(type: 'and' | 'or', index: number) {
  if (type === 'and') {
    andCondition.value.splice(index, 1)
  }
  else {
    orCondition.value.splice(index, 1)
  }
}

function handleOperationChange(item: Condition) {
  if (item.operation === SIGN_ENUM.EMPTY || item.operation === SIGN_ENUM.NOT_EMPTY) {
    item.value = ''
  }
}
/**
 * 操作符是“为空” 或 “非空”时，隐藏输入框，并清空输入框的值
 */
function showValInput(item: Condition) {
  if (item.operation === SIGN_ENUM.NOT_EMPTY || item.operation === SIGN_ENUM.EMPTY) {
    return false
  }
  else {
    return true
  }
}

// 组件返回
async function resolve() {
  if (!andCondition.value.length && !orCondition.value.length) {
    ElMessage.warning('请至少添加一个筛选条件')
    return
  }
  const condition = {
    and: unref(andCondition),
    or: unref(orCondition),
  }
  props.resolve({
    status: 'ok',
    data: condition,
  })
}
function reset() {
  props.resolve({
    status: 'reset',
  })
}

function handleClose() {
  props.resolve({
    status: 'cancel',
  })
}
</script>

<template>
  <ElConfigProvider :locale="zhCn">
    <ElDialog
      v-model="dialogOverflowVisible"
      title="高级搜索"
      width="66%"
      draggable
      :close-on-click-modal="false"
      style="border-radius: 6px;"
      overflow
      @closed="handleClose"
    >
      <template #footer>
        <div>
          <ElRow :gutter="10" class="condition-container">
            <ElCol :span="4" class="title">
              <span>满足以下所有条件</span>
            </ElCol>
            <ElCol :span="20">
              <ElRow v-for="(c, index) of andCondition" :gutter="10" class="condition">
                <ElCol :span="5">
                  <ElSelect v-model="c.property" placeholder="请选择筛选字段" @change="handleKeySelectChange($event, c)">
                    <ElOption v-for="item in keySelectList" :key="item.value" :label="item.label" :value="item.value" />
                  </ElSelect>
                </ElCol>
                <ElCol :span="3">
                  <ElSelect v-if="c.property && c.operationOptions" v-model="c.operation" placeholder="请选择关系" @change="handleOperationChange(c)">
                    <ElOption v-for="item in c.operationOptions" :key="item.value" :label="item.label" :value="item.value" />
                  </ElSelect>
                </ElCol>
                <ElCol v-show="showValInput(c)" :span="12">
                  <template v-if="!signForNoVal.includes(c.operation)">
                    <ElInput v-if="c.type === 'input'" v-model="c.value" placeholder="请输入搜索值" />
                    <ElInputNumber v-else-if="c.type === 'number'" v-model="c.value" :min="0" :max="10000" label="label" />
                    <ElSelect v-else-if="c.type === 'select'" v-model="c.value" placeholder="请输入搜索值">
                      <ElOption v-for="item in getFieldOptions(c.property)" :key="item.label" :label="item.label" :value="item.value" />
                    </ElSelect>
                    <ElDatePicker
                      v-else-if="c.type === 'date'" v-model="c.value" type="daterange" ange-separator="至"
                      start-placeholder="开始日期"
                      style="width:94%;"
                      end-placeholder="结束日期"
                      value-format="x"
                    />
                    <OpRegionSelect v-else-if="c.type === 'region'" v-model="c.value" :level="getLevel(c.property)" />
                  </template>
                </ElCol>
                <ElCol :span="2" class="button">
                  <ElButton type="danger" size="small" :icon="Minus" circle @click="removeCondition('and', index)" />
                </ElCol>
              </ElRow>
              <ElRow :gutter="10">
                <div @click="addCondition('and')">
                  <ElButton text type="primary">
                    添加筛选条件
                    <ElIcon style="margin-left: 4px;">
                      <CirclePlusFilled />
                    </ElIcon>
                  </ElButton>
                </div>
              </ElRow>
            </ElCol>
          </ElRow>
          <ElRow :gutter="10" class="condition-container">
            <ElCol :span="4" style="text-align: left;" class="title">
              <span>满足以下任一条件</span>
            </ElCol>
            <ElCol :span="20">
              <ElRow v-for="(c, index) of orCondition" :gutter="10" class="condition">
                <ElCol :span="6">
                  <ElSelect v-model="c.property" placeholder="请选择筛选字段" @change="handleKeySelectChange($event, c)">
                    <ElOption v-for="item in keySelectList" :key="item.value" :label="item.label" :value="item.value" />
                  </ElSelect>
                </ElCol>
                <ElCol :span="4">
                  <ElSelect v-if="c.property && c.operationOptions" v-model="c.operation" placeholder="请选择关系" @change="handleOperationChange(c)">
                    <ElOption v-for="item in c.operationOptions" :key="item.value" :label="item.label" :value="item.value" />
                  </ElSelect>
                </ElCol>
                <!-- 为空和非空时隐藏 -->
                <ElCol v-show="showValInput(c)" :span="10">
                  <template v-if="!signForNoVal.includes(c.operation)">
                    <ElInput v-if="c.type === 'input'" v-model="c.value" placeholder="请输入搜索值" clearable />
                    <ElInputNumber v-else-if="c.type === 'number'" v-model="c.value" :min="0" :max="10000" label="label" clearable />
                    <ElSelect v-else-if="c.type === 'select'" v-model="c.value" placeholder="请输入搜索值" clearable>
                      <ElOption v-for="item in getFieldOptions(c.property)" :key="item.label" :label="item.label" :value="item.value" />
                    </ElSelect>
                    <ElDatePicker
                      v-else-if="c.type === 'date'"
                      v-model="c.value"
                      clearable style="width:94%;" type="daterange" ange-separator="至"
                      start-placeholder="开始日期"
                      end-placeholder="结束日期"
                      value-format="x"
                    />
                    <OpRegionSelect v-else-if="c.type === 'region'" v-model="c.value" />
                  </template>
                </ElCol>
                <ElCol :span="2" class="button">
                  <ElButton type="danger" size="small" :icon="Minus" circle @click="removeCondition('or', index)" />
                </ElCol>
              </ElRow>
              <ElRow :gutter="10">
                <div @click="addCondition('or')">
                  <ElButton text type="primary">
                    添加筛选条件
                    <ElIcon style="margin-left: 4px;">
                      <CirclePlusFilled />
                    </ElIcon>
                  </ElButton>
                </div>
              </ElRow>
            </ElCol>
          </ElRow>
        </div>
        <div>
        <!-- TODO: 这里后续做方案存储处理 -->
        </div>
        <div class="dialog-footer">
          <ElButton @click="reset()">
            清除
          </ElButton>
          <ElButton type="primary" plain @click="resetCondition">
            重置
          </ElButton>
          <ElButton type="primary" plain @click="resolve()">
            确定
          </ElButton>
        </div>
      </template>
    </ElDialog>
  </ElConfigProvider>
</template>

<style lang="postcss" scoped>
.condition-container {
  font-size: 14px;
  margin-bottom: 12px;
  .title {
    text-align: left;
    margin-top: 6px;
  }
  .button {
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .condition {
    margin-bottom: 6px;
  }
}
.dialog-footer {
  text-align: center;
}
</style>
