<template>
  <el-main class="flow-designer-page" v-loading="loading">
    <el-tabs v-model="flowTab" type="card">
      <el-tab-pane
        lazy
        v-for="flow of flowMap"
        :label="flow.name"
        :name="flow.defKey"
        :key="flow.defKey"
      >
        <op-edit-flow-define
          class="designer"
          canvas-height="100vh"
          canvas-width="100vw"
          v-if="flowTab === flow.defKey"
          :modelKey="flow.defKey"
          :isEditor="canConfig"
          :isTool="isTool"
          is-assp
          :disabled-activitys="disabledActivitys"
          isNodeButtonConfig
          isRootNodeFormConfig
          isOtherConfig
          ref="editFlowDefineDialog"
          :isFormAuthConfig="canConfig"
          @update="next"
          @on-close="onCloseEditBpmDialog"
          :form-permission-url="`${formPermissionUrl}?id=${id}`"
        ></op-edit-flow-define>
      </el-tab-pane>
    </el-tabs>
  </el-main>
</template>
<script>
import { computed, defineComponent, ref } from "vue-demi";
import useUserInfo from "@/hooks/useUserInfo";
import { classifyMap } from "./constract/newClassifyMap";
export default defineComponent({
  name: "three",
  props: ["action"],
  setup(props) {
    const loading = ref(false);
    const disabled = ref(false);
    const subsidyType = ref("");
    const { allBelongClassify } = useUserInfo();
    // 如果是OP-YG0，OP-CG0和OP-DJG1的流程key末尾都加上TWO和THREE
    // 这个情况只在2023年前的制度出现，2024年之后不需要再做品类融合的兼容
    const flowMap = ref([]);
    const setFlowMap = () => {
      const classifyCode = projectDetail.value.classifyCode;
      const classifyName = projectDetail.value.classifyName;
      const year = Number(projectDetail.value.year);
      if (
        classifyMap.some(i => i.extendCode.includes(classifyCode)) &&
        year <= 2023 &&
        subsidyType.value != "11"
      ) {
        const flowList = classifyMap.map(item => {
          if (item.extendCode.includes(classifyCode)) {
            item.defKey = defKey.value;
          } else {
            item.defKey = defKey.value + "_" + item.flowAppend;
          }
          return item;
        });
        const currentFlow = flowList.filter(x =>
          allBelongClassify.value.includes(x.code)
        );
        if (currentFlow.length == 0) {
          flowMap.value = flowList;
        } else {
          flowMap.value = currentFlow;
        }
      } else {
        flowMap.value = [
          {
            code: classifyCode,
            name: classifyName,
            defKey: defKey.value
          }
        ];
      }
      flowTab.value = flowMap.value[0].defKey;
    };

    const canConfig = computed(() => {
      return ["edit", "add"].includes(props.action);
    });
    const isTool = computed(() => {
      return ["view", "audit"].includes(props.action);
    });

    // 制度信息相关
    const id = ref("");
    const projectDetail = ref(null);

    // 流程相关
    const flowTab = ref("");
    const defKey = ref("");
    const formPermissionUrl = ref(
      "/assp-portal-eureka/assp/subsidiesProject/v1/getPermissionStructure"
    );

    const disabledActivitys = ref([]);
    return {
      canConfig,
      isTool,
      flowTab,
      defKey,
      loading,
      id,
      projectDetail,
      disabled,
      formPermissionUrl,

      subsidyType,
      flowMap,
      setFlowMap,
      disabledActivitys
    };
  },
  methods: {
    // 审核
    onAudit() {
      this.$refs.AuditForm.onShow();
    },
    onShowApproveList() {
      this.$refs.ApproveList.onShow();
    },
    // 项目 详情
    getDetail() {
      const params = { id: this.id };
      this.disabled = true;
      this.$store
        .dispatch("subsidyMarketing/getProjectJson", params)
        .then(res => {
          this.disabled = false;
          if (res.status) {
            const data = res.data.data;
            this.disabled = false;
            this.projectDetail = data;
            console.log("projectDetail", this.projectDetail);
            this.subsidyType = String(data.type);
            this.projectDetail && this.setNodeName();
            this.setFlowMap();
            this.$emit("onTypeChange", this.projectDetail.type);
          }
        })
        .catch(err => {
          this.disabled = false;
          this.$message.error("接口请求异常");
        });
    },
    // 提交审核
    next() {
      this.$router.push({ name: "marketSubsidyList" }); // 返回列表页
    },
    // 使用弹窗组件方法
    // row 一般是你的工作流实例列表的一项，此对象必须包含如下参数: {id}
    // defNameAndVrsionTitle 组件弹窗标题参数
    showDialog(row) {
      const defNameAndVrsionTitle = row.name + "(版本" + row.version + ")";
      this.$refs.editFlowDefineDialog.show(row, defNameAndVrsionTitle);
    },
    onCloseEditBpmDialog() {
      // 关闭窗口出发
      this.$router.go(-1);
    },
    // 获取编辑的数据
    getRouterData() {
      if (this.$route.query) {
        let query = this.$route.query;
        this.id = query.id;
        this.defKey = query.defKey;
        if (this.id) {
          this.getDetail();
        }
      }
    },
    setNodeName() {
      // 23年广告、卖场、装修样品、通用补贴(集团)、通用补贴(经销商)
      const typeList = ["9", "10", "11", "12"];
      if (typeList.some(i => i == this.projectDetail.type)) {
        this.disabledActivitys = ["归档"];
      } else if (
        this.projectDetail.type == "4" &&
        this.projectDetail.formKey.indexOf("2023") != -1
      ) {
        this.disabledActivitys = ["归档"];
      }
    }
  },
  created() {
    this.getRouterData();
  }
});
</script>

<style lang="scss" scoped>
.flow-designer-page {
  padding: 0;
  position: relative;
}
.bottom-wrap {
  display: flex;
  justify-content: space-between;
  width: calc(100% - 200px);
  text-align: center;
  padding: 10px;
  position: fixed;
  bottom: 0;
  right: 0;
  background: #fff;
  z-index: 10000;
  align-items: center;
  .left {
    color: #a30014;
    text-shadow: 1px 0px 3px white;
    font-size: 16px;
  }
}
</style>
