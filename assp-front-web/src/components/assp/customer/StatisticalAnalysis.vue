<template>
  <el-tabs v-model="activeName" @tab-click="handleClick">
    <el-tab-pane label="客户信息统计汇总表" name="1">
      <CustomerInformation />
    </el-tab-pane>
    <el-tab-pane label="客户成交率分析" name="2"
      ><CustomerTurnoverRate
    /></el-tab-pane>
    <el-tab-pane label="空白市场下样率" name="3"
      ><SampleRateInBlankMarket
    /></el-tab-pane>
    <el-tab-pane label="渠道来源分析" name="4"
      ><ChannelSourceAnalysis
    /></el-tab-pane>
    <el-tab-pane label="经营品类占比" name="5"
      ><ProportionOfBusinessCategory
    /></el-tab-pane>
    <!-- 二维码 -->
    <InvestPopularizeManageQrCode></InvestPopularizeManageQrCode>
  </el-tabs>
</template>

<script>
import CustomerInformation from "@/components/assp/customer/statisticsModular/CustomerInformation.vue";
import CustomerTurnoverRate from "@/components/assp/customer/statisticsModular/CustomerTurnoverRate.vue";
import SampleRateInBlankMarket from "@/components/assp/customer/statisticsModular/SampleRateInBlankMarket.vue";
import ChannelSourceAnalysis from "@/components/assp/customer/statisticsModular/ChannelSourceAnalysis.vue";
import ProportionOfBusinessCategory from "@/components/assp/customer/statisticsModular/ProportionOfBusinessCategory.vue";
import InvestPopularizeManageQrCode from "@/components/assp/customer/InvestPopularizeManageQrCode.vue";
export default {
  name: "StatisticalAnalysis",
  components: {
    CustomerInformation,
    CustomerTurnoverRate,
    SampleRateInBlankMarket,
    ChannelSourceAnalysis,
    ProportionOfBusinessCategory,
    InvestPopularizeManageQrCode
  },
  data() {
    return {
      activeName: "1"
    };
  },
  methods: {
    handleClick() {}
  }
};
</script>

<style scoped></style>
