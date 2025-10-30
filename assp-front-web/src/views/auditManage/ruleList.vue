<template>
  <div class="rule">
    <div v-if="auditType == 'coefficient_standard' && definition.length > 0">
      <coefficient-standard-config
        ref="coefficientStandardConfig"
        :definition="definition"
        :id="id"
      ></coefficient-standard-config>
    </div>
    <div v-if="auditType == 'store_properties'">
      <shop-attribute
        ref="shopAttribute"
        :shopScanConfig.sync="shopScanConfig"
      ></shop-attribute>
    </div>
    <div class="buttom">
      <el-button size="small" class="btn" @click="goBack">返回</el-button>
      <template v-if="type == 'edit'">
        <el-button size="small" class="btn" @click="deleterAuditInstConfig"
          >删除当前版本</el-button
        >
        <el-popover
          placement="top-start"
          width="200"
          trigger="hover"
          content="每周一自动根据最新生效版本的审计制度排查异常单据。"
        >
          <el-button
            slot="reference"
            size="small"
            type="primary"
            class="effect"
            icon="el-icon-question"
            @click="execute()"
            >生效当前版本</el-button
          >
        </el-popover>
        <el-button
          size="small"
          type="primary"
          v-if="auditType == 'store_properties'"
          @click="saveAuditInstConfig()"
          class="btn"
          >暂存</el-button
        >
      </template>
    </div>
  </div>
</template>
<script>
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { defineComponent, ref, onMounted } from "vue-demi";
import CoefficientStandardConfig from "./components/CoefficientStandardConfig";
import ShopAttribute from "./components/ShopAttribute";
import ExecuteRemark from "./components/ExecuteRemark";
import audit from "@/api/audit";
import { Message, Loading, MessageBox } from "element-ui";

export default defineComponent({
  name: "ruleList",
  components: { CoefficientStandardConfig, ShopAttribute },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const auditType = ref(null);
    const type = ref(route.query.type);
    const id = ref("");
    const definition = ref([]);
    const shopScanConfig = ref([]);
    const loading = ref(false);
    function getDetail() {
      let alias = {
        view: "getAuditDetail",
        edit: "getAuditInstConfigDetail"
      };
      audit[alias[type.value]]({ id: route.query.id }).then(res => {
        id.value = res.id;
        auditType.value = res.auditType;
        if (auditType.value == "coefficient_standard") {
          definition.value = JSON.parse(res.ruleConfData);
        } else {
          shopScanConfig.value = JSON.parse(res.shopScanConfig);
        }
      });
    }
    function execute() {
      ExecuteRemark().then(async form => {
        let params = {
          id: id.value,
          auditDesc: form.remark,
          approve: "approve"
        };
        if (auditType.value == "store_properties") {
          await saveAuditInstConfig(true);
        }
        let loadingInstance = Loading.service({ fullscreen: true }); //开始
        audit
          .configReview(params)
          .then(res => {
            Message.success("生效当前版本成功");
            goBack();
          })
          .finally(() => {
            loadingInstance.close(); // 结束
          });
      });
    }
    function deleterAuditInstConfig() {
      MessageBox.confirm(`是否删除当前版本？`, "是否删除", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        audit.deleterAuditInstConfig({ ids: id.value }).then(res => {
          Message.success("删除成功");
          goBack();
        });
      });
    }
    async function saveAuditInstConfig(notips) {
      let params = {
        id: id.value,
        ruleConfData: "",
        shopScanConfig: JSON.stringify(shopScanConfig.value)
      };
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      let res = await audit.saveAuditInstConfig(params);
      notips || Message.success("暂存成功");
      loadingInstance.close(); // 结束
    }
    function goBack() {
      router.go(-1);
    }
    getDetail();
    return {
      execute,
      auditType,
      id,
      type,
      goBack,
      deleterAuditInstConfig,
      saveAuditInstConfig,
      shopScanConfig,
      loading,
      definition
    };
  }
});
</script>
<style lang="scss" scoped>
.rule {
  .buttom {
    text-align: center;
    margin-top: 50px;
    .btn {
      margin-right: 20px;
      margin-left: 0px !important;
    }
    .effect {
      margin-right: 20px;
    }
  }
}
</style>
