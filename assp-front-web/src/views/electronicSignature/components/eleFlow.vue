<template>
  <div class="eleFlow" v-if="showEleFlow">
    <flow-record
      :instId="instId"
      v-if="isHandlePage || isViewPage"
    ></flow-record>
    <!--    流程图-->
    <flow-diagram
      :instId="instId"
      v-if="isHandlePage || isViewPage"
    ></flow-diagram>
    <!--    流程处理-->
    <div v-if="isCreatePage || isViewPage" class="fixedBtn">
      <el-button @click="handleRouterBack">返回</el-button>
      <el-button
        type="primary"
        @click="handleSave('draft')"
        v-if="isCreatePage && !isCustomerCreatePage"
        >保存草稿</el-button
      >
      <el-button
        type="primary"
        @click="handleSave('publish')"
        v-if="isCreatePage"
        >提交</el-button
      >
      <div style="color: red;margin-top: 10px">
        <span v-if="eleFlowType === 'eleSign'">
          温馨提示:从没发过电子签的人员请联系黄华主管开通账号才能发送,否则发送也会失败
        </span>
        <span v-else>
          如果需要发送电子签，从未发过电子签的人员需要联系黄华主管开通账号，否则会发送失败；如无需电子签，请忽略！
        </span>
      </div>
    </div>
    <flow-action
      v-else-if="isHandlePage && taskDetail"
      class="flowAction"
      :style="flowActionWidth"
      :taskId="route.query.taskId || taskId"
      :instId="instId"
      :taskDetail="taskDetail"
      :buttonList="buttonList"
      :activityId="taskDetail.activityId"
      :nextActivityNodeList="nextActivityNodeList"
      :on-before-submit="beforeSubmit"
      :on-before-action="onAfterSetParams"
      gatewayPath="comprehensive"
      @handle-success="handleSuccess"
      @handle-back="handleRouterBack"
      @handle-error="OnError"
    ></flow-action>
    <FlowCountersign
      ref="flowCountersign"
      :detailData="detailData"
    ></FlowCountersign>
  </div>
</template>

<script>
import { computed, defineComponent, ref } from "vue-demi";
import { Message } from "element-ui";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import miopFlowCenter from "@/api/flowCenter";
import FlowCountersign from "@/views/electronicSignature/components/flowCountersign";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import eventBus from "@/views/electronicSignature/components/eventbus";

