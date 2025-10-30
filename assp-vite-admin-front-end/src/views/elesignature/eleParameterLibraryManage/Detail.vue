<script lang="ts" setup>
import { Back, Edit, Plus } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { OpColumn, OpFormItemWrap, OpTable } from '@oppein/vue-component-plus'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAddParamsDialog } from './components/AddParamsDialog'
import { useEleParameterLibraryManageForm, useEleParameterLibraryManagePermission } from './composables'
import useElesignData from '/@/views/elesignature/hooks/elesignData'
const { openDetailDialog } = useAddParamsDialog()

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'EleParameterLibraryManageDetail',
})

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})
const { paramsTypeList, getListName } = useElesignData()

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

const router = useRouter()
const route = useRoute()

// 自适应高度
const formCard = ref<any>(null)
const { adaptHeight } = useAdaptHeight(formCard as any, 140)

// 业务字段
const activeName = ref(['基本信息', '参数库信息'])
const header = ref([
  {
    label: '序号',
    value: 'index',
    width: 80,
    type: 'index',
  },
  {
    label: '参数名',
    value: 'paramsName',
  },
  {
    label: '参数编码',
    value: 'paramsCode',
  },
  {
    label: '参数字段类型',
    value: 'paramsType',
    template: (h: any, props: any) => {
      const typeData = getListName(paramsTypeList.value, props.row.paramsType, 'value', 'label')
      return h('div', {}, typeData)
    },
  },
  {
    label: '绑定字段',
    value: 'mockVal',
  },
  {
    label: '是否禁用',
    value: 'forbid',
    template: (h, props) => {
      return props.row.forbid ? '是' : '否'
    },
  },
])
const tableData = ref({
  list: [],
  pageNo: 1,
  pageSize: 10,
  total: 0,
})
const currentList = computed(() => {
  const startIndex = (tableData.value.pageNo - 1) * tableData.value.pageSize
  const endIndex = tableData.value.pageNo * tableData.value.pageSize
  const list = formData.paramList.slice(startIndex, endIndex)
  return list
})

// 表单字段
const { formRef, formData, belongMarketClassifyOptions, typeOptions, handleSave, handleCreate, getDetailData } =
  useEleParameterLibraryManageForm()
const { permission, rules } = useEleParameterLibraryManagePermission(formData)
const { templateTypeList } = useElesignData()

function handleBack() {
  router.back()
}

async function handleSubmit() {
  let valid = false
  if (props.type === 'add') {
    valid = await handleCreate()
  } else {
    valid = await handleSave()
  }
  if (!valid) {
    return
  }
  // FIXME: 跳转到列表页，根据需求需要自行调整,如果是弹窗则不需要这行代码，直接关闭弹窗即可
  router.replace({ name: 'EleParameterLibraryManageList' })
}
async function handleAdd() {
  // FIXME: 根据需求需要自行调整跳转逻辑
  const res = await openDetailDialog('add')
  formData.paramList.push(res)
}

onMounted(() => {
  if (route.query.id) {
    getDetailData(route.query.id as string)
  }
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2 font-bold"></div>
        </el-col>
        <el-col class="text-right" :span="18">
          <el-button v-if="type === 'add'" :icon="Plus" type="primary" @click="handleSubmit">提交</el-button>
          <el-button v-else-if="type === 'edit'" :icon="Edit" type="primary" @click="handleSubmit">保存</el-button>
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar class="pr-4">
      <el-form
        ref="formRef"
        class="overflow-x-hidden"
        :disabled="!editable"
        label-width="auto"
        :model="formData"
        :rules="rules"
        status-icon
        :validate-on-rule-change="editable"
      >
        <el-collapse v-model="activeName" class="mb-3">
          <el-collapse-item :name="`基本信息`" :title="`基本信息`">
            <el-row :gutter="20">
              <op-form-item-wrap label="所属事业部" :permission="permission.belongMarketClassify" prop="belongMarketClassify">
                <el-select v-model="formData.belongMarketClassify" clearable placeholder="请选择所属事业部" style="width: 100%">
                  <el-option
                    v-for="item of belongMarketClassifyOptions"
                    :key="String(item.value)"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </op-form-item-wrap>
              <op-form-item-wrap label="模板类型" :permission="permission.type" prop="type">
                <el-select v-model="formData.type" clearable placeholder="请选择模板类型" style="width: 100%">
                  <el-option v-for="item of typeOptions" :key="String(item.value)" :label="item.label" :value="item.value" />
                </el-select>
              </op-form-item-wrap>
            </el-row>
          </el-collapse-item>
          <el-collapse-item :name="`参数库信息`" :title="`参数库信息`">
            <el-row class="flex justify-end w-full pr-4 pb-4" :gutter="20">
              <el-button :icon="Plus" plain size="small" type="primary" @click="handleAdd">添加</el-button>
            </el-row>
            <el-row :gutter="20">
              <op-table ref="opTableRef" :bottom-offset="200" :data="currentList">
                <op-column
                  v-for="column in header"
                  :key="column.value"
                  align="center"
                  :label="column.label"
                  :prop="column.value"
                  :template="column.template"
                  :type="column.type"
                  :width="column.width"
                />
                <op-column align="center" fixed="right" label="操作" width="120">
                  <template #default="scope">
                    <div class="my-1">
                      <el-popconfirm title="是否变更？" width="200px" @confirm="scope.row.forbid = Number(!scope.row.forbid)">
                        <template #reference>
                          <el-button plain size="small" type="danger">{{ scope.row.forbid ? '启用' : '禁用' }}</el-button>
                        </template>
                      </el-popconfirm>
                    </div>
                  </template>
                </op-column>
              </op-table>
              <div class="flex justify-end w-full pr-4">
                <el-pagination
                  v-model:current-page="tableData.pageNo"
                  v-model:page-size="tableData.pageSize"
                  background
                  class="mt-2"
                  layout="total, prev, pager, next, sizes"
                  :total="formData.paramList.length"
                />
              </div>
            </el-row>
          </el-collapse-item>
        </el-collapse>
      </el-form>
    </el-scrollbar>
  </el-card>
</template>
