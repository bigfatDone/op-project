<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="1000px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <OpTable :data="tableData" :loading="loading">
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
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn } from '@/components/common/TableWrap'
import pointCenterApi from '@/api/pointCenter'
export default {
  components: {
    OpTable,
    OpColumn,
  },
  props: {
    title: {
      type: String,
      default: '',
    },
    data: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      dialogVisible: true,
      tableHeader: [
        { name: '充值时间', key: 'createDt', type: 'date' },
        { name: '充值操作人', key: 'creator' },
        { name: '充值积分数', key: 'rechargeScore' },
        { name: '充值前规则积分池的可发放积分总数', key: 'remainScoreBeforeRecharge' },
        { name: '充值前规则积分池的可发放积分总数', key: 'remainScoreAfterRecharge' },
        { name: '描述', key: 'description' },
      ],
      tableData: [],
    }
  },
  created() {
    this.getList()
  },
  methods: {
    getList() {
      pointCenterApi
        .addScoreRecoredPointsIssueRulePool({
          id: this.data.id,
        })
        .then((res) => {
          this.tableData = res
        })
    },
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
  },
}
</script>
