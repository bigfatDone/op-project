<template>
  <div>
    <el-dialog
      title="升级集团投诉"
      :visible.sync="visiable"
      @close="cloeseDialog"
      destroy-on-close
    >
      <el-form :model="params" ref="applySupportForm" :rules="rules">
        <h3>当前客户在系统已存在 {{ count }} 张工单，是否确认继续发起投诉？</h3>
        <el-form-item label="希望如何解决" prop="customerDemands">
          <el-input
            type="textarea"
            v-model="params.customerDemands"
            maxlength="300"
            :rows="3"
            show-word-limit
          >
          </el-input>
        </el-form-item>
      </el-form>
      <div>
        您的投诉将反馈给集团集团客服与营销督导中心，您可在【400工单】tab中查询处理进度~
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog">取 消</el-button>
        <el-button type="primary" @click="sendWorkOrderComplaint"
          >确 定</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, onMounted, ref, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { MessageBox, Message } from "element-ui";
import { useRouter } from "@/hooks/useVueApi";

export default defineComponent({
  props: {
    upgradeChannelDialogVisiable: {
      type: Boolean,
      default: false
    },
    orderId: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.upgradeChannelDialogVisiable,
      (newVal, oldVal) => {
        visiable.value = newVal;
        if (newVal === true) {
          getCount();
        }
      }
    );
    const router = useRouter();
    let params = ref({
      orderId: props.orderId,
      customerDemands: "",
      complaintType: "M_UPGRADE"
    });
    let count = ref(0);
    const cloeseDialog = () => {
      emit("update:upgradeChannelDialogVisiable", false);
    };
    let applySupportForm = ref(null);
    let visiable = ref(false);
    const rules = {
      customerDemands: [
        { required: true, message: "请输入希望如何解决", trigger: "blur" }
      ]
    };
    const getCount = () => {
      consumerSalesService
        .getWorkOrderCount({ orderId: props.orderId })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            count.value = res.data.data;
          }
        })
        .finally(() => {});
    };
    const sendWorkOrderComplaint = () => {
      applySupportForm.value.validate(valid => {
        if (valid) {
          consumerSalesService
            .workOrderComplaint(params.value)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success("操作成功");
                setTimeout(() => {
                  viewDetail();
                }, 1000);

                cloeseDialog();
              }
            })
            .finally(() => {});
        }
      });
    };

    const viewDetail = () => {
      const _query = {};
      _query.pageType = 3; // 1发起2处理3查看
      _query.serverType = "agent"; // agrent经销商,group集团
      router.push({
        name: "consumerSalesServiceDetails",
        params: {
          id: props.orderId
        },
        query: _query
      });
      setTimeout(() => {
        MessageBox.alert(
          "生成投诉单，升级集团处理。处理进度见【400工单记录】页签。<br/>当前售服单终止，无须再处理。",
          "系统提示",
          {
            dangerouslyUseHTMLString: true,
            confirmButtonText: "我知道了"
          }
        );
      }, 1500);
    };
    onMounted(() => {
      let userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      let moment = require("moment");
      let noewTime = moment().format("YYYY-MM-DD HH:mm:ss");
      params.value.customerDemands = noewTime + "   " + userInfo.fullname + ":";
    });

    let form = {};
    return {
      cloeseDialog,
      form,
      getCount,
      count,
      sendWorkOrderComplaint,
      params,
      applySupportForm,
      rules,
      visiable,
      viewDetail
    };
  }
});
</script>

<style lang="scss" scoped></style>
