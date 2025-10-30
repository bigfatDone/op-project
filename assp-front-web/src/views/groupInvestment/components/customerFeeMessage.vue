<template>
  <div>
    <div style="padding: 20px 10px;font-size: 14px;">
      <span style="color: #95F204">电子收据总金额: {{ receiveFee }}元</span
      >&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
      <span style="color: #D9001B">退款总金额: {{ refundFee }}元</span>
    </div>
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
      <op-column label="流程状态" width="100">
        <template slot-scope="scope">
          {{ translateProcessStatus(scope.row.processStatus) }}
        </template>
      </op-column>
      <op-column prop="totalAmount" label="金额(元)">
        <template slot-scope="scope">
          <span v-if="scope.row.feeType == 'RECEIVE'" style="color: #95F204">{{
            scope.row.totalAmount
          }}</span>
          <span v-else style="color: #D9001B">{{ scope.row.totalAmount }}</span>
        </template>
      </op-column>
      <op-column label="付款状态" width="100">
        <template slot-scope="scope">
          {{ translatePaymentStatus(scope.row.paymentStatus) }}
        </template>
      </op-column>
      <op-column label="付款时间" width="150">
        <template slot-scope="scope">
          {{ formatDate(scope.row.paymentTime) }}
        </template>
      </op-column>
      <op-column
        prop="belongMarketClassifyName"
        label="所属事业部"
        width="150"
      />
      <op-column prop="channel" label="招商渠道">
        <template slot-scope="scope">
          {{ translateChannel(scope.row.channel) }}
        </template>
      </op-column>
      <op-column prop="province" label="所属省份" width="120" />
      <op-column prop="city" label="所属地级市" width="120" />
      <op-column prop="county" label="所属县级" width="120" />
      <op-column label="流程结束时间" width="150">
        <template slot-scope="scope">
          {{ formatDate(scope.row.processEndTime) }}
        </template>
      </op-column>
      <op-column label="申请日期" width="180">
        <template slot-scope="scope">
          {{ formatDate(scope.row.applyDate) }}
        </template>
      </op-column>
      <op-column prop="applicantName" label="申请人" />
      <op-column prop="documentNo" label="OA单据号" width="150" />
      <op-column prop="id" label="费用编号" width="180" />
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
      <op-column label="操作" width="100" fixed="right">
        <template slot-scope="scope">
          <el-button
            type="text"
            size="small"
            v-if="scope.row.documentUrl"
            @click="handleClick('view', scope.row)"
            >查看</el-button
          >
        </template>
      </op-column>
    </op-table>
    <payment-voucher ref="paymentVoucher" />
  </div>
</template>

<script>
import { defineComponent, ref, onMounted } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment";
import { investmentChannels, feeTypes } from "../constract/dic";
import PaymentVoucher from "./PaymentVoucher.vue";

export default defineComponent({
  name: "customerFeeMessage",
  components: { PaymentVoucher },
  props: {
    id: { type: String, default: "" }
  },
  setup(props) {
    const loading = ref(false);
    const tableData = ref([]);
    const receiveFee = ref(0);
    const refundFee = ref(0);
    const paymentVoucher = ref(null);
    const handleClick = (type, data) => {
      console.log(type, data);
      if (type === "view") {
        window.open(data.documentUrl, "_blank");
      } else {
        paymentVoucher.value.openDialog(type, data);
      }
    };

    const search = async () => {
      loading.value = true;
      try {
        const res = await investment.feeOrderList1({
          potentialCustomerId: props.id
        });
        let receiveFee1 = 0;
        let refundFee1 = 0;
        tableData.value = res.data.map((item, index) => {
          if (item.feeType === "RECEIVE") {
            if (item.processStatus === "END") receiveFee1 += item.totalAmount;
          } else if (item.paymentStatus === "REFUND_COMPLETE") {
            refundFee1 += item.totalAmount;
          }
          receiveFee.value = receiveFee1;
          refundFee.value = refundFee1;
          return {
            ...item,
            index: index + 1
          };
        });
      } catch (error) {
        console.error("搜索失败", error);
      } finally {
        loading.value = false;
      }
    };

    const translateProcessStatus = status => {
      const statusMap = {
        NOT_STARTED: "未发起",
        RUNNING: "运行中",
        END: "结束",
        DELETED: "删除"
      };
      return statusMap[status] || status;
    };

    const translatePaymentStatus = status => {
      const statusMap = {
        REFUNDING: "待付款",
        REFUND_COMPLETE: "已付款"
      };
      return statusMap[status] || status;
    };

    const translateFeeType = type => {
      const item = feeTypes.find(item => item.value === type);
      return item ? item.label : type;
    };

    const translateChannel = type => {
      const item = investmentChannels.find(item => item.value === type);
      return item ? item.label : type;
    };

    const formatDate = date => {
      return date ? moment(date).format("YYYY-MM-DD HH:mm:ss") : "";
    };

    onMounted(async () => {
      search();
    });

    return {
      loading,
      tableData,
      paymentVoucher,
      investmentChannels,
      feeTypes,
      handleClick,
      search,
      translateProcessStatus,
      translatePaymentStatus,
      translateFeeType,
      translateChannel,
      formatDate,
      receiveFee,
      refundFee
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
