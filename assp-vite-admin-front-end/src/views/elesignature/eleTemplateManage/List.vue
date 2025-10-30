<script setup lang="tsx">
import { Plus, Refresh, Search } from '@element-plus/icons-vue'
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { changeStatusEleTemplateManage, deleteEleTemplateManage } from './api'
import { useHistoryDialog } from './components/HistoryDialog'
import { useEleTemplateManageForm, useEleTemplateManageTable } from './composables'
import { useUcPermissionWithAppCode } from '/@/composables/useUcPermissionWithAppCode.ts'
const { openHistoryDialog } = useHistoryDialog()

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'EleTemplateManageList',
})

const router = useRouter()
useUcPermissionWithAppCode('ASSP')

const { searchConfig } = useEleTemplateManageForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination } = useEleTemplateManageTable()

const opTableRef = ref()

const searchOption = searchConfig.value.map((x) => x.property)
// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(searchConfig, searchOption, {
  componentId: tableId,
})
async function handleAdvanceSearch() {
  const res = await getAdvanceParams()
  if (res.status) {
    search(res.data)
  }
}

async function handleSearch() {
  const { data: params } = await getSimpleParams()
  search(params)
}

async function handleReset() {
  resetParams()
  handleSearch()
}

// 新增
async function handleAdd() {
  // FIXME: 根据需求需要自行调整跳转逻辑
  router.push({
    name: 'EleTemplateManageDetail',
    params: {
      type: 'add',
    },
  })
}

async function handleEdit(row: any) {
  // FIXME: 根据需求需要自行调整跳转逻辑
  router.push({
    name: 'EleTemplateManageDetail',
    query: {
      id: row.id,
    },
    params: {
      type: 'edit',
    },
  })
}

async function handleDelete(row: any) {
  const res = await deleteEleTemplateManage({ id: row.id })
  if (res.status) {
    ElMessage.success('删除成功')
    handleSearch()
  } else {
    ElMessage(res.message)
  }
}

async function handleView(row: any) {
  // FIXME: 根据需求需要自行调整跳转逻辑
  router.push({
    name: 'EleTemplateManageDetail',
    query: {
      id: row.id,
    },
    params: {
      type: 'view',
    },
  })
}
async function handleStatus(row: { id: string; status: 'ACTIVATED' | 'DISABLE' }) {
  const res = await changeStatusEleTemplateManage({
    id: row.id,
    status: row.status === 'ACTIVATED' ? 'DISABLE' : 'ACTIVATED',
  })
  if (res.status) {
    ElMessage.success(`您已成功${row.status === 'ACTIVATED' ? '禁用' : '启用'}该模板！`)
    row.status = row.status === 'ACTIVATED' ? 'DISABLE' : 'ACTIVATED'
  }
}
async function handleHistoryDialog(row: any) {
  const res = await openHistoryDialog(row.businessKey)
  if (res.status) {
    handleView(res.status)
  }
}

onMounted(() => {
  handleSearch()
})
</script>

<template>
  <div class="base-table">
    <el-card class="search-area" shadow="hover">
      <el-row :gutter="10">
        <simple-condition />
        <div class="search-button-area">
          <el-button :icon="Search" plain type="primary" @click="handleSearch">搜索</el-button>
          <advance-button class="mx-2" @click="handleAdvanceSearch" />
          <el-button :icon="Refresh" plain @click="handleReset">重置</el-button>
        </div>
      </el-row>
    </el-card>
    <el-card class="table-area" shadow="hover">
      <template #header>
        <el-row class="w-full" :gutter="10">
          <el-col :span="6">
            <div class="ml-2 mt-2"></div>
          </el-col>
          <el-col class="text-right" :span="18">
            <el-button v-permissions:ASSP="'createEleTemplateManage'" :icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
            <op-table-header-config class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
          </el-col>
        </el-row>
      </template>
      <op-table ref="opTableRef" :bottom-offset="100" :data="data" :loading="loading" :table-id="tableId">
        <op-column
          v-for="column in header"
          :key="column.prop"
          align="center"
          :label="column.label"
          :prop="column.prop"
          :template="column.template"
          :type="column.type"
          :width="column.width"
        />
        <op-column fixed="right" header-align="center" label="操作" width="240">
          <template #default="scope">
            <div class="my-1 bg-white">
              <el-button v-permissions:ASSP="'editEleTemplateManage'" plain size="small" type="primary" @click="handleEdit(scope.row)">
                编辑
              </el-button>
              <el-popconfirm
                v-if="scope.row.status === 'ACTIVATED'"
                title="是否需要禁用该条模板，禁用后不可使用！"
                width="200px"
                @confirm="handleStatus(scope.row)"
              >
                <template #reference>
                  <el-button v-permissions:ASSP="'disableEleTemplateManage'" size="small">禁用</el-button>
                </template>
              </el-popconfirm>
              <el-popconfirm
                v-else-if="scope.row.status === 'DISABLE'"
                title="是否需要启动该条模板，启用后可进行使用！"
                width="200px"
                @confirm="handleStatus(scope.row)"
              >
                <template #reference>
                  <el-button v-permissions:ASSP="'activatedEleTemplateManage'" size="small">启用</el-button>
                </template>
              </el-popconfirm>
              <el-popconfirm
                v-else-if="scope.row.status === 'DRAFT'"
                title="确定删除该数据吗？"
                width="200px"
                @confirm="handleDelete(scope.row)"
              >
                <template #reference>
                  <el-button v-permissions:ASSP="'deleteEleTemplateManage'" plain size="small" type="danger">删除</el-button>
                </template>
              </el-popconfirm>
              <el-button v-if="scope.row.status != 'DRAFT'" size="small" @click="handleHistoryDialog(scope.row)">历史版本</el-button>
            </div>
          </template>
        </op-column>
      </op-table>
      <div class="flex justify-end">
        <el-pagination
          v-model:current-page="pagination.pageNo"
          v-model:page-size="pagination.pageSize"
          background
          class="mt-2"
          layout="total, prev, pager, next, sizes"
          :total="total"
          @change="paginationSearch"
        />
      </div>
    </el-card>
  </div>
</template>
