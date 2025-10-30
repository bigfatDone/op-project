<script setup lang="tsx">
import { OpAdvanceSearch, OpColumn, OpImportButton, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { onMounted, ref } from 'vue'
import { Download, Message, Plus, Refresh, Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { FormData } from './composables'
import { useMsgcenterMessageTemplateForm, useMsgcenterMessageTemplateTable } from './composables'

import { useDetailDialog } from './components/DetailDialog'
import { deleteMsgcenterMessageTemplate, getMessageTemplateById } from '/@/views/msgCenter/msgTemplate/api.ts'
const { openDetailDialog } = useDetailDialog()

const { searchConfig } = useMsgcenterMessageTemplateForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination } = useMsgcenterMessageTemplateTable()

const opTableRef = ref()

// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(searchConfig, ['sysPlatform'], {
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
  const { status } = await openDetailDialog('add')
  if (status) {
    handleSearch()
  }
}

async function handleEdit(row: FormData) {
  // FIXME: 根据需求需要自行调整跳转逻辑
  const { status, data } = await getMessageTemplateById(row?.id || '')
  if (!status) {
    return Message.error('获取消息模板详情失败')
  }
  if (!row.pushTypeList || row.pushTypeList.length === 0) {
    row.pushTypeList = [
      {
        channelType: '',
        pushType: '',
        channel: '',
        params: '',
        description: '',
        channelType_channel_pushType: [],
      },
    ]
  }
  const { status: status2 } = await openDetailDialog('edit', data)
  if (status2) {
    handleSearch()
  }
}

async function handleDelete(row: any) {
  const { status, message } = await deleteMsgcenterMessageTemplate({ messageTemplateIds: [row.id] })
  if (!status) {
    return ElMessage.error(message || '删除失败')
  }
  ElMessage.success('删除成功')
  handleSearch()
}

async function handleView(row: FormData) {
  if (!row.id) {
    return Message.error('数据异常，请刷新后重试')
  }
  const { status, data } = await getMessageTemplateById(row.id)
  if (!status) {
    return Message.error('获取消息模板详情失败')
  }
  openDetailDialog('view', row)
}
async function handleExport() {
  console.log('导出')
}
async function handleImport(file: any) {
  console.log('导入', file)
}

onMounted(() => {
  handleSearch()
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
        <el-row class="w-full" :gutter="10">
          <el-col :span="6">
            <div class="ml-2 mt-2"></div>
          </el-col>
          <el-col class="text-right" :span="18">
            <el-button :icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
            <!--            <op-import-button class="mx-3" @import="handleImport" />-->
            <!--            <el-button :icon="Download" @click="handleExport">导出</el-button>-->
            <op-table-header-config class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
          </el-col>
        </el-row>
      </template>
      <op-table ref="opTableRef" :bottom-offset="100" :data="data" :loading="loading" :table-id="tableId">
        <op-column
          v-for="column in header"
          :key="column.prop"
          :align="column.align || 'center'"
          :label="column.label"
          :prop="column.prop"
          :type="column.type"
          :width="column.width"
        />
        <op-column fixed="right" header-align="center" label="操作" width="200">
          <template #default="scope">
            <div class="my-1">
              <el-button plain size="small" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button size="small" @click="handleView(scope.row)">查看</el-button>
              <el-popconfirm title="确定删除该数据吗？" width="200px" @confirm="handleDelete(scope.row)">
                <template #reference>
                  <el-button plain size="small" type="danger">删除</el-button>
                </template>
              </el-popconfirm>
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

<style lang="postcss">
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
