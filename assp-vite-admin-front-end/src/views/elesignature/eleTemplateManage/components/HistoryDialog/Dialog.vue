<script setup lang="ts">
import { Close, Plus } from '@element-plus/icons-vue'
import type { PromiseComponentProps } from '@oppein-component-plus/hooks/dist/index.d.mts'
import type { DialogResult, DialogType } from '@oppein/vue-component-plus'
import { OpColumn, OpDialog, OpTable } from '@oppein/vue-component-plus'
import { onMounted, reactive, ref, unref } from 'vue'
import { historyListEleTemplateManage } from '../../api'
import type { FormData } from '../../composables'

const props = defineProps<PromiseComponentProps<DialogResult<boolean>, [DialogType, FormData?]>>()
const visible = ref(true)
const tableId = 'eleTemplateManage_HistoryDialogTable'
const pagination = reactive({
  pageNo: 1,
  pageSize: 20,
})
const total = ref(0)
const loading = ref(false)
const header = ref([
  {
    label: '序号',
    width: 80,
    type: 'index',
  },
  {
    label: '模板名称',
    prop: 'name',
  },
  {
    label: '版本号',
    prop: 'version',
  },
  {
    label: '更新时间',
    prop: 'lastUpdateDt',
    type: 'date',
  },
])

const data = ref<any[]>([])

onMounted(() => {
  // getHistoryList(props.args[0])
  search()
})

async function getRecords() {
  loading.value = true
  const params = {
    ...unref({ businessKey: props.args[0] }),
    ...unref(pagination),
  }
  const res = await historyListEleTemplateManage(params).finally(() => {
    loading.value = false
  })
  if (res.status) {
    data.value = res.data.records
    total.value = res.data.total
  }
}
async function search() {
  await getRecords()
}
async function paginationSearch(currentPage: number, pageSize: number) {
  pagination.pageNo = currentPage
  pagination.pageSize = pageSize
  await getRecords()
}

function close() {
  visible.value = false
  props.resolve({
    status: false,
  })
}
function handleView(row: any) {
  props.resolve({
    status: row,
  })
}
</script>

<template>
  <op-dialog v-model="visible" :close-on-click-modal="false" :show-arrow="false" title="历史版本" @closed="close">
    <template #default="{ dialogSize }">
      <div :style="{ maxHeight: dialogSize.contentHeight }">
        <el-scrollbar :max-height="dialogSize.contentHeight">
          <op-table ref="opTableRef" class="opTable" :data="data" :loading="loading" :table-id="tableId">
            <op-column
              v-for="column in header"
              :key="column.prop"
              align="center"
              :label="column.label"
              :prop="column.prop"
              :type="column.type"
              :width="column.width"
            />
            <op-column fixed="right" header-align="center" label="操作" width="80">
              <template #default="scope">
                <div class="my-1 bg-white">
                  <el-button plain size="small" type="primary" @click="handleView(scope.row)">查看</el-button>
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
        </el-scrollbar>
      </div>
    </template>
    <template #footer>
      <div class="text-center">
        <el-button :icon="Close" @click="close">取消</el-button>
        <el-button :icon="Plus" type="primary" @click="close">确认</el-button>
      </div>
    </template>
  </op-dialog>
</template>

<style lang="scss" scoped>
.opTable {
  height: unset !important;
  :deep(.el-table__inner-wrapper) {
    height: unset !important;
  }
}
</style>
