<template>
  <el-dialog
    title="查看日志"
    :visible.sync="dialogVisible"
    width="800px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <OpTable :data="tableData" :loading="loading" :maxHeight="400" :bottomOffset="0">
      <OpColumn
        v-for="column in tableHeader"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
    </OpTable>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next,jumper"
        :total="total"
      ></el-pagination>
    </div>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn } from '@/components/common/TableWrap'
import handleSearchSetup from '@/setup/views/handleSearch'
import unifySearchCenter from '@/api/unifySearchCenter'
export default {
  components: {
    OpTable,
    OpColumn,
  },
  props: {
    templateId: {
      type: String,
      default: '',
    },
  },
  setup(props) {
    const tableHeader = [
      {
        name: 'sql',
        key: 'sqlResult',
        showTooltip: true,
        tooltipTemplate: (h, props) => {
          return h('div', { style: { width: '500px' }, class: 'text-sm' }, props.row.sqlResult)
        },
      },
      { name: '执行时间', width: 160, key: 'createTime', type: 'date' },
    ]
    const searchSetup = handleSearchSetup(
      {
        bizSqlId: props.templateId,
      },
      unifySearchCenter.getLogsFromTemplate
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  data() {
    return {
      dialogVisible: true,
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
  },
}
</script>
