<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="50%"
    height="60%"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <OpTable :data="data" max-height="800px">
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
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn } from '@/components/common/TableWrap'
import { getLabelInOptions } from '@/helper/tool'
import { reconcilationTypeList, transferPayStatusList, ompensateTypeList } from '../config.js'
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
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialogVisible: true,
      tableHeader: [
        { name: '序号', key: '', width: 50, type: 'index', fixed: 'left' },
        { name: '子商户号', key: 'subMerchantNo', width: 160 },
        {
          name: '分账金额',
          key: 'amount',
          width: 160,
          template: (h, props) => {
            let value = (props.row.amount / 100).toFixed(2)
            return h('span', value)
          },
        },
        { name: '分账订单描述', key: 'subOrderDesc', width: 160 },
        { name: '结算商户号', key: 'settleMerchantNo', width: 160 },
        { name: '结算银行卡号', key: 'settleBankCardNo', width: 160 },
      ],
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
