<template>
  <el-dialog width="50%" title="案例信息" :visible.sync="dialogFormVisible">
    <el-form
      :model="data"
      label-width="120px"
      data-vv-scope="sysExternalUniteForm"
    >
      <el-form-item label="案例名称">
        <el-input v-model="data.name"></el-input>
      </el-form-item>
      <el-form-item label="案例简介">
        <el-input v-model="data.caseIntroduction"></el-input>
      </el-form-item>
      <el-form-item label="案例素材">
        <el-tag
          :key="index"
          type="warning"
          v-for="(tag, index) in caseMaterialsList"
          closable
          :disable-transitions="false"
          @click="downloadFile(tag)"
          @close="caseMaterialsList.remove(tag)"
        >
          {{ tag.fileName }}
        </el-tag>

        <HtFileUpload
          v-if="caseMaterialsList.length < 20"
          msg="最多只能上传20个附件"
          ref="htFileUpload"
          style="margin-left: 10px;"
          accept="jpg,png,ico,jpeg,doc,docx,xls,xlsx,ppt,pptx,mp4,mov,m4v,3gp,3g2,wmv,avi,asf,rm,rmvb,flv,mpeg,mpg"
          uploadType="UserWechatQRCode"
          name="上传"
          @uploadSuccess="uploadSuccess"
        ></HtFileUpload>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="dialogFormVisible = false">取 消</el-button>
      <el-button type="primary" @click="onConfirm">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { Loading } from "element-ui";
import req from "@/request.js";
import { mapState } from "vuex";
import HtFileUpload from "@/components/dialog/HtFileUpload.vue";
import { AuthParams } from "@/helper/constant";
export default {
  name: "CaseEditDialog",
  components: { HtFileUpload },
  data() {
    return {
      dialogFormVisible: false,
      data: {},
      index: undefined,
      caseMaterialsList: [],
      selectlist: []
    };
  },
  computed: mapState({
    actionUrl: function() {
      return req.getContext().portal + "/system/file/v1/upload?" + AuthParams();
    }
  }),
  created() {
    this.$validator = this.$root.$validator;
  },
  methods: {
    downloadFile(tag) {
      req.downloadFile(req.getContext().oss + tag.filePath, tag.fileName);
    },
    uploadSuccess(data) {
      this.caseMaterialsList.push(data.file);
    },
    onConfirm() {
      this.dialogFormVisible = false;
      if (this.caseMaterialsList.length > 0) {
        this.data.caseMaterials = JSON.stringify(this.caseMaterialsList);
      }
      this.$emit("onConfirm", { djsCase: this.data, index: this.index });
    },
    closeDialog() {
      this.dialogFormVisible = false;
      this.caseMaterialsList = [];
      this.data = {};
      this.index = undefined;
      this.$nextTick(() => {
        this.$refs.htFileUpload.clearFiles();
      });
    },
    showDialog(data, index) {
      this.dialogFormVisible = true;
      this.data = data;
      if (this.data.caseMaterials) {
        this.caseMaterialsList = JSON.parse(this.data.caseMaterials);
      }
      this.index = index;
    },
    success(response) {},
    progress() {
      Loading.service("文件上传中");
    },
    beforeAvatarUpload(file) {}
  }
};
</script>

<style scoped>
.el-tag + .el-tag {
  margin-left: 10px;
}
</style>
