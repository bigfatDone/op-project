<template>
  <div>
    <el-dialog
      v-if="dialogVisible === true"
      :title="title"
      :visible.sync="dialogVisible"
      @close="cloeseDialog"
      append-to-body
    >
      <el-form :model="replyParams" ref="replyForm" :rules="rules">
        <el-form-item
          label="问题处理时间:"
          label-width="150px"
          prop="solutionDt"
        >
          <el-date-picker
            value-format="timestamp"
            v-model="replyParams.solutionDt"
            type="date"
            placeholder="选择日期"
          >
          </el-date-picker>
        </el-form-item>

        <el-form-item
          label="问题处理方案:"
          label-width="150px"
          prop="msgContent"
        >
          <el-input
            v-model="replyParams.msgContent"
            type="textarea"
            maxlength="200"
            :rows="3"
            show-word-limit
          >
          </el-input>
        </el-form-item>
        <el-form-item
          label=""
          label-width="150px"
          v-if="serverType !== 'group'"
        >
          <el-select
            @change="selectMsg"
            placeholder="请选择"
            v-model="msgText"
            style="width: 646px;margin-right: 10px;"
          >
            <el-option
              v-for="(item, index) in allMsgList"
              :key="index"
              :label="item.content"
              :value="index"
              style="width: 646px;"
              :title="item.content"
            >
            </el-option>
          </el-select>
          <el-button type="primary" @click="editMsgList"
            >+配置快速回复</el-button
          >
        </el-form-item>
        <p class="hint" v-if="serverType !== 'group'">
          注意：消费者可见，且不能编辑和删除，请谨慎填写。
        </p>
        <p class="hint" v-else>
          备注:1.当其他品类为“智能马桶”时，客户和经销商都看到此内容，2.当其他品类非“智能马桶”时，只有经销商能看到此内容。
        </p>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog">取 消</el-button>
        <el-button type="primary" @click="sendWorkOrderComplaint"
          >确 定</el-button
        >
      </div>
    </el-dialog>
    <applyModelDialog ref="applyModel" @confirm="msgTextConfirm" />
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  reactive,
  onMounted,
  watch
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";
import applyModelDialog from "./applyModelDialog.vue";
import useUserInfo from "@/hooks/useUserInfo";

export default defineComponent({
  components: { applyModelDialog },
  props: {
    addApplyDialogVisible: {
      type: Boolean,
      default: false
    },
    orderId: {
      type: String,
      default: ""
    },
    getData: {
      type: Function,
      default: null
    },
    processingRecordGetData: {
      type: Function,
      default: null
    },
    serverType: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    const { orgId } = useUserInfo();
    watch(
      () => props.addApplyDialogVisible,
      (newVal, oldVal) => {
        dialogVisible.value = newVal;
        replyParams.value = {
          orderId: props.orderId,
          replyType: props.serverType === "group" ? "G_TO_M" : "M_TO_C",
          solutionDt: new Date().getTime(),
          msgContent: ""
        };
        if (props.serverType !== "group") {
          getAllMsgList();
        }
      },
      {
        deep: true
      }
    );
    const cloeseDialog = () => {
      emit("update:addApplyDialogVisible", false);
    };
    const allMsgList = ref([]);
    const msgText = ref("");
    const applyModel = ref(null);
    const getAllMsgList = () => {
      consumerSalesService
        .quickReplayPage({ pageNo: 1, pageSize: 20, orgId: orgId.value })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            allMsgList.value = res.data.data.records;
          }
        });
    };
    const editMsgList = () => {
      applyModel.value.openDialog(allMsgList.value);
    };
    const selectMsg = index => {
      replyParams.value.msgContent += allMsgList.value[index].content;
    };
    let form = {};
    let user = reactive({
      name: "",
      id: "",
      account: "",
      orgNo: "",
      orgType: "",
      list: []
    });
    let replyParams = ref({
      orderId: props.orderId,
      replyType: props.serverType === "group" ? "G_TO_M" : "M_TO_C",
      solutionDt: "",
      msgContent: ""
    });
    const rules = {
      solutionDt: [
        { required: true, message: "请选择问题处理时间", trigger: "blur" }
      ],
      msgContent: [
        { required: true, message: "请填写问题处理方案", trigger: "blur" },
        { min: 1, max: 200, message: "长度不能超过200个字符", trigger: "blur" }
      ]
    };
    const msgTextConfirm = data => {
      allMsgList.value = data;
    };
    const replyForm = ref(null);
    let dialogVisible = ref(false);
    let title = ref("");
    const sendWorkOrderComplaint = () => {
      replyForm.value.validate(valid => {
        if (valid) {
          consumerSalesService
            .orderReply(replyParams.value)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success("回复成功");
                setTimeout(() => {
                  cloeseDialog();
                  props.getData();
                  props.processingRecordGetData();
                }, 1000);
              }
            })
            .finally(() => {});
        }
      });
    };
    onMounted(() => {
      if (props.serverType !== "group") {
        title.value = "回复消费者";
      } else {
        title.value = "添加回复";
      }
    });
    return {
      cloeseDialog,
      form,
      allMsgList,
      getAllMsgList,
      editMsgList,
      selectMsg,
      msgText,
      msgTextConfirm,
      applyModel,
      user,
      replyParams,
      sendWorkOrderComplaint,
      rules,
      replyForm,
      dialogVisible,
      title
    };
  }
});
</script>

<style lang="scss" scoped>
.hint {
  color: red;
  text-indent: 3em;
}
</style>
