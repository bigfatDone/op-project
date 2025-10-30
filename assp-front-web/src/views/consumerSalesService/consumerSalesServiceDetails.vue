<template>
  <div class="content" v-loading="loading">
    <el-tabs v-model="activeName">
      <el-tab-pane label="售服单详情" name="first"
        ><serveDetalis
          :detailData="detailData"
          ref="serveDetalis"
          :id="route.params.id"
          :pageType="parseInt(route.query.pageType)"
          :changeActiveName="changeActiveName"
          :getDetailFn="getData"
          :processingRecordGetData="processingRecordGetData"
        ></serveDetalis
      ></el-tab-pane>
      <el-tab-pane label="操作记录" name="second"
        ><processingRecord
          ref="processingRecord"
          :orderId="route.params.id"
        ></processingRecord
      ></el-tab-pane>
      <el-tab-pane label="服务协同订单" name="cooperate"
        ><cooperateDetail
          v-if="activeName === 'cooperate'"
          :businessNo="detailData.scCollCode"
        ></cooperateDetail
      ></el-tab-pane>
      <el-tab-pane
        :label="`关联流程(${correlationFlowCount})`"
        name="third"
        v-if="serverType === 'group'"
        ><correlationFlow
          :id="route.params.id"
          ref="correlationFlow"
        ></correlationFlow
      ></el-tab-pane>
      <el-tab-pane name="fourth" :label="`关联工厂订单(${factoryOrderCount})`"
        ><factoryOrder
          :serverType="route.query.serverType"
          :customerTel="detailData.customerMobile"
          isSF
          v-if="activeName === 'fourth'"
        ></factoryOrder
      ></el-tab-pane>
      <el-tab-pane :label="`400工单记录(${workOrderCount})`" name="fifth"
        ><workOrder
          :id="route.params.id"
          v-if="activeName === 'fifth'"
        ></workOrder
      ></el-tab-pane>
      <el-tab-pane
        :label="`售后单(${afterSalesRecordCount})`"
        name="afterSalesRecord"
      >
        <installRecordTab
          :mobile="detailData.customerMobile"
          @getInstallRecordCount="getInstallRecordCount"
          v-if="activeName === 'afterSalesRecord'"
          recordType="afterSalesRecord"
        ></installRecordTab>
      </el-tab-pane>
      <el-tab-pane
        :label="`申请安装单(${installRecordCount})`"
        name="installRecord"
        ><installRecordTab
          :mobile="detailData.customerMobile"
          @getInstallRecordCount="getInstallRecordCount"
          v-if="activeName === 'installRecord'"
        ></installRecordTab
      ></el-tab-pane>
      <el-tab-pane
        :label="`${detailData.score ? `评价(${detailData.score}分)` : '评价'}`"
        name="evaluate"
        v-if="detailData.orderStatus === 'FINISHED' && detailData.score"
        ><evaluate
          ref="evaluate"
          :id="route.params.id"
          v-if="activeName === 'evaluate'"
        ></evaluate
      ></el-tab-pane>
      <!-- v-if="hasPermission('kh_distributors_tab')" -->
      <el-tab-pane label="厨电分销" name="distributors"
        ><distributors
          ref="distributors"
          :detailData="{
            customerMobile: detailData.customerMobile,
            customerStandbyMobile: detailData.customerStandbyMobile
          }"
          v-if="activeName === 'distributors'"
        ></distributors
      ></el-tab-pane>
    </el-tabs>
    <div class="handleSection">
      <el-tooltip
        v-if="
          pageType === 4 &&
            serverType === 'group' &&
            detailData.supplierTransferStatus === 'TRANSFERED'
        "
        class="item"
        effect="dark"
        content="转派服务商成功后，可进行取消，请谨慎操作。"
        placement="top-start"
      >
        <el-button
          type="primary"
          icon="el-icon-question"
          @click="supplierUpgradeCanceDialogVisible = true"
          >取消派单</el-button
        >
      </el-tooltip>

      <el-tooltip
        v-if="
          pageType === 2 &&
            serverType === 'agent' &&
            detailData.scCode === null &&
            detailData.otherCategory
        "
        class="item"
        effect="dark"
        content="若判定需要外部服务商上门维修的，请操作此项。待售后人员转派外部服务商后，将由外部服务商处理此单。"
        placement="top-start"
      >
        <el-button
          type="primary"
          icon="el-icon-question"
          @click="openServiceProviderApplyDialog()"
          >申请服务商售后</el-button
        >
      </el-tooltip>
      <el-tooltip
        v-if="
          (pageType === 2 || pageType === 4) &&
            detailData.otherCategory &&
            serverType === 'group' &&
            (detailData.supplierTransferStatus === 'NEED_TRANSFER' ||
              detailData.supplierTransferStatus === 'INNER_CANCELED' ||
              detailData.supplierTransferStatus === 'FAILURE' ||
              detailData.supplierTransferStatus === null)
        "
        class="item"
        effect="dark"
        content="若判定需要外部服务商上门维修的，请操作此项。待售后人员转派外部服务商后，将由外部服务商处理此单。"
        placement="top-start"
      >
        <el-button
          type="primary"
          icon="el-icon-question"
          @click="openExternalServicer"
          >派单给服务商</el-button
        >
      </el-tooltip>

      <el-button
        type="primary"
        plain
        @click="handleMaintenanceToInstall"
        v-if="
          hasPermission('maintenance_to_install', 'ASSP_CS') &&
            detailData.otherCategory === 'CDBH'
        "
      >
        创建报装单
      </el-button>
      <el-button
        type="primary"
        @click="openApplySupportDialog"
        v-if="pageType === 2"
      >
        <span
          v-text="serverType === 'group' ? '其他部门支持' : '申请内务支持'"
        ></span>
      </el-button>
      <el-button
        type="primary"
        @click="openUpgradeChannelDialog"
        class="uploadButton"
        v-if="
          pageType === 2 &&
            (serverType === 'group' ||
              (serverType === 'agent' && isShowUpgradeChannel))
        "
        ><span
          v-text="serverType === 'group' ? '集团升级通道' : '升级集团投诉'"
        ></span>
      </el-button>
      <el-button
        v-if="
          hasPermission('sales-urgent-button', 'ASSP_CS') &&
            pageType === 2 &&
            serverType === 'group' &&
            detailData.otherCategory === 'CDBH' &&
            detailData.scCode === 'WH' &&
            !['FINISHED', 'TERMINATION', 'CANCELED'].includes(
              detailData.orderStatus
            )
        "
        type="primary"
        plain
        @click="openUrgentDialog"
      >
        催办
      </el-button>
      <el-button type="primary" icon="el-icon-back" plain @click="back"
        >返回</el-button
      >
    </div>
    <applySupportDialog
      :applySupportDialogVisible.sync="applySupportDialogVisible"
      :orderId="route.params.id"
      :serveDetalisGetData="getData"
      :processingRecordGetData="processingRecordGetData"
    ></applySupportDialog>
    <applySupportGroupDialog
      :correlationFlowGetData="correlationFlowGetData"
      :orderId="route.params.id"
      :insideMarketHandlerName="insideMarketHandlerName"
      :applySupportGroupDialogVisible.sync="applySupportGroupDialogVisible"
      :serveDetalisGetData="getData"
      :processingRecordGetData="processingRecordGetData"
    ></applySupportGroupDialog>

    <upgradeChannelDialog
      :orderId="route.params.id"
      :upgradeChannelDialogVisiable.sync="upgradeChannelDialogVisiable"
    ></upgradeChannelDialog>
    <upgradeChannelGroupDialog
      :correlationFlowGetData="correlationFlowGetData"
      :orderId="route.params.id"
      :serveDetalisGetData="getData"
      :upgradeChannelGroupDialogVisible.sync="upgradeChannelGroupDialogVisible"
    ></upgradeChannelGroupDialog>
    <serviceProviderApplyDialog
      :orderId="route.params.id"
      :detailData="detailData"
      :serveDetalisGetData="getData"
      :processingRecordGetData="processingRecordGetData"
      :serviceProviderApplyDialogVisible.sync="
        serviceProviderApplyDialogVisible
      "
    ></serviceProviderApplyDialog>
    <externalServicerDialog
      :correlationFlowGetData="correlationFlowGetData"
      :orderId="route.params.id"
      :serveDetalisGetData="getData"
      :detailData="detailData"
      :otherCategory="detailData.otherCategory"
      :productModel="detailData.productModel"
      :processingRecordGetData="processingRecordGetData"
      :externalServicerDialogVisible.sync="externalServicerDialogVisible"
    ></externalServicerDialog>
    <supplierUpgradeCanceDialog
      :scName="detailData.scName"
      :scCode="detailData.scCode"
      :correlationFlowGetData="correlationFlowGetData"
      :orderId="route.params.id"
      :serveDetalisGetData="getData"
      :processingRecordGetData="processingRecordGetData"
      :supplierUpgradeCanceDialogVisible.sync="
        supplierUpgradeCanceDialogVisible
      "
    ></supplierUpgradeCanceDialog>
    <urgent-dialog ref="urgentDialogRef" />
  </div>
