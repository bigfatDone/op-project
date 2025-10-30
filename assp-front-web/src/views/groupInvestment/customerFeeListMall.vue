<template>
  <div>
    <div class="btn">
      <el-button
        type="primary"
        size="mini"
        icon="el-icon-refresh"
        @click="search()"
      >
        刷新
      </el-button>
      <el-button size="mini" icon="el-icon-back" @click="goBack()">
        返回
      </el-button>
    </div>
    <div style="margin-top: 15px;">
      <op-table :data="tableData" v-loading="loading">
        <op-column prop="index" label="序号" width="50" />
        <op-column prop="businessId" label="客户编码" width="160" />
        <op-column prop="customerName" label="客户姓名" />
        <op-column prop="customerMobile" label="客户手机号码" width="120" />
        <op-column prop="idCard" label="客户身份证号码" width="160" />
        <op-column label="费用类型">
          <template slot-scope="scope">
            {{ translateFeeType(scope.row.feeType) }}
          </template>
        </op-column>
        <op-column prop="feeName" label="费用名称" width="120" />
        <op-column prop="totalAmount" label="金额(元)">
          <template slot-scope="scope">
            <span
              style="color: greenyellow;"
              v-if="scope.row.feeType === 'RECEIVE'"
              >{{ scope.row.totalAmount }}</span
            >
            <span style="color: red;" v-else>{{ scope.row.totalAmount }}</span>
          </template>
        </op-column>
        <op-column label="收据/支付凭证" width="120" fixed="right">
          <template slot-scope="scope">
            <div v-if="scope.row.receiptUrl || scope.row.bankReceiptUrl">
              <el-button
                type="text"
                size="small"
                @click="handleClick('preview', scope.row)"
                >预览</el-button
              >
              <el-button
                type="text"
                size="small"
                @click="handleClick('download', scope.row)"
                >下载</el-button
              >
            </div>
          </template>
        </op-column>
      </op-table>
    </div>
    <payment-voucher ref="paymentVoucher" />
  </div>
</template>

<script>
import { defineComponent, ref, onMounted, watch, computed } from "vue-demi";
import investment from "@/api/investment";
import { feeTypes, feeNames } from "./constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import PaymentVoucher from "./components/PaymentVoucher.vue";

export default defineComponent({
  name: "customerFeeListMall",
  components: {
    PaymentVoucher
  },
  setup() {
    const loading = ref(false);
    const tableData = ref([]);
    const router = useRouter();
    const route = useRoute();
    const paymentVoucher = ref(null);
    const handleClick = (type, data) => {
      if (type === "view") {
        console.log(type, data);
      } else {
        paymentVoucher.value.openDialog(type, data);
      }
    };
    const search = async () => {
      loading.value = true;
      try {
        const params = {
          processStatus: "END",
          potentialCustomerId: route.query.id
        };
        const res = await investment.feeOrderList1(params);
        tableData.value = res.data.records;
      } catch (error) {
        console.error("搜索失败", error);
      } finally {
        loading.value = false;
      }
    };
    function goBack() {
      router.go(-1);
    }

    const translateFeeType = type => {
      const item = feeTypes.find(item => item.value === type);
      return item ? item.label : type;
    };

    onMounted(async () => {
      search();
    });

    return {
      loading,
      tableData,
      paymentVoucher,
      feeTypes,
      feeNames,
      handleClick,
      search,
      goBack,
      translateFeeType
    };
  }
});
</script>

<style scoped>
.searchBar {
  display: flex;
}
::v-deep .el-col {
  margin-bottom: 10px;
}
::v-deep .el-form-item {
  margin-top: 0px;
}
</style>
