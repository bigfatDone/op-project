<script setup lang="tsx">
import { Refresh, Search } from '@element-plus/icons-vue'
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ref } from 'vue'
import { removeInstanceById } from '/@/api/taskCenter.ts'
import { useForm } from '/@/views/demo/todo/form.ts'
import { useTable } from '/@/views/demo/todo/table.ts'
import type { Task } from '/@/views/demo/todo/type.ts'

const { formConfig } = useForm()
console.log('formConfig', formConfig)
const { header, data, tableId, search, paginationSearch, total, loading, pagination } = useTable()
const opTableRef = ref()

// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(
  formConfig as any,
  ['proc_inst_id_'],
  {
    componentId: tableId,
  }
)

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
  console.log('重置')
}

// 新增
async function handleAdd() {
  console.log('新增')
}

async function handleEdit(row: any) {
  console.log('编辑', row)
}

async function handleDelete(row: any) {
  console.log('删除', row)
}

async function handleView(row: any) {
  console.log('查看', row)
  // taskCenterNavigateTo(row)
}
async function handleExport() {
  console.log('导出')
}
async function handleImport(file: any) {
  console.log('导入', file)
}

const isCanDelete = (row: Task) => {
  return (row.status == 'BACK' || row.instStatus == 'back' || row.instStatus == 'backToStart') && row.name.includes('经销商发起')
}

// 删除流程实例
async function deleteInstr(instId: string) {
  const confirm = await ElMessageBox.confirm('是否确定删除点将单?', '提示', {
    confirmButtonText: '是',
    cancelButtonText: '否',
    type: 'warning',
  })
  if (confirm === 'confirm') {
    const { status, data } = await removeInstanceById({ ids: instId })
    if (status && data.state) {
      await handleSearch()
      ElMessage.success('删除成功')
    } else {
      ElMessage.error('删除成功')
    }
  }
}

defineExpose({
  resetParams,
  handleAdvanceSearch,
  handleSearch,
  handleReset,
  handleAdd,
  handleEdit,
  handleDelete,
  handleView,
  handleExport,
  handleImport,
})
</script>

<template>
  <div class="base-table">
    <el-card class="search-area" shadow="hover">
      <el-row class="mb-2" :gutter="10">
        <simple-condition />
        <el-col :lg="8" :md="24" :sm="24" :xl="8" :xs="24">
          <div class="text-right lt-xl:mt-2">
            <el-button :icon="Search" plain type="primary" @click="handleSearch">搜索</el-button>
            <advance-button class="mx-2" @click="handleAdvanceSearch" />
            <el-button :icon="Refresh" plain @click="handleReset">重置</el-button>
          </div>
        </el-col>
      </el-row>
    </el-card>
    <el-card class="table-area" shadow="hover">
      <template #header>
        <div class="w-full flex">
          <op-table-header-config class="ml-auto" :table-id="tableId" :table-ref="opTableRef" />
        </div>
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
        <op-column fixed="right" header-align="center" label="操作" width="200">
          <template #default="scope">
            <el-button v-if="isCanDelete(scope.row)" plain size="small" type="danger" @click="deleteInstr(scope.row.procInstId)">
              删除
            </el-button>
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

<style lang="scss">
.base-table {
  .search-area {
    margin-bottom: 10px;
    .el-card__body {
      padding: 10px 14px 4px 14px;
    }
  }
  .table-area {
    .el-card__body {
      padding: 10px 14px 10px 14px;
    }
    .el-card__header {
      padding: 14px 14px 8px 14px;
      border-bottom: 0px;
    }
  }
}
</style>
