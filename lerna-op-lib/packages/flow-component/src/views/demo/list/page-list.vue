<script>
import { onMounted, reactive, ref } from 'vue-demi'

export default {
  props: {
    request: Function,
    params: Object,
    tableHeader: Array,
  },
  setup(props) {
    const loading = ref(false)
    const tableData = ref([])
    const tableHeader = ref([])
    const pageInfo = reactive({
      pageNo: 1,
      pageSize: 20,
      total: 0,
    })

    onMounted(() => fetchData())

    function handleCurrentChange(current) {
      console.log(current)
      pageInfo.pageNo = current
      fetchData()
    }
    function handleSizeChange(size) {
      pageInfo.pageSize = size
      fetchData()
    }

    async function fetchData(option = {}) {
      loading.value = true
      const _p = Object.assign(props.params || {}, pageInfo)
      const _option = Object.assign(_p, option)
      const { records, total, pages } = await props.request(_option).finally(() => {
        loading.value = false
      })
      pageInfo.total = total
      pageInfo.pages = pages
      tableData.value = records
    }

    return {
      tableData,
      tableHeader,
      pageInfo,
      handleCurrentChange,
      handleSizeChange,
      loading,
      fetchData
    }
  },
}
</script>

<template>
  <div>
    <op-table :data="tableData" :loading="loading">
      <op-column
        v-for="column in tableHeader"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></op-column>
      <op-column label="操作" fixed="right" :width="100">
        <template slot-scope="scope">
          <slot :row="scope.row"></slot>
        </template>
      </op-column>
    </op-table>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="pageInfo.pageNo"
        :page-sizes="[20, 50, 100]"
        :page-size="pageInfo.pageSize"
        layout="total, sizes, prev, pager, next,jumper"
        :total="pageInfo.total"
      ></el-pagination>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
