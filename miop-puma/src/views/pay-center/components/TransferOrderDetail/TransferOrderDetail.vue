<template>
  <div class="TransferOrderDetail">
    <el-descriptions title="订单详情">
      <el-descriptions-item label="应用码">ASSP</el-descriptions-item>
      <el-descriptions-item label="转账类型">转出</el-descriptions-item>
      <el-descriptions-item label="经销商id">1348856554</el-descriptions-item>
      <el-descriptions-item label="流程类型">
        <el-tag size="small">补贴</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="流程编码">1348856554</el-descriptions-item>
      <el-descriptions-item label="客户端">1348856554</el-descriptions-item>
      <el-descriptions-item label="设备">1348856554</el-descriptions-item>
      <el-descriptions-item label="转账描述信息">1348856554</el-descriptions-item>
      <el-descriptions-item label="联系地址">江苏省苏州市吴中区吴中大道 1188 号</el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<script lang="js">
export default {
  name: 'Transferorderdetail',

  components: {},

  mixins: [],

  props: {
    id: {
      type: String,
      default: '',
    },
  },

  data () {
    return {
      transferOrder:{},
    }
  },

  computed: {},

  watch: {},

  created () {},

  methods: {}
}
</script>
<style lang="less" scoped></style>
