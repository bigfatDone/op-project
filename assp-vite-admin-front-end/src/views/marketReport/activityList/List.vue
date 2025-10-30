<script setup lang="tsx">
import { Plus, Refresh, Search } from '@element-plus/icons-vue'
import { useTableSelection } from '@oppein-component-plus/hooks'
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig, SearchItemWrap } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMarketReportActivityListForm, useMarketReportActivityListTable } from './composables'
import * as marketReport from '/@/api/marketReport'

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'MarketReportActivityListList',
})

const router = useRouter()

const { searchConfig } = useMarketReportActivityListForm()
const {
  header,
  data,
  tableId,
  search,
  paginationSearch,
  total,
  loading,
  pagination,

  selection,
  classifyCodeOptions,
  typeOptions,
  processKeyOptions,
  onClassifyCodeChange,
  onTypeChange,
} = useMarketReportActivityListTable()

const opTableRef = ref()
const { selection: tableSelect, handleSelectionChange } = useTableSelection(opTableRef, 'id')

// 高级搜索
const { resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(searchConfig, ['activityName'], {
  componentId: tableId,
})

async function handleSearch() {
  const { data: params } = await getSimpleParams()
  search(params)
}

async function handleReset() {
  selection.value.classify_code = ''
  selection.value.type = ''
  selection.value.process_key = ''
  resetParams()
  handleSearch()
}

/*************** 页面按钮 */
// 新增
async function handleAdd() {
  // FIXME: 根据需求需要自行调整跳转逻辑
  router.push({
    name: 'MarketReportActivityListDetail',
    params: {
      type: 'add',
    },
  })
}

async function handleEdit(row: any) {
  // FIXME: 根据需求需要自行调整跳转逻辑
  router.push({
    name: 'MarketReportActivityListDetail',
    query: {
      id: row.id,
    },
    params: {
      type: 'edit',
    },
  })
}

async function handleDelete(row: any) {
  console.log('删除', row)
  ElMessage.success('删除成功')
  handleSearch()
}

async function handleView(row: any) {
  // FIXME: 根据需求需要自行调整跳转逻辑
  router.push({
    name: 'MarketReportActivityListDetail',
    query: {
      id: row.id,
    },
    params: {
      type: 'view',
    },
  })
}

async function batchOnline() {
  const ids = tableSelect.value.map((item: any) => item.id)
  const res = await marketReport.batchUpdateActivityColumn(ids, { status: 1 })
  if (res.state) {
    ElMessage.success('批量上线成功')
    handleSearch()
  }
}

async function batchOffline() {
  const ids = tableSelect.value.map((item: any) => item.id)
  const res = await marketReport.batchUpdateActivityColumn(ids, { status: 0 })
  if (res.state) {
    ElMessage.success('批量下线成功')
    handleSearch()
  }
}

const canBatchDelete = computed(() => tableSelect.value.length > 0 && tableSelect.value.every((item: any) => item.processType !== '1'))
async function batchDelete() {
  console.log(tableSelect.value)
  console.log('批量删除')
}

/****************页面按钮 */

onMounted(() => {
  setTimeout(() => {
    handleSearch()
  }, 300)
})
</script>

<template>
  <div class="base-table">
    <el-card class="search-area" shadow="hover">
      <el-row :gutter="10">
        <search-item-wrap content="所属事业线">
          <el-select v-model="selection.classify_code" clearable placeholder="请选择所属事业线" @change="onClassifyCodeChange">
            <el-option v-for="item in classifyCodeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </search-item-wrap>
        <search-item-wrap content="填报类型">
          <el-select v-model="selection.type" clearable placeholder="请选择填报类型" @change="onTypeChange">
            <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </search-item-wrap>
        <search-item-wrap content="所属流程">
          <el-select v-model="selection.process_key" clearable placeholder="请选择所属流程">
            <el-option v-for="item in processKeyOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </search-item-wrap>
        <simple-condition />
        <div class="search-button-area">
          <el-button :icon="Search" plain type="primary" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" plain @click="handleReset">重置</el-button>
        </div>
      </el-row>
    </el-card>
    <el-card class="table-area" shadow="hover">
      <template #header>
        <el-row class="w-full">
          <el-col :span="6">
            <div class="ml-2 mt-2 font-600">填报活动管理</div>
          </el-col>
          <el-col class="text-right" :span="18">
            <el-button v-permissions="'yxxbttb_batch_add'" :icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
            <el-button v-permissions="'yxxbttb_batch_online'" :icon="Plus" plain type="primary" @click="batchOnline">批量上线</el-button>
            <el-button v-permissions="'yxxbttb_batch_offline'" :icon="Plus" plain type="primary" @click="batchOffline">批量下线</el-button>
            <el-button
              v-permissions="'yxxbttb_batch_del'"
              :disabled="!canBatchDelete"
              :icon="Plus"
              plain
              type="danger"
              @click="batchDelete"
            >
              批量删除
            </el-button>
            <op-table-header-config class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
          </el-col>
        </el-row>
      </template>
      <op-table
        ref="opTableRef"
        :bottom-offset="92"
        :data="data"
        :loading="loading"
        :table-id="tableId"
        @selection-change="handleSelectionChange"
      >
        <op-column align="center" fixed="left" type="selection" width="50" />
        <op-column
          v-for="column in header"
          :key="column.prop"
          align="center"
          :fixed="column.fixed"
          :label="column.label"
          :prop="column.prop"
          :template="column.template"
          :type="column.type"
          :width="column.width"
        />
        <op-column fixed="right" header-align="center" label="操作" width="200">
          <template #default="scope">
            <div class="my-1 bg-white">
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