export default defineComponent({
  name: "eleFlow",
  props: {
    infoType: {
      type: String,
      default: ""
    },
    instId: {
      type: String,
      default: ""
    },
    taskId: {
      type: String,
      default: ""
    },
    checkerKey: {
      type: String,
      default: ""
    },
    detailData: {
      type: Object,
      default: () => {}
    },
    eleFlowType: {
      type: String,
      default: ""
    }
  },
  components: {
    FlowCountersign
  },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const { $refs } = proxyGetCurrentInstance();
    const flowCountersign = ref(null);
    const taskDetail = ref({});
    const buttonList = ref([]);
    const nextActivityNodeList = ref([]);
    const formData = ref({});
    const isCreatePage = computed(() => {
      return [
        "createEleDeliver",
        "editEleDeliver",
        "createInfoDelivery",
        "editInfoDelivery"
      ].includes(route.name);
    });
    const isOnlyCreatePage = computed(() => {
      return [
        "createEleDeliver",
        "createInfoDelivery",
      ].includes(route.name);
    });
    const isViewPage = computed(() => {
      return ["viewEleDeliver", "viewInfoDelivery"].includes(route.name);
    });
    const isCustomerCreatePage = computed(() => {
      let isCustomerCreatePage = false;
      if (route.name === "createEleDeliver" && route.query.customerId) {
        isCustomerCreatePage = true;
      }
      return isCustomerCreatePage;
    });
    const isHandlePage = computed(() => {
      return ["handleEleDeliver", "handleInfoDeliver"].includes(route.name);
    });
    const inIframe = computed(() => {
      return window !== top;
    });
    const showEleFlow = computed(() => {
      let isShowEleFlow = true;
      if (route.query.hideEleFlow) {
        isShowEleFlow = false;
      }
      return isShowEleFlow;
    });
    const flowActionWidth = computed(() => {
      let widthStyle = "width: calc(100vw - 190px)";
      if (inIframe.value) {
        widthStyle = "width: 100%";
      }
      return widthStyle;
    });
    const handleSave = type => {
      emit("saveEleDeliver", type);
    };
    const beforeSubmit = () => {
      return true;
    };
    const handleSuccess = () => {
      Message.success("操作成功");
      router.back();
    };
    const handleRouterBack = () => {
      router.back();
    };
    const OnError = (msg, type, data) => {
      Message.error(msg);
    };
    const onAfterSetParams = async (type, params) => {
      if (type === "/task/apply") {
        const validateForm = await getValidateForm();
        if (!validateForm) return false;
        if (params.isEleSelectUserDialog !== false) {
          const users = await getCounterSignUser();
          let assigneesArr = [];
          let assigneesArr1 = [];
          if (users.selectUsers && users.selectUsers.length) {
            users.selectUsers.forEach(item => {
              assigneesArr.push(item.account);
            });
          }
          if (users.selectUsers1 && users.selectUsers1.length) {
            users.selectUsers1.forEach(item => {
              assigneesArr1.push(item.account);
            });
          }
          formData.value[props.checkerKey].hq_shenheren = assigneesArr.join(
            ","
          );
          if (isOnlyCreatePage.value) {
            formData.value[props.checkerKey].zjs_shenheren = assigneesArr1.join(
              ","
            );
          }
          const ajaxRes = await editFormData(assigneesArr);
          if (!ajaxRes) return false;
        }
      }
      params.formData = formData.value;
      params.scenario = "DEFAULT";
    };
    const editFormData = async user => {
      return new Promise(resolve => {
        eventBus.$on("getSaveEleDeliverRes", val => {
          resolve(val);
        });
        emit("saveEleDeliver", { type: "edit", user: user });
      });
    };
    const getValidateForm = async () => {
      return new Promise(resolve => {
        eventBus.$on("getValidateFormRes", val => {
          resolve(val);
        });
        emit("validateFormKey", "edit", true);
      });
    };
    const getCounterSignUser = async () => {
      return new Promise(resolve => {
        $refs.flowCountersign.showCountersignDialog();
        eventBus.$on("getUsers", val => {
          resolve(val);
        });
      });
    };
    const getButtonList = async () => {
      if ((props.taskId && !props.taskId.includes(";")) || route.query.taskId) {
        let taskId = route.query.taskId || props.taskId;
        await miopFlowCenter
          .getTaskDetail({
            id: taskId,
            type: "PC"
          })
          .then(res => {
            taskDetail.value = res.data;
            if (taskDetail.value) {
              buttonList.value = taskDetail.value.buttonList || [];
              nextActivityNodeList.value =
                taskDetail.value.nextActivityNodeList || [];
              formData.value = taskDetail.value.data;
            }
          });
      }
    };
    getButtonList();
    return {
      router,
      route,
      flowCountersign,
      taskDetail,
      buttonList,
      nextActivityNodeList,
      formData,
      isCreatePage,
      isViewPage,
      isCustomerCreatePage,
      isHandlePage,
      flowActionWidth,
      showEleFlow,
      handleSave,
      beforeSubmit,
      handleSuccess,
      handleRouterBack,
      OnError,
      onAfterSetParams,
      editFormData,
      getValidateForm,
      getCounterSignUser
    };
  }
});
</script>

<style lang="scss" scoped>
.eleFlow {
  padding-bottom: 300px;
  .fixedBtn {
    position: fixed;
    right: 0;
    bottom: 0;
    z-index: 99;
    width: calc(100vw - 190px);
    background-color: #fff;
    text-align: center;
    padding: 4em 0;
    box-shadow: 20px 20px 60px #ededed, -20px -20px 60px #ededed;
    border-top: 1px solid #ededed;
    border-top-right-radius: 5px;
    border-top-left-radius: 5px;
  }
  .flowAction {
    position: fixed;
    bottom: 0;
    right: 0;
    width: calc(100vw - 192px);
  }
}
</style>
