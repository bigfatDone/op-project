<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="75%"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <OpTable :data="data">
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
      <el-button @click="handleClose">返 回</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn } from '@/components/common/TableWrap'
import { getLabelInOptions } from '@/helper/tool'
import {
  reconcilationTypeList,
  transferPayStatusList,
  ompensateTypeList,
  flowStatusList,
  k3StatusList,
  settleStatusList,
  failTypeList,
} from '../config.js'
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
        {
          name: '对账类型',
          key: 'type',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.type, reconcilationTypeList)
            return h('span', value)
          },
        },
        {
          name: '失败类型',
          key: 'failType',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.failType, failTypeList)
            return h('span', value)
          },
        },
        { name: '转账订单id', key: 'orderId', width: 160 },
        { name: '业务订单号', key: 'businessOrderNo', width: 160 },
        { name: '流程id', key: 'processId', width: 160 },
        {
          name: '转账状态',
          key: 'transferStatus',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.transferStatus, transferPayStatusList)
            return h('span', value)
          },
        },
        {
          name: '流程状态',
          key: 'flowStatus',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.flowStatus, flowStatusList)
            return h('span', value)
          },
        },
        {
          name: 'k3状态',
          key: 'k3Status',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.k3Status, k3StatusList)
            return h('span', value)
          },
        },
        {
          name: '结算状态',
          key: 'settlementState',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.settlementState, settleStatusList)
            return h('span', value)
          },
        },
        {
          name: '补偿方式',
          key: 'compensateType',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.compensateType, ompensateTypeList)
            return h('span', value)
          },
        },
        { name: '备注', key: 'remark' },
        { name: '创建时间', key: 'createDt' },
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
