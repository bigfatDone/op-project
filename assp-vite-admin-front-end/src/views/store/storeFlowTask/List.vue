<script setup lang="tsx">
import { Download, Refresh, Search } from '@element-plus/icons-vue'
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { ElLoading } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStoreStoreFlowTaskForm, useStoreStoreFlowTaskTable } from './composables'
import { downloadBlob } from '/@/hooks/downloadExcel.ts'
import { useUserStore } from '/@/store/modules/user.ts'
import { exportExcel } from '/@/views/store/storeFlowTask/api.ts'
import { useStoreStoreFormConfigForm } from '/@/views/store/storeFormConfig/composables'

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'StoreStoreFlowTaskList',
})

const router = useRouter()

const { searchConfig } = useStoreStoreFlowTaskForm()
const { belongMarketClassifyOptions } = useStoreStoreFormConfigForm()
const { header, data, tableId, search, paginationSearch, getParams, total, loading, pagination } = useStoreStoreFlowTaskTable()
const { userInfo } = useUserStore()
const opTableRef = ref()

// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(
  searchConfig,
  ['belong_market_classify', 'processType', 'status', 'startTime', 'name', 'id'],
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
}

function handleDeal(row: any) {
  console.log(row)
  router.push({
    name: 'StoreFlowTaskDetail',
    query: {
      taskId: row.groupTaskId,
      groupNodeId: row.groupNodeId,
      name: row.name,
    },
    params: {
      type: 'edit',
    },
  })
}

function handleView(row: any) {
  router.push({
    name: 'StoreFlowTaskDetail',
    query: {
      instId: row.id,
      groupNodeId: row.groupNodeId,
      name: row.name,
    },
    params: {
      type: 'view',
    },
  })
}

async function handleExport() {
  const data = getParams()

  const option = {
    rolePlatformType: 'OPUC',
    ...data,
    exportFileName: '门店流程申请单',
    exportSheets: [
      {
        sheetName: '门店流程申请单',
        headers: [
          {
            headerName: '标题',
            field: 'name',
          },
          {
            headerName: '流程编号',
            field: 'id',
          },
          {
            headerName: '店面编码',
            field: 'dyfo_shop_process_info.shop_no',
          },
          {
            headerName: '店面名称',
            field: 'dyfo_shop_process_info.shop_name',
          },
          {
            headerName: '商场组织编码',
            field: 'dyfo_shop_process_info.org_no',
          },
          {
            headerName: '商场名称',
            field: 'dyfo_shop_process_info.org_name',
          },
          {
            headerName: '流程类型',
            field: 'dyfo_shop_process_info.process_type_name',
          },
          {
            headerName: '流程状态',
            field: 'status',
            format: {
              type: 'DICT',
              enumFormat: [
                {
                  key: 'APPLYING',
                  value: '审批中',
                },
                {
                  key: 'REJECT',
                  value: '驳回',
                },
                {
                  key: 'ERROR',
                  value: '异常',
                },
                {
                  key: 'END',
                  value: '办结',
                },
                {
                  key: 'STOP',
                  value: '终止',
                },
                {
                  key: 'DELETED',
                  value: '已删除',
                },
              ],
            },
          },
          {
            headerName: '所属营销线',
            field: 'dyfo_shop_process_info.belong_market_classify_name',
          },
          {
            headerName: '所属经销部',
            field: 'dyfo_shop_process_info.belong_classify_sales_name',
          },
          {
            headerName: '所属线别',
            field: 'dyfo_shop_process_info.belong_classify_name',
          },
          {
            headerName: '市场级别',
            field: 'dyfo_shop_process_info.market_rank',
          },
          {
            headerName: '当前节点',
            field: 'groupTaskName',
          },
          {
            headerName: '当前节点审核人',
            field: 'groupUserName',
          },
          {
            headerName: '申请人',
            field: 'starterUserName',
          },
          {
            headerName: '申请时间',
            field: 'startTime',
            format: {
              type: 'TIME',
              timeFormat: 'yyyy-MM-dd HH:mm:ss',
            },
          },
        ],
      },
    ],
  }
  if (option.formTableParam[0].selectFieldList[0].value.length === 0) {
    option.formTableParam[0].selectFieldList[0].value = belongMarketClassifyOptions.value.map((_) => _.value) as string[]
  }

  const _loading = ElLoading.service({
    lock: true,
    text: '正在导出，请稍后...',
    background: 'rgba(0, 0, 0, 0.1)',
  })
  const res = await exportExcel(option).finally(() => {
    _loading.close()
  })
  console.log(res)
  downloadBlob(res as any, `门店流程申请单_${dayjs().format('YYYY-MM-DD-HH-mm-ss')}.xlsx`)
}

const isShowDealBtn = (row: any) => {
  return userInfo && row.groupUserId === userInfo.id && !['STOP', 'END'].includes(row.status)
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
            <el-button :icon="Download" @click="handleExport">导出</el-button>
            <op-table-header-config class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
          </el-col>
        </el-row>
      </template>
      <op-table ref="opTableRef" :bottom-offset="100" :data="data" :loading="loading" :table-id="tableId">
        <op-column
          v-for="column in header"
          :key="column.property"
          align="center"
          :label="column.label"
          :prop="column.property"
          :type="column.type"
          :width="column.width"
        />
        <op-column fixed="right" header-align="center" label="操作" width="160">
          <template #default="scope">
            <div class="my-1">
              <el-button v-if="isShowDealBtn(scope.row)" plain size="small" type="primary" @click="handleDeal(scope.row)">处理</el-button>
              <el-button size="small" @click="handleView(scope.row)">查看</el-button>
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
