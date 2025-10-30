<template>
  <ht-sidebar-dialog
    :visible="copyToDialog"
    title="流程传阅"
    :close-on-click-modal="false"
    :before-close="cancel"
    append-to-body
    class="dialog-body"
    width="100%"
  >
    <div :style="this.style">
      <van-form v-form @submit="confirm">
        <div class="title-divider"><span>传阅人员：</span></div>

        <div class="opinion-text">
          <EipUserSelector
            v-model="usernames"
            @onConfirm="selectUsers"
            result-array
            append-to-body
          />
        </div>

        <div class="title-divider"><span>传阅说明：</span></div>
        <div class="opinion-text">
          <OpinionText :text="opinion" ref="opinionText" />
        </div>
      </van-form>

      <div class="ht-dialog-footer">
        <van-grid clickable :column-num="2">
          <van-grid-item icon="passed" @click="confirm" text="确 认" />
          <van-grid-item icon="close" @click="cancel" text="取 消" />
        </van-grid>
      </div>
    </div>
  </ht-sidebar-dialog>
</template>

<script>
import flow from "@/api/flow.js";
import { Notify, Form } from "vant";
import OpinionText from "@/components/flow/task/OpinionText.vue";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import utils from "@/utils.js";

export default {
  name: "taskToCommu",
  props: ["taskId", "instId"],
  components: {
    [Form.name]: Form,
    OpinionText,
    EipUserSelector
  },
  data() {
    return {
      copyToDialog: false,
      selectNodeId: "",
      users: [],
      userIds: "",
      usernames: "",
      style: "",
      opinion: ""
    };
  },
  methods: {
    selectUsers(users) {
      this.users = users;
    },
    //鼠标点击页面其他其他位置不关闭弹框
    handleClose(done) {
      this.copyToDialog = true;
    },
    //取消
    cancel() {
      this.copyToDialog = false;
    },
    //确认
    confirm() {
      if (this.users.length == 0) {
        Notify({
          type: "warning",
          message: "请选择传阅人员"
        });
        return;
      } else if (this.$refs.opinionText.getOpinion() == "") {
        Notify({
          type: "warning",
          message: "请填写传阅说明"
        });
        return;
      }
      let userIds = [];
      this.users.forEach(user => {
        userIds.push(user.id);
      });
      this.userIds = userIds.join(",");
      let files = "";
      let data = {
        copyToType: "0",
        messageType: "inner",
        opinion: this.$refs.opinionText.getOpinion(),
        userId: this.userIds,
        instanceId: this.instId,
        taskId: this.taskId,
        files: files,
        selectNodeId: this.selectNodeId
      };
      this.$store.dispatch("storeProcess/transToMore", data).then(() => {
        this.copyToDialog = false;
        utils.reload();
      });
    }
  }
};
</script>

<style lang="scss" scoped>
>>> .el-dialog__header {
  padding: 10px 20px;
  background: #f8f8f8;
  height: 24px;
  line-height: 24px;
  border-bottom: 1px solid #eee;
  border-radius: 2px 2px 0 0;
}
>>> .el-dialog__headerbtn {
  top: 12px;
}
.ht-dialog-footer {
  height: 45px;
  position: fixed;
  bottom: 0;
  width: 100%;
}

div >>> .van-grid-item__icon {
  font-size: 15px !important;
}

div >>> .van-grid-item__content {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-direction: normal;
  -ms-flex-direction: column;
  flex-direction: column;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  height: 45px;
  padding: 16px 8px;
  background-color: #f5f5f5;
}

.title-divider {
  margin: 0;
  padding: 10px 10px 10px;
  color: rgba(69, 90, 100, 0.6);
  font-weight: normal;
  font-size: 14px;
  line-height: 16px;
  background: #f7f8fa;
}

.van-field {
  padding: 10px 26px;
}

.footer {
  height: 45px;
  position: fixed;
  bottom: 0;
  width: 100%;
}
.xh-star {
  color: red;
}
.van-radio-group .van-radio {
  margin-bottom: 8px;
}

div >>> .el-dialog .el-dialog__body {
  padding: 0px;
  height: calc(100% - 115px);
}

.opinion-text {
  padding: 5px;
}
>>> .el-col-2 {
  width: 14.33333%;
}
>>> .el-col-22 {
  width: 85.66667%;
}
>>> .v-modal {
  z-index: z-index;
}
</style>
