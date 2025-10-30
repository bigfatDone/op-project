<template>
  <div class="content" v-loading="loading">
    <el-tabs v-model="activeName" v-if="detailData && detailData.id">
      <el-tab-pane label="处理记录" name="record">
        <processingRecord
          v-if="activeName === 'record'"
          :recordData="detailData.actionList"
        />
      </el-tab-pane>
      <el-tab-pane label="服务协同订单" name="serviceOrder">
        <cooperateDetail
          v-if="activeName === 'serviceOrder'"
          :businessNo="detailData.collaborativeNo"
        ></cooperateDetail>
      </el-tab-pane>
      <el-tab-pane :label="`工厂订单(${factoryOrderNum})`" name="factoryOrder">
        <factoryOrder
          :serverType="serverType"
          :customerTel="detailData.contactPhone"
          :orgId="serverType === 'agent' ? orgId : ''"
          @setNum="setFactoryOrderNum"
        ></factoryOrder>
      </el-tab-pane>
      <el-tab-pane :label="`400工单(${order400Num})`" name="400Order">
        <workOrder
          :contactPhone="detailData.contactPhone"
          @setNum="setOrder400Num"
        ></workOrder>
      </el-tab-pane>
      <el-tab-pane :label="`售后单(${selesOrderNum})`" name="selesOrder">
        <installRecordTab
          :mobile="detailData.contactPhone"
          @getInstallRecordCount="setSelesOrderNum"
          recordType="afterSalesRecord"
        ></installRecordTab>
      </el-tab-pane>
      <el-tab-pane
        :label="`申请安装单(${installOrderNum})`"
        name="installOrder"
      >
        <installRecordTab
          :mobile="detailData.contactPhone"
          @getInstallRecordCount="setInstallOrderNum"
        ></installRecordTab>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import collaborative from "@/api/collaborative";
import useUserInfo from "@/hooks/useUserInfo";
import processingRecord from "./components/processingRecord400.vue";
import cooperateDetail from "@/views/consumerSalesService/components/cooperateDetail";
import factoryOrder from "@/views/consumerSalesService/components/factoryOrder";
import workOrder from "@/views/consumerSalesService/components/400WorkOrder";
import installRecordTab from "@/views/consumerSalesService/components/installRecordTab";

export default defineComponent({
  components: {
    processingRecord,
    cooperateDetail,
    factoryOrder,
    workOrder,
    installRecordTab
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const loading = ref(false);
    const id = ref(route.params.id);
    const detailData = ref({});
    const activeName = ref("record");
    const order400Num = ref(0);
    const factoryOrderNum = ref(0);
    const selesOrderNum = ref(0);
    const installOrderNum = ref(0);
    const { isOppein, orgId } = useUserInfo();
    const serverType = ref(isOppein ? "group" : "agent");

    const setFactoryOrderNum = num => {
      factoryOrderNum.value = num;
    };
    const setOrder400Num = num => {
      order400Num.value = num;
    };
    const setSelesOrderNum = num => {
      selesOrderNum.value = num.total;
    };
    const setInstallOrderNum = num => {
      installOrderNum.value = num.total;
    };

    onMounted(() => {
      loading.value = true;
      collaborative
        .workorderDetail(id.value)
        .then(res => {
          if (res.status == 200 && res.data.success) {
            detailData.value = res.data.result;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    });
    return {
      id,
      loading,
      detailData,
      activeName,
      setFactoryOrderNum,
      setOrder400Num,
      setSelesOrderNum,
      setInstallOrderNum,
      order400Num,
      factoryOrderNum,
      selesOrderNum,
      installOrderNum,
      serverType,
      orgId
    };
  }
});
</script>
