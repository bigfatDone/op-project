<script lang="ts" setup>
import { OpColumn, OpTable } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { useRoute } from 'vue-router'
import { operateRecordList } from '../api'
import { operateItemList } from '../constract/dic'
defineOptions({
  name: 'HistoryRecord',
})
const route = useRoute()

const loading = ref(false)
const tableData = ref([])

// 搜索逻辑
const pageParams = ref({
  pageSize: 200,
  pageNo: 1,
  total: 0,
})
const optionsList = ref({
  operateItemList,
})

function search() {
  const params: any = {
    pageNo: pageParams.value.pageNo,
    pageSize: pageParams.value.pageSize,
  }
  if (route.name == 'groupInvestmentCustomerDetail') {
    // 客户管理操作
    params.dealerId = route.query.id
  } else {
    // 意向客户操作
    params.businessId = route.query.id
  }
  loading.value = true
  operateRecordList(params)
    .then((res: any) => {
      tableData.value = res.data
    })
    .finally(() => {
      loading.value = false
    })
}
function transformName(val: any) {
  const peek = optionsList.value.operateItemList.find((item) => {
    return item.value === val
  })
  return peek ? peek.label : val
}
onMounted(async () => {
  search()
})
</script>
<template>
  <div v-loading="loading">
    <div style="margin-top: 15px">
      <op-table v-loading="loading" :data="tableData" :max-height="650" style="width: 800px">
        <op-column align="center" label="序号" type="index" width="80" />
        <op-column align="center" label="操作事项" prop="operateItem">
          <template #default="scope">
            <span>
              {{ transformName(scope.row.operateItem) }}
            </span>
          </template>
        </op-column>
        <op-column align="center" label="操作人" prop="operator" />
        <op-column align="center" label="操作时间" prop="createDt">
          <template #default="scope">
            <span>
              {{ dayjs(scope.row.createDt).format('YYYY-MM-DD HH:mm:ss') }}
            </span>
          </template>
        </op-column>
      </op-table>
    </div>
  </div>
</template>
<style lang="scss" scoped></style>
