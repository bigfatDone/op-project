<script setup lang="ts">
import { Download, Files, Plus, Refresh, Search, Upload } from '@element-plus/icons-vue'
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig, smartQueryToObj } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { ElLoading } from 'element-plus'
import { ref } from 'vue'
import { useStoreManageForm, useStoreManageTable } from './composables'
import {
  STORE_CLOSE,
  STORE_DELETE,
  STORE_EDIT,
  STORE_IMPORT,
  STORE_RECOVERY,
  STORE_SEARCH,
  STORE_VIEW,
  exportLabels,
  templateLabels,
} from './composables/constant.ts'
import { useUcPermissionWithAppCode } from '/@/composables/useUcPermissionWithAppCode.ts'
import { downloadBlob, downloadFile } from '/@/hooks/downloadExcel.ts'
import { decorateRecordExport, physicalShopInfoExport, sampleExport } from '/@/views/store/storeManage/api.ts'
import ImportExcelDialog from '/@/views/store/storeManage/components/ImportExcelDialog.vue'
const { searchConfig } = useStoreManageForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination } = useStoreManageTable()

const opTableRef = ref()
const router = useRouter()
useUcPermissionWithAppCode('UCENTER')

// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(
  searchConfig,
  ['closed', 'belongClassify', 'shopType', 'searchKeyword', 'searchKeyword2'],
  {
    componentId: tableId,
  }
)

async function getObjectParams() {
  const _params = await getSimpleParams()
  console.log(_params)
  return smartQueryToObj(_params.data as any)
}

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
  console.log('新增')
  router.push({
    name: 'StoreAdd',
    query: {
      type: 'add',
      showManageRight: 1,
    },
  })
}

function handleEdit(row: any) {
  console.log('编辑', row)
  router.push({
    path: '/store/storeManage/storeDetail',
    query: {
      shopId: row.shopId,
      orgId: row.orgId,
      marketClassify: row.marketClassify,
      processType: row.processType,
      type: 'edit',
      showManageRight: 1,
    },
  })
}

async function handleDelete(row: any) {
  console.log('删除', row)
}

async function handleView(row: any) {
  console.log('查看', row)
  router.push({
    path: '/store/storeManage/storeDetail',
    query: {
      shopId: row.shopId,
      orgId: row.orgId,
      marketClassify: row.marketClassify,
      processType: row.processType,
      type: 'view',
      showManageRight: 1,
    },
  })
}
async function handleStatus(row: any) {
  router.push({
    name: 'StoreClosedStatusFlowForm',
    query: {
      shopId: row.shopId,
      orgId: row.orgId,
      marketClassify: row.marketClassify,
      processType: row.processType,
      type: 'view',
      showManageRight: 1,
    },
    params: {
      type: row.closed == 1 ? 'open' : 'close',
    },
  })
}
async function handleExport(command: string) {
  const quest: { [key: string]: any } = {
    STORE: physicalShopInfoExport,
    RECTIFY: decorateRecordExport,
    SAMPLE: sampleExport,
  }
  const option: { [key: string]: any } = await getObjectParams()
  option.belongClassifyId =
    (option.belongClassifyId && Array.isArray(option.form.belongClassifyId) && option.belongClassifyId.at(-1)) || null
  const _loading = ElLoading.service({
    lock: true,
    text: '正在导出，请稍候...',
    background: 'rgba(0, 0, 0, 0.1)',
  })
  const data = await quest[command](option).finally(() => _loading.close())
  downloadBlob(data, `${exportLabels[command as 'STORE' | 'RECTIFY' | 'SAMPLE']}信息_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`)
}

const importExcelDialogRef = ref()
async function handleImport(command: string) {
  importExcelDialogRef.value.show(command)
}

function handleDownload(command: string) {
  downloadFile(
    templateLabels[command as 'STORE' | 'RECTIFY' | 'SAMPLE'],
    `${exportLabels[command as 'STORE' | 'RECTIFY' | 'SAMPLE']}信息导入模板.xlsx`
  )
}
</script>

<template>
  <div class="base-table">
    <el-card v-permissions:UCENTER="STORE_SEARCH" class="search-area" shadow="hover">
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
            <el-button v-permissions:UCENTER="`STORE_ADD`" :icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
            <!--            <op-import-button class="mx-3" @import="handleImport" />-->
            <el-dropdown
              v-permissions:UCENTER="`STORE_IMPORT`"
              class="ml-3"
              placement="bottom-end"
              trigger="hover"
              @command="handleDownload"
            >
              <el-button :icon="Files">下载导入模板</el-button>
              <template #dropdown>
                <el-dropdown-menu class="mx-3" trigger="click">
                  <el-dropdown-item v-for="(label, key) in exportLabels" :key="key" :command="key">
                    下载{{ label }}导入模板
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-dropdown v-permissions:UCENTER="STORE_IMPORT" class="mx-3" placement="bottom-end" trigger="hover" @command="handleImport">
              <el-button :icon="Upload">导入</el-button>
              <template #dropdown>
                <el-dropdown-menu class="mx-3" trigger="click">
                  <el-dropdown-item v-for="(label, key) in exportLabels" :key="key" :command="key">导入{{ label }}信息</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-dropdown v-permissions:UCENTER="`STORE_EXPORT`" placement="bottom-end" trigger="hover" @command="handleExport">
              <el-button :icon="Download">导出</el-button>
              <template #dropdown>
                <el-dropdown-menu class="mx-3" trigger="click">
                  <el-dropdown-item v-for="(label, key) in exportLabels" :key="key" :command="key">导出{{ label }}信息</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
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
          :type="column.type"
          :width="column.width"
        />
        <op-column fixed="right" header-align="center" label="操作" width="280">
          <template #default="scope">
            <div class="my-1 bg-white">
              <el-button v-permissions:UCENTER="STORE_EDIT" plain size="small" type="primary" @click="handleEdit(scope.row)">
                编辑
              </el-button>
              <el-button v-permissions:UCENTER="STORE_VIEW" size="small" @click="handleView(scope.row)">查看</el-button>
              <el-button v-if="scope.row.closed == 1" v-permissions:UCENTER="STORE_RECOVERY" size="small" @click="handleStatus(scope.row)">
                恢复
              </el-button>
              <el-button v-else v-permissions:UCENTER="STORE_CLOSE" size="small" @click="handleStatus(scope.row)">关闭</el-button>
              <el-popconfirm
                v-permissions:UCENTER="STORE_DELETE"
                title="确定删除该数据吗？"
                width="200px"
                @confirm="handleDelete(scope.row)"
              >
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
    <import-excel-dialog ref="importExcelDialogRef" @refresh="search" />
  </div>
</template>
