<template>
  <div class="content" v-loading="loading">
    <el-tabs v-model="activeName">
      <el-tab-pane label="安装单详情" name="install">
        <installForm
          tabPage
          ref="installForm"
          :detailPage="true"
          @getDetail="getDetail"
        />
      </el-tab-pane>
      <el-tab-pane label="操作记录" name="record">
        <processingRecord
          ref="processingRecord"
          :orderId="data.id"
          showAll
          v-if="activeName === 'record'"
        />
      </el-tab-pane>
      <el-tab-pane label="服务协同订单" name="cooperate"
        ><cooperateDetail
          v-if="activeName === 'cooperate'"
          :businessNo="data.supplierOrderNo"
      /></el-tab-pane>
      <el-tab-pane :label="`客户工厂订单(${factoryOrderCount})`" name="order">
        <factoryOrder
          pageType="install"
          :customerTel="data.customerPhone"
          v-if="data.customerPhone"
          :orgId="orgId"
          @setNum="setFactoryOrderNum"
        />
      </el-tab-pane>
      <el-tab-pane :label="`400工单(${order400Num})`" name="400Order">
        <workOrder
          :contactPhone="data.customerPhone"
          v-if="data.customerPhone"
          @setNum="setOrder400Num"
        ></workOrder>
      </el-tab-pane>
      <el-tab-pane :label="`售后单(${selesOrderNum})`" name="selesOrder">
        <installRecordTab
          :mobile="data.customerPhone"
          v-if="data.customerPhone"
          @getInstallRecordCount="setSelesOrderNum"
          recordType="afterSalesRecord"
        ></installRecordTab>
      </el-tab-pane>
      <el-tab-pane
        :label="`申请安装单(${installOrderNum})`"
        name="installOrder"
      >
        <installRecordTab
          :mobile="data.customerPhone"
          v-if="data.customerPhone"
          @getInstallRecordCount="setInstallOrderNum"
        ></installRecordTab>
      </el-tab-pane>
      <el-tab-pane
        label="评价结果(客户)"
        name="evaluate"
        v-if="['COMPLETED', 'UNEVALUATE'].includes(data.serviceTicketStatus)"
      >
        <evaluateInstall
          ref="evaluateInstall"
          :evaluateId="data.id"
          v-if="activeName === 'evaluate'"
        />
      </el-tab-pane>
      <el-tab-pane label="厨电分销" name="distributors"
        ><distributors
          ref="distributors"
          :detailData="{
            customerMobile: data.customerPhone,
            customerStandbyMobile: data.customerOtherPhone
          }"
          v-if="activeName === 'distributors'"
        ></distributors
      ></el-tab-pane>
    </el-tabs>
    <div class="handleSection">
      <el-button
        type="primary"
        v-if="
          routeName !== 'installDetail' &&
            ['PENDING', 'DISPATCH_CANCEL', 'DISPATCH_FAIL'].includes(
              data.serviceTicketProcessStatus
            )
        "
        @click="formSubmit('DISPATCH_ORDER')"
      >
        派单给外部服务商
      </el-button>
      <el-button
        type="primary"
        v-if="
          routeName !== 'installDetail' &&
            data.serviceTicketProcessStatus === 'DISPATCH_SUCCESS'
        "
        @click="formSubmit('CANCEL_ORDER')"
      >
        取消派单
      </el-button>
      <el-button
        type="primary"
        plain
        @click="handleInstallToMaintenance"
        v-if="
          hasPermission('install_to_maintenance', 'ASSP_CS') &&
            data.otherCategory === 'CDBH'
        "
      >
        创建报修单
      </el-button>
      <el-button
        v-if="
          routeName !== 'installDetail' &&
            data.otherCategory === 'CDBH' &&
            data.supplierId === 'WH' &&
            hasPermission('install-urgent-button', 'ASSP_CS') &&
            !['COMPLETED', 'TERMINATED'].includes(
              data.serviceTicketProcessStatus
            )
        "
        type="primary"
        plain
        @click="formSubmit('URGENT_ORDER')"
      >
        催办
      </el-button>
      <el-button
        type="primary"
        plain
        v-if="
          routeName !== 'installDetail' &&
            !['COMPLETED', 'TERMINATED'].includes(
              data.serviceTicketProcessStatus
            )
        "
        @click="formSubmit('TERMINATE_DISTRIBUTOR')"
      >
        终止
      </el-button>
      <el-button type="primary" icon="el-icon-back" plain @click="back"
        >返回</el-button
      >
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import factoryOrder from "@/views/consumerSalesService/components/factoryOrder";
import evaluateInstall from "@/views/consumerSalesService/evaluateInstall.vue";
import processingRecord from "../components/processingRecord.vue";
import installForm from "./installForm.vue";
import cooperateDetail from "@/views/consumerSalesService/components/cooperateDetail";
import workOrder from "@/views/consumerSalesService/components/400WorkOrder";
import installRecordTab from "@/views/consumerSalesService/components/installRecordTab";
import distributors from "@/views/consumerSalesService/components/distributors";
import Permission from "@/mixins/permission.js";
export default defineComponent({
  mixins: [Permission],
  components: {
    installForm,
    processingRecord,
    factoryOrder,
    cooperateDetail,
    workOrder,
    installRecordTab,
    evaluateInstall,
    distributors
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const loading = ref(false);
    const activeName = ref("install");
    const factoryOrderCount = ref(0);
    const data = ref({});
    const routeName = ref(route.name);
    const orgId = ref(null);

    const installForm = ref(null);
    const formSubmit = type => {
      installForm.value && installForm.value.formSubmit(type);
    };
    const handleInstallToMaintenance = () => {
      sessionStorage.setItem("serviceTypeChange", JSON.stringify(data.value));
      console.log("handleInstallToMaintenance", data.value);
      router.push(
        "/consumerSalesService/installApplyDq?type=sales&serviceTypeChange=1"
      );
    };
    const back = () => {
      router.back();
    };

    const getDetail = (detail, isGroup) => {
      data.value = detail;
      if (!isGroup) orgId.value = detail.orgId;
    };

    const setFactoryOrderNum = num => {
      factoryOrderCount.value = num;
    };
    const order400Num = ref(0);
    const selesOrderNum = ref(0);
    const installOrderNum = ref(0);
    const setOrder400Num = num => {
      order400Num.value = num;
    };
    const setSelesOrderNum = num => {
      selesOrderNum.value = num.total;
    };
    const setInstallOrderNum = num => {
      installOrderNum.value = num.total;
    };

    return {
      route,
      loading,
      activeName,
      factoryOrderCount,
      setFactoryOrderNum,
      routeName,
      formSubmit,
      handleInstallToMaintenance,
      installForm,
      getDetail,
      data,
      orgId,
      order400Num,
      selesOrderNum,
      installOrderNum,
      setOrder400Num,
      setSelesOrderNum,
      setInstallOrderNum,
      back
    };
  }
});
</script>

<style lang="scss" scoped>
.content {
  position: relative;
  .handleSection {
    position: absolute;
    right: 0;
    top: 0;
  }
}
</style>