</template>

<script>
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import processingRecord from "@/views/consumerSalesService/components/processingRecord";
import serveDetalis from "./consumerSalesServiceStart.vue";
import factoryOrder from "@/views/consumerSalesService/components/factoryOrder";
import workOrder from "@/views/consumerSalesService/components/400WorkOrder";
import applySupportDialog from "@/views/consumerSalesService/components/applySupportDialog";
import applySupportGroupDialog from "@/views/consumerSalesService/components/applySupportGroupDialog";
import upgradeChannelDialog from "@/views/consumerSalesService/components/upgradeChannelDialog";
import upgradeChannelGroupDialog from "@/views/consumerSalesService/components/upgradeChannelGroupDialog";
import correlationFlow from "@/views/consumerSalesService/components/correlationFlow";
import evaluate from "@/views/consumerSalesService/components/evaluate";
import distributors from "@/views/consumerSalesService/components/distributors";
import consumerSalesService from "@/api/consumerSalesService";
import installRecordTab from "@/views/consumerSalesService/components/installRecordTab";
import { MessageBox } from "element-ui";
import serviceProviderApplyDialog from "@/views/consumerSalesService/components/serviceProviderApplyDialog";
import externalServicerDialog from "@/views/consumerSalesService/components/externalServicerDialog";
import supplierUpgradeCanceDialog from "@/views/consumerSalesService/components/supplierUpgradeCanceDialog";
import cooperateDetail from "@/views/consumerSalesService/components/cooperateDetail";
import urgentDialog from "@/views/consumerSalesService/components/urgentDialog";
import useUserInfo from "@/hooks/useUserInfo";
import Permission from "@/mixins/permission";

