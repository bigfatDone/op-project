<template>
  <el-dialog
    :title="isEdit ? '编辑授权部门' : '新增授权部门'"
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    append-to-body
    width="700px"
  >
    <el-form label-width="180px" :rules="rules" :model="form" ref="ruleForm">
      <el-form-item
        label="授权组织"
        :validate="{ required: true }"
        class="identity-item-bottom"
        required
      >
        <eipAuthSelector
          ref="eipOrgDialog1"
          v-model="mainQualifyList"
          :permissionList="orgPermissionList"
        />
      </el-form-item>
      <el-form-item label="是否可添加点将师" required>
        <ht-radio
          v-model="form.djsAdd"
          :options="[
            { key: '1', value: '是' },
            { key: '0', value: '否' }
          ]"
        />
      </el-form-item>
      <el-form-item label="是否可编辑个人资料" required>
        <ht-radio
          v-model="form.infoEdit"
          :options="[
            { key: '1', value: '是' },
            { key: '0', value: '否' }
          ]"
        />
      </el-form-item>
      <el-form-item label="是否可编辑服务内容" required>
        <ht-radio
          v-model="form.serviceEdit"
          :options="[
            { key: '1', value: '是' },
            { key: '0', value: '否' }
          ]"
        />
      </el-form-item>
      <el-form-item label="是否可编辑案例展示" required>
        <ht-radio
          v-model="form.caseEdit"
          :options="[
            { key: '1', value: '是' },
            { key: '0', value: '否' }
          ]"
        /> </el-form-item
      ><el-form-item label="是否可添加外部点将师" required v-if="false">
        <ht-radio
          v-model="form.outsideDjsAdd"
          :options="[
            { key: '1', value: '是' },
            { key: '0', value: '否' }
          ]"
        />
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submit('ruleForm')">确 定</el-button>
    </span>
  </el-dialog>
</template>
<script>
const eipAuthSelector = () =>
  import("@/components/selector/EipAuthSelector.vue");
import utils from "@/utils.js";
export default {
  name: "dj-configure-sub-dialog",
  props: {
    handleSub: Function,
    orgPermissionList: Array,
    qualifytypes: Array,
    qualifytypes1: Array
  },
  components: { eipAuthSelector },
  data() {
    return {
      dialogVisible: false,
      isEdit: false,
      form: {
        id: "",
        djsAdd: "0",
        infoEdit: "0",
        serviceEdit: "0",
        caseEdit: "0",
        outsideDjsAdd: "0",
        djAuthorityCandidateList: []
        // qualifyNames: "",
        // qualifyIds: ""
      },
      mainQualifyList: [],
      rules: {
        qualifyNames: [
          { required: true, message: "请选择授权组织", trigger: "change" }
        ]
      },
      index: -1
    };
  },
  watch: {
    mainQualifyList: function(newVal) {
      console.log(newVal, this.qualifytypes1);
      if (newVal && newVal.length) {
        let djAuthorityCandidateList = [];
        newVal.forEach(item => {
          let index = this.qualifytypes1.indexOf(item.type);
          if (index > -1 && index < this.qualifytypes.length) {
            let qualifyType = this.qualifytypes[index];
            let qualifyNames = item.name.split(",");
            let qualifyIds = item.id.split(",");
            if (qualifyNames && qualifyNames.length) {
              qualifyNames.forEach((obj, i) => {
                djAuthorityCandidateList.push({
                  qualifyType: qualifyType,
                  qualifyName: obj,
                  qualifyId: qualifyIds[i]
                });
              });
            }
          }
        });
        this.form.djAuthorityCandidateList = djAuthorityCandidateList;
      } else {
        this.form.djAuthorityCandidateList = [];
      }
    }
  },
  methods: {
    openDialog(data, index) {
      if (data) {
        this.isEdit = true;
        for (let key in this.form) {
          this.form[key] = data[key];
        }
        let mainQualifyList = [];
        if (
          data.djAuthorityCandidateList &&
          data.djAuthorityCandidateList.length
        ) {
          let qualifyList = this.orgPermissionList.map(item => {
            return {
              type: item.type,
              title: item.title,
              name: [],
              id: []
            };
          });
          data.djAuthorityCandidateList.forEach(item => {
            let index = this.qualifytypes.indexOf(item.qualifyType);
            if (index > -1 && index < qualifyList.length) {
              qualifyList[index].name.push(item.qualifyName);
              qualifyList[index].id.push(item.qualifyId);
            }
          });
          qualifyList.forEach(item => {
            if (item.name.length)
              mainQualifyList.push({
                type: item.type,
                title: item.title,
                name: item.name.join(","),
                id: item.id.join(","),
                authOrg: "",
                authOrgName: ""
              });
          });
        }
        this.mainQualifyList = mainQualifyList;
        this.index = index;
      } else {
        this.isEdit = false;
        this.mainQualifyList = [];
        this.form = {
          id: "",
          djsAdd: "0",
          infoEdit: "0",
          serviceEdit: "0",
          caseEdit: "0",
          outsideDjsAdd: "0",
          djAuthorityCandidateList: []
          // qualifyNames: "",
          // qualifyIds: ""
        };
        this.index = -1;
      }
      this.dialogVisible = true;
    },
    submit: function(formName) {
      var that = this;
      this.$refs[formName].validate(valid => {
        if (valid) {
          that.handleSub(
            that.isEdit,
            utils.deepClone(that.form),
            that.index,
            () => {
              that.dialogVisible = false;
            }
          );
        }
      });
    }
  }
};
</script>
<style scoped></style>
