<template>
  <el-dialog
    title="转办设置"
    :visible.sync="delegateDialog"
    :close-on-click-modal="false"
    append-to-body
  >
    <el-form  v-form>
      <table cellspacing="0" cellpadding="0" border="0" class="form-table" >
        <tbody>
          <tr>
            <th style="width: 100px;">
              <span class="xh-star">*</span>转办人员：
            </th>
            <td>
              <EipUserSelector
                  :single="true"
                  @onConfirm="onConfirmUserSelector"
                  placeholder="转办人员"
                  v-model="users"
                  append-to-body
                  readonly="readonly"
                  result-array
                  :config="{
                    id: 'usersIds'
                  }"
                ></EipUserSelector>
            </td>
          </tr>
          <tr>
            <th style="width: 100px;">
              <span class="xh-star">*</span>转办说明：
            </th>
            <td colspan="3"><OpinionText ref="opinionText" /></td>
          </tr>
          <tr>
            <th style="width: 100px;">附件上传：</th>
            <td colspan="3"><FileUpload ref="fileUpload" /></td>
          </tr>
        </tbody>
      </table>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="primary" @click="confirm" size="small">确 定</el-button>
      <el-button @click="cancel" size="small">取 消</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { mapState, mapActions } from "vuex";
import OpinionText from "@/components/common/opinionText.vue";
import FileUpload from "@/components/common/fileUpload.vue";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import { Message } from "element-ui";
import utils from "@/utils.js";

export default {
  name: "taskToDelegate",
  props: ["taskId"],
  components: { OpinionText, FileUpload,EipUserSelector },
  data() {
    return {
      delegateDialog: false,
      users: "",
      userIds:"",
      token: utils.getUrlKey("token")
    };
  },
  computed: mapState({
    rows: state => state.storeProcess.rows
  }),
  methods: {
    onConfirmUserSelector(a,b,c){
      if(a &&a.length>0){
        this.$nextTick(()=>{
          this.users = a.extractByKey("name").join();
          this.userIds = a.extractByKey("id").join();
        });
      }
      
    },
    //鼠标点击页面其他其他位置不关闭弹框
    handleClose(done) {
      this.delegateDialog = true;
    },
    //取消
    cancel() {
      this.delegateDialog = false;
    },
    //确认
    confirm() {
      if (this.users == "" || this.users == null) {
        Message.warning("请选择转办人员");
        return;
      } else if (this.$refs.opinionText.getOpinion() == "") {
        Message.warning("请填写转办说明");
        return;
      }
      
      let files = "";
      if (this.$refs.fileUpload.getFiles() != "") {
        files = JSON.stringify(this.$refs.fileUpload.getFiles());
      }
      let data = {
        taskId: this.taskId,
        messageType: "inner",
        opinion: this.$refs.opinionText.getOpinion(),
        files: files,
        userId: this.userIds
      };
      // loading
      this.$loading({ fullscreen: true });
      this.$store.dispatch("storeProcess/delegate", data).then(() => {
        // loading close
        this.$loading().close();
        if (this.token != null) {
          window.close();
        } else {
          this.$router.go(-1);
        }
      }).catch((e)=> {
        this.$loading().close();
      });
    }
  }
};
</script>

<style lang="stylus" scoped>
.el-dialog__footer {
  padding: 10px 20px;
  padding-top: 10px;
  text-align: right;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
}

.form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

.form-table th {
  text-align: right;
  color: #666;
}

.form-table th > span {
  color: #f00;
}

.form-table th, .form-table td {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  padding: 10px;
  min-width: 0;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
}

.xh-star {
  color: red;
}
</style>