import { useRouter, useRoute } from "@/hooks/useVueApi";

export default defineComponent({
  mixins: [Permission],
  components: {
    serveDetalis,
    processingRecord,
    factoryOrder,
    workOrder,
    applySupportDialog,
    upgradeChannelDialog,
    applySupportGroupDialog,
    upgradeChannelGroupDialog,
    correlationFlow,
    evaluate,
    distributors,
    installRecordTab,
    serviceProviderApplyDialog,
    externalServicerDialog,
    supplierUpgradeCanceDialog,
    cooperateDetail,
    urgentDialog
  },
  setup() {
    const status = ref("replied");
    const router = useRouter();
    const route = useRoute();
    const pageType = parseInt(route.query.pageType); //发起1/处理2/查看3
    const serverType = route.query.serverType;
    let insideMarketHandlerName = ref();
    let activeName = ref("first");
    let applySupportDialogVisible = ref(false);
    let upgradeChannelDialogVisiable = ref(false);
    let applySupportGroupDialogVisible = ref(false);
    let upgradeChannelGroupDialogVisible = ref(false);
    let serviceProviderApplyDialogVisible = ref(false);
    let externalServicerDialogVisible = ref(false);
    let supplierUpgradeCanceDialogVisible = ref(false);
    let serviceOrderId = ref("");
    let correlationFlowCount = ref(0);
    let factoryOrderCount = ref(0);
    let workOrderCount = ref(0);
    let installRecordCount = ref(0);
    let afterSalesRecordCount = ref(0);
    const processingRecord = ref(null);
    const correlationFlow = ref(null);
    const serveDetalis = ref(null);
    const correlationFlowGetData = ref();
    const processingRecordGetData = ref();
    const serveDetalisGetData = ref();
    let isShowUpgradeChannel = ref(false);
    let detailData = ref({});
    const urgentDialogRef = ref(null);
    let loading = ref(false);
    const { orgId, isOppein } = useUserInfo();
    const openApplySupportDialog = () => {
      if (serverType === "agent") {
        serveDetalis.value.finishServe("save");
        if (serveDetalis.value.validateFormStatus) {
          setTimeout(() => {
            applySupportDialogVisible.value = true;
          }, 1000);
        }
      }
      if (serverType === "group") {
        if (detailData.value.otherDepartmentUpgraded) {
          isSupport(applySupportGroupDialogVisible);
        } else {
          applySupportGroupDialogVisible.value = true;
        }
      }
    };
    const handleMaintenanceToInstall = () => {
      sessionStorage.setItem(
        "serviceTypeChange",
        JSON.stringify(detailData.value)
      );
      console.log("handleMaintenanceToInstall", detailData.value);
      router.push(
        "/consumerSalesService/installApplyDq?type=install&serviceTypeChange=1"
      );
    };
    const openUpgradeChannelDialog = () => {
      if (serverType === "group") {
        if (detailData.value.insideGroupUpgradeChannel) {
          isSupport(upgradeChannelGroupDialogVisible);
        } else {
          upgradeChannelGroupDialogVisible.value = true;
        }
      } else {
        upgradeChannelDialogVisiable.value = true;
      }
    };

    const back = () => {
      router.push({
        name: "consumerSalesServiceListAll"
      });
    };

    const changeActiveName = val => {
      activeName.value = val;
      let body = document.querySelector(".el-main");
      body.scrollTop = 0;
    };

    const hasUpgradeChannelAuthority = () => {
      consumerSalesService
        .hasUpgradeChannelAuthority({ id: route.params.id })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            isShowUpgradeChannel.value = res.data.data;
          }
        })
        .finally(() => {});
    };
    const getData = () => {
      loading.value = true;
      let type = serverType == "group" ? "GROUP" : "MARKET";
      consumerSalesService
        .getOrderDetails({ id: route.params.id, type: type })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            if (res.data.data.supplierCompletedDtDrawings) {
              const supplierCompletedDtDrawings = res.data.data.supplierCompletedDtDrawings.split(
                ","
              );
              res.data.data.supplierCompletedDtDrawings = [];
              supplierCompletedDtDrawings.forEach(item => {
                res.data.data.supplierCompletedDtDrawings.push({
                  url: item,
                  name: "完工图"
                });
              });
            }
            detailData.value = res.data.data;
            insideMarketHandlerName.value =
              res.data.data.insideMarketHandlerNameList;
            serviceOrderId.value = res.data.data.serviceOrderId;
            getTabCount();
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    // 判断是否发起过其他部门支持和集团升级通道
    const isSupport = visiable => {
      MessageBox.confirm(
        "已发起过【其他部门支持】支持流程/【集团升级通道】流程，在【关联流程】tab中查看。是否继续发起?",
        "系统提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",

          callback: action => {
            if (action === "confirm") {
              visiable.value = true;
            }
          }
        }
      );
    };
    // 为了拿数量初始化先调用tab的几个接口，后期建议后端单独给一个数量接口
    const getTabCount = () => {
      let marketParams = {
        orderId: route.params.id,
        pageSize: 20,
        pageNo: 1
      };
      const outerProcess = consumerSalesService.outerProcess(marketParams);
      let productionOrderParams = {
        customerTel: detailData.value.customerMobile,
        pageSize: 100,
        pageNo: 1
      };
      if (!isOppein) productionOrderParams.orgId = orgId.value;
      const getProductionOrderPage =
        serviceOrderId.value !== null
          ? consumerSalesService.getProductionOrderPage(productionOrderParams)
          : "";
      const getWorkOrderPage = consumerSalesService.getWorkOrderPage(
        marketParams
      );
      const installOrder = consumerSalesService.serviceTicketInstallPage({
        customerPhone: detailData.value.customerMobile,
        pageSize: 20,
        pageNo: 1
      });
      const afterSalesOrder = consumerSalesService.getOrderPage({
        customerInfo: detailData.value.customerMobile,
        pageSize: 20,
        pageNo: 1
      });

      let requestList = [
        outerProcess,
        getProductionOrderPage,
        getWorkOrderPage,
        installOrder,
        afterSalesOrder
      ];
      Promise.all(requestList)
        .then(results => {
          correlationFlowCount.value = results[0].data.data
            ? results[0].data.data.total
            : 0;
          factoryOrderCount.value =
            results[1].data && results[1].data.data
              ? results[1].data.data.total
              : 0;
          workOrderCount.value = results[2].data.data
            ? results[2].data.data.total
            : 0;
          installRecordCount.value = results[3].data.data
            ? results[3].data.data.total
            : 0;
          afterSalesRecordCount.value = results[4].data.data
            ? results[4].data.data.total
            : 0;
        })
        .catch(error => {
          console.error("One or more promises rejected:", error);
        });
    };
    const openExternalServicer = () => {
      serveDetalis.value.finishServe("save");
      setTimeout(() => {
        if (serveDetalis.value.validateFormStatus) {
          externalServicerDialogVisible.value = true;
        }
      }, 2000);
    };
    const openServiceProviderApplyDialog = () => {
      serveDetalis.value.finishServe("save");
      setTimeout(() => {
        if (serveDetalis.value.validateFormStatus) {
          serviceProviderApplyDialogVisible.value = true;
        }
      }, 2000);
    };
    const getInstallRecordCount = data => {
      if (data.type) {
        afterSalesRecordCount.value = data.total;
      } else {
        installRecordCount.value = data.total;
      }
    };
    const openUrgentDialog = () => {
      const data = {
        supplierName: detailData.value.scName,
        supplierId: detailData.value.scCode,
        ...detailData.value
      };
      urgentDialogRef.value.openDialog(data);
    };
    onMounted(() => {
      if (route.query.tabName) {
        activeName.value = route.query.tabName;
      }
      getData();
      if (serverType === "group") {
        correlationFlowGetData.value = correlationFlow.value.search;
      } else {
        hasUpgradeChannelAuthority();
      }
      processingRecordGetData.value = processingRecord.value.getReplyData;
      serveDetalisGetData.value = serveDetalis.value.getData;
    });

    return {
      router,
      route,
      activeName,
      applySupportDialogVisible,
      openApplySupportDialog,
      handleMaintenanceToInstall,
      applySupportGroupDialogVisible,
      back,
      upgradeChannelDialogVisiable,
      serverType,
      upgradeChannelGroupDialog,
      upgradeChannelGroupDialogVisible,
      openUpgradeChannelDialog,
      status,
      pageType,
      insideMarketHandlerName,
      changeActiveName,
      serviceOrderId,
      correlationFlow,
      correlationFlowGetData,
      processingRecord,
      processingRecordGetData,
      serveDetalis,
      serveDetalisGetData,
      hasUpgradeChannelAuthority,
      isShowUpgradeChannel,
      getData,
      detailData,
      loading,
      isSupport,
      correlationFlowCount,
      factoryOrderCount,
      workOrderCount,
      installRecordCount,
      getTabCount,
      serviceProviderApplyDialogVisible,
      externalServicerDialogVisible,
      supplierUpgradeCanceDialogVisible,
      openExternalServicer,
      openServiceProviderApplyDialog,
      getInstallRecordCount,
      afterSalesRecordCount,
      urgentDialogRef,
      openUrgentDialog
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
.uploadButton {
  opacity: 0.6;
}
::v-deep {
  .is-disabled,
  .is-disabled > input,
  .is-disabled > textarea {
    // background: none;
    border: none;
  }
}
</style>
