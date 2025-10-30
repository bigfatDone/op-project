import { ref, computed } from "vue-demi";
export function customerDataTable() {
  const tableHeader = ref([
    {
      label: "序号",
      type: "index",
      width: 60,
      fixed: "left"
    },
    { prop: "channelName", label: "渠道" },
    { prop: "answerAnswerTimeInst", label: "答卷时间(安装节点)", type: "time" },
    { prop: "answerAnswerTimeUse", label: "答卷时间(使用节点)", type: "time" },
    { prop: "statYearMonth", label: "统计年月" },
    { prop: "belongMarketClassify", label: "所属事业线" },
    { prop: "belongMarketClassifyName", label: "所属事业线名称" },
    { prop: "marketLevel", label: "市场级别" },
    { prop: "belongClassifySalesName", label: "所属经销部" },
    { prop: "belongClassify", label: "线别" },
    { prop: "orgName", label: "商场名称" },
    { prop: "orgNo", label: "经销商编号" },
    { prop: "customerName", label: "客户姓名" },
    { prop: "customerPhone", label: "客户电话" },
    { prop: "guideName", label: "导购" },
    { prop: "designerName", label: "设计师" },
    { prop: "installerName", label: "安装" },
    { prop: "salesService", label: "销售服务" },
    { prop: "designService", label: "设计服务" },
    { prop: "deliveryService", label: "送货服务" },
    { prop: "installationService", label: "安装服务" },
    { prop: "afterSalesService", label: "售后服务" },
    {
      prop: "storeServiceFeedback",
      label: "门店服务意见或建议",
      showTooltip: true
    },
    {
      prop: "followUpAfterSalesFeedback",
      label: "追评及售后服务意见或建议",
      showTooltip: true
    },
    { prop: "consumerServiceScore", label: "消费者整体服务满意度" },
    { prop: "mainContractNo", label: "主合同号" },
    { prop: "brand", label: "品牌" },
    { prop: "category", label: "品类" },
    { prop: "province", label: "省" },
    { prop: "installOnce", label: "是否一次性完成安装" },
    { prop: "storeService", label: "门店服务" },
    { prop: "installed", label: "是否已安装" }
  ]);
  return {
    tableHeader
  };
}
