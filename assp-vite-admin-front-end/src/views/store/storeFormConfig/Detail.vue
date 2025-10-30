<script lang="ts" setup>
import { Back, Edit } from '@element-plus/icons-vue'
import { useAdaptHeight, useDictData } from '@oppein-component-plus/hooks'
import { ElLoading, ElMessage } from 'element-plus'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { FieldItem } from './composables'
import { FieldData, useStoreStoreFormConfigForm } from './composables'
import { StoreBaseFormConfigUpdate } from '/@/views/store/storeFormConfig/api.ts'

defineOptions({
  name: 'StoreFormConfigDetail',
})

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
  isSystem: {
    type: Boolean,
    default: false,
  },
})

const route = useRoute()
const router = useRouter()

const isView = computed(() => props.type !== 'view')
const tableData = ref([[null, 0, 0, 0, 0, 0]])
const formName = ref('')
const detailData = ref<any>({})
const fieldData = ref<any>(FieldData[route.query.formType as string])
// 是否为管理员
const isAdmin = computed(() => {
  return true
})
const formData = ref<FieldItem[]>([])
const isSystemValue = ref(isAdmin.value || props.isSystem)
const { handleSave, getDetailData } = useStoreStoreFormConfigForm()

const fieldDataValue = computed(() => {
  const systemFields = formData.value.filter((_: any) => _.isSystem === isSystemValue.value)
  return systemFields.concat(formData.value.filter((_: any) => !_.isSystem))
})
// 自适应高度
const formCard = ref()
const { adaptHeight } = useAdaptHeight(formCard as any, 100)

function handleBack() {
  router.back()
}

// 更新权限
async function handleSubmit() {
  const _load = ElLoading.service({ text: '正在保存，请稍后...' })
  const { status, message } = await StoreBaseFormConfigUpdate({
    ...detailData.value,
    formConfigJson: JSON.stringify(formData.value),
  }).finally(async () => {
    _load.close()
  })
  if (!status) {
    ElMessage.error(message || '保存失败！')
  }
  return handleBack()
}

function updatePermissions(item: any, value: any, index: number, type: any) {
  // 根据 index 的值来更新权限
  if (index < 4) {
    if (value) {
      for (let i = 0; i < index; i++) {
        item[type[i]] = value
      }
      for (let i = index; i < 4; i++) {
        item[type[i]] = !value
      }
    } else {
      for (let i = index; i < 4; i++) {
        item[type[i - 1]] = value
      }
    }
  } else {
    if (value) {
      for (const [i, element] of type.entries()) {
        item[element] = i < index - 1 ? !value : value
      }
    } else {
      item[type[index - 1]] = value
    }
  }
}
function setPermissionSingle(value: any, row: any, index: number) {
  const type = ['read', 'write', 'required', 'none']
  const _i = fieldData.value.findIndex((_: any) => _.field === row.field)
  fieldData.value.forEach((item: any, i: number) => {
    if (i === _i) {
      updatePermissions(item, value, index, type)
    }
  })
}
function setPermission(value: any, index: number) {
  const type = ['read', 'write', 'required', 'none']
  // 获取需要更新的字段
  const filterField = formName.value
    ? fieldData.value.filter((item: any) => item.label.includes(formName.value)).map((item: any) => item.field)
    : fieldData.value.map((item: any) => item.field) // 如果formName没有值，默认是所有字段

  // 更新权限
  fieldData.value.forEach((item: any) => {
    const shouldUpdate = filterField.includes(item.field) && ((!isSystemValue.value && !item.isSystem) || isSystemValue.value)
    if (shouldUpdate) {
      if (item.children) {
        item.children.forEach((child: any) => {
          updatePermissions(child, value, index, type)
        })
      } else {
        updatePermissions(item, value, index, type)
      }
    }
  })
}
function getFieldData() {
  return formName.value ? fieldDataValue.value.filter((_: any) => !!_.label.includes(formName.value)) : fieldDataValue.value
}

function setRowStyle(row: any, rowIndex: number) {
  return {
    background: rowIndex % 2 === 0 ? '#f2f2f2' : '',
  }
}

function titleText(value: string) {
  switch (value) {
    case 'decorate_record': {
      return '整改信息'
    }
    case 'sample_info': {
      return '样品信息'
    }
    case 'shop_info': {
      return '门店基础信息'
    }
    default: {
      return ''
    }
  }
}

// 获取字典的key
function getKeys(data: FieldItem[]) {
  const keys: string[] = []
  data.forEach((item: any) => {
    if (item.children) {
      keys.push(...getKeys(item.children))
    } else {
      item.sourceKey && keys.push(`ROOT_${item.sourceKey}`)
    }
  })
  return keys
}

const fieldOptions = ref<any>({}) // 字段选项
const tableLoading = ref(false)
onMounted(async () => {
  if (route.query.id) {
    // 获取详情数据
    tableLoading.value = true
    detailData.value = await getDetailData().finally(() => {
      tableLoading.value = false
    })
    formData.value = detailData.value.formConfigJson
    // 获取字典数据
    const keys = getKeys(formData.value)
    const { getDictData } = useDictData(keys)
    fieldOptions.value = await getDictData(keys)
  }
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }" shadow="never">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2 font-bold">
            {{ $route.query.belongMarketClassifyName }} -
            {{ titleText($route.query.formType as string) }}
          </div>
        </el-col>
        <el-col class="text-right" :span="18">
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <div>
      <el-form :inline="true" label-width="auto" size="small" style="display: flex">
        <el-form-item label="字段名" style="margin-bottom: 0">
          <el-input v-model="formName" clearable placeholder="请输入字段中文名" />
        </el-form-item>
        <el-form-item label="配置系统字段" style="margin-bottom: 0; margin-left: 38px">
          <el-switch v-model="isSystemValue" :disabled="!isAdmin" />
        </el-form-item>
        <el-form-item v-if="!isView" label="" style="margin-bottom: 0; margin-left: auto">
          <el-button :icon="Edit" size="small" type="primary" @click="handleSubmit">保存</el-button>
        </el-form-item>
      </el-form>
    </div>
    <el-divider />

    <el-table border class="header-table" :data="tableData" style="width: 100%">
      <el-table-column
        v-for="(title, index) in ['表单字段', '是否只读', '是否编辑', '是否必填', '是否隐藏']"
        :key="index"
        align="center"
        :label="title"
        prop="id"
        :width="index === 0 ? 200 : 'auto'"
      >
        <template #default="{}">
          <div v-if="index > 0" class="flex">
            <el-button :disabled="isView" plain size="small" style="margin-left: 10px" type="primary" @click="setPermission(true, index)">
              全部开启
            </el-button>
            <el-button :disabled="isView" plain size="small" style="margin-left: 10px" type="primary" @click="setPermission(false, index)">
              全部关闭
            </el-button>
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" label="配置选项值" width="500"><div></div></el-table-column>
    </el-table>
    <el-table
      v-loading="tableLoading"
      border
      class="table-fields"
      :data="getFieldData()"
      default-expand-all
      height="calc(100vh - 400px)"
      highlight-current-row
      row-key="id"
      :row-style="setRowStyle"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
    >
      <el-table-column align="left" label="" prop="label" width="200">
        <template #default="{ row }">
          <span style="margin-right: 6px">{{ row.label }}</span>
          <el-tag v-if="row.isSystem" size="small" type="success">系统</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="center" label="" min-width="120" prop="read">
        <template #default="{ row, $index }">
          <template v-if="!row.children">
            <span class="permission-text">{{ row.read ? '是' : '否' }}</span>
            <el-switch v-model="row.read" :disabled="isView" @change="setPermissionSingle(row.read, $index, 1)" />
          </template>
        </template>
      </el-table-column>
      <el-table-column align="center" label="" min-width="120" prop="edit">
        <template #default="scope">
          <template v-if="!scope.row.children">
            <span class="permission-text">{{ scope.row.write ? '是' : '否' }}</span>
            <el-switch v-model="scope.row.write" :disabled="isView" @change="setPermissionSingle(scope.row.write, scope.$index, 2)" />
          </template>
        </template>
      </el-table-column>
      <el-table-column align="center" label="" min-width="120" prop="required">
        <template #default="scope">
          <template v-if="!scope.row.children">
            <span class="permission-text">{{ scope.row.required ? '是' : '否' }}</span>
            <el-switch v-model="scope.row.required" :disabled="isView" @change="setPermissionSingle(scope.row.required, scope.$index, 3)" />
          </template>
        </template>
      </el-table-column>
      <el-table-column align="center" label="" min-width="120" prop="none">
        <template #default="scope">
          <template v-if="!scope.row.children">
            <span class="permission-text">{{ scope.row.none ? '是' : '否' }}</span>
            <el-switch v-model="scope.row.none" :disabled="isView" @change="setPermissionSingle(scope.row.none, scope.row, 4)" />
          </template>
        </template>
      </el-table-column>
      <el-table-column align="center" label="" prop="option" width="500">
        <template #default="scope">
          <el-select
            v-if="scope.row.sourceKey"
            v-model="scope.row.option"
            :disabled="isView"
            multiple
            placeholder="请选择"
            size="small"
            style="width: 100%"
          >
            <el-option
              v-for="item in fieldOptions[`ROOT_${scope.row.sourceKey}`]"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <span v-else style="color: #999">/{{ scope.row.sourceKey }}</span>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<style lang="scss" scoped>
:deep(.table-fields thead) {
  display: none;
}
:deep(.el-table__row) {
  height: 0;
}
.permission-text {
  display: inline-block;
  width: 48px;
  font-size: 13px;
  color: #333;
  text-align: left;
}
</style>
