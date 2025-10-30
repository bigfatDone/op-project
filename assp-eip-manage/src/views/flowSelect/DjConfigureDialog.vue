<template>
  <el-dialog
    :title="this.isEdit ? '编辑点将配置' : '新增点将配置'"
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    append-to-body
    :before-close="onCancel"
    top="5vh"
  >
    <el-form ref="form" :model="form" label-width="200px" :rules="rules">
      <el-form-item label="事业部" required prop="businessLineId">
        <el-select
          v-model="form.businessLineId"
          placeholder="请选择事业部"
          v-if="!this.isEdit"
        >
          <el-option
            v-for="(item, index) in businessLineList"
            :key="index"
            :value="item.businessLineId"
            :label="item.businessLine"
            @click.native="changeBusinessLine(item.businessLine, index)"
          ></el-option>
        </el-select>
        <span v-else>{{ form.businessLine }}</span>
      </el-form-item>
      <el-form-item label="事业部编码">
        {{ form.businessLineId }}
      </el-form-item>
      <el-form-item label="点将类型" required prop="djType">
        <el-select
          v-model="form.djType"
          placeholder="请选择点将类型"
          v-if="!this.isEdit"
        >
          <el-option
            v-for="item in djTypeList"
            :key="item.djType"
            :value="item.djType"
            :label="item.djTypeName"
          ></el-option>
        </el-select>
        <span v-else>{{ getDjTypeName(form.djType) }}</span>
      </el-form-item>
      <el-form-item label="是否有外部点将权限" required>
        <ht-radio
          v-model="form.outsideDjsAdd"
          :options="[
            { key: '1', value: '是' },
            { key: '0', value: '否' }
          ]"
        />
      </el-form-item>
      <el-form-item label="是否有终端商场点将师权限" required>
        <ht-radio
          v-model="form.marketDjsManager"
          :options="[
            { key: '1', value: '是' },
            { key: '0', value: '否' }
          ]"
        />
      </el-form-item>
      <el-form-item
        label="可管点将师范围"
        required
        class="identity-item-bottom"
      >
        <eipAuthSelector
          ref="eipOrgDialog"
          v-model="djsQualifyList"
          :permissionList="orgPermissionList"
        />
      </el-form-item>
      <el-form-item label="主管理组织" required class="identity-item-bottom">
        <eipAuthSelector
          ref="eipOrgDialog1"
          v-model="mainQualifyList"
          :permissionList="orgPermissionList"
        />
      </el-form-item>
      <el-form-item label="授权可管理组织列表">
        <el-button icon="el-icon-plus" @click="openSubDialog()"
          >新增授权组织</el-button
        >
      </el-form-item>
      <div style="margin: 10px 20px 10px 50px">
        <el-table border :data="authorityList">
          <el-table-column
            type="index"
            width="50"
            align="center"
          ></el-table-column>
          <el-table-column label="授权组织" prop="qualifyNames" width="176px">
            <template v-slot="{ row }">
              <div
                v-for="(item, index) in formatAuthority(
                  row.djAuthorityCandidateList
                )"
                :key="index"
              >
                {{ item }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="是否可添加点将师" align="center">
            <template slot-scope="scope">
              {{ scope.row.djsAdd == "1" ? "是" : "否" }}
            </template>
          </el-table-column>
          <el-table-column label="是否可编辑个人资料" align="center">
            <template slot-scope="scope">
              {{ scope.row.infoEdit == "1" ? "是" : "否" }}
            </template>
          </el-table-column>
          <el-table-column label="是否可编辑服务内容" align="center">
            <template slot-scope="scope">
              {{ scope.row.serviceEdit == "1" ? "是" : "否" }}
            </template>
          </el-table-column>
          <el-table-column label="是否可编辑案例展示" align="center">
            <template slot-scope="scope">
              {{ scope.row.caseEdit == "1" ? "是" : "否" }}
            </template>
          </el-table-column>
          <el-table-column
            label="是否可添加外部点将师"
            align="center"
            v-if="false"
          >
            <template slot-scope="scope">
              {{ scope.row.outsideDjsAdd == "1" ? "是" : "否" }}
            </template>
          </el-table-column>
          <el-table-column
            label="是否可添加外部点将师"
            align="center"
            v-if="false"
          >
            <template slot-scope="scope">
              {{ scope.row.marketDjsManager == "1" ? "是" : "否" }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="90px">
            <template slot-scope="scope">
              <el-button
                @click="openSubDialog(scope.row, scope.$index)"
                type="text"
                size="small"
                >编辑</el-button
              >
              <el-button
                type="text"
                size="small"
                @click="deleSubItem(scope.$index)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
      <dj-configure-sub-dialog
        ref="subDialog"
        :handleSub="handleSub"
        :orgPermissionList="orgPermissionList"
        :qualifytypes="qualifytypes"
        :qualifytypes1="qualifytypes1"
      ></dj-configure-sub-dialog>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="onSubmit('form')">{{
        this.isEdit ? "保存编辑" : "立即创建"
      }}</el-button>
      <el-button @click="onCancel">取消</el-button>
    </span>
  </el-dialog>
</template>
<script>
import uc from "@/api/uc";
import req from "@/request.js";
const eipOrgSelector = () => import("@/components/selector/EipOrgSelector.vue");
const eipAuthSelector = () =>
  import("@/components/selector/EipAuthSelector.vue");
const djConfigureSubDialog = () => import("./DjConfigureSubDialog.vue");
export default {
  props: { allDjTypeList: Array, loadParam: Object },
  components: { eipAuthSelector, djConfigureSubDialog, eipOrgSelector },
  data() {
    return {
      dialogVisible: false,
      isEdit: false,
      form: {
        id: "",
        businessLine: "",
        businessLineId: "",
        djType: "",
        outsideDjsAdd: "0",
        marketDjsManager: "0",
        djsQualifyNames: "",
        djsQualifyIds: "",
        djsAuthorityCandidateList: [],
        djAuthorityCandidateList: []
        // qualifyNames: "",
        // qualifyIds: ""
      },
      rules: {
        businessLineId: [
          { required: true, message: "请选择事业部", trigger: "change" }
        ],
        djType: [
          { required: true, message: "请选择点将类型", trigger: "change" }
        ]
      },
      orgPermissionList: [
        { type: "everyone", title: "所有人" },
        { type: "user", title: "用户" },
        { type: "org", title: "部门" },
        { type: "pos", title: "岗位" }
      ],
      qualifytypes: ["everyone", "user", "department", "position"],
      qualifytypes1: ["everyone", "user", "org", "pos"],
      mainQualifyList: [],
      djsQualifyList: [],
      powerList: ["否", "是"],
      businessLineList: [],
      djTypeList: [],
      authorityList: [],
      loading: null
    };
  },
  watch: {
    mainQualifyList: function(newVal) {
      this.form.djAuthorityCandidateList = this.setAuthorityCandidateList(
        newVal
      );
    },
    djsQualifyList: function(newVal) {
      this.form.djsAuthorityCandidateList = this.setAuthorityCandidateList(
        newVal
      );
    }
  },
  methods: {
    setAuthorityCandidateList(newVal) {
      let djAuthorityCandidateList = [];
      if (newVal && newVal.length) {
        newVal.forEach(item => {
          let index = this.qualifytypes1.indexOf(item.type);
          if (index != -1) {
            if (index == 0) {
              djAuthorityCandidateList.push({
                qualifyType: "everyone",
                qualifyName: "所有人",
                qualifyId: "everyone"
              });
              return;
            }
            let qualifyType = this.qualifytypes[index];
            let qualifyNames = item.name ? item.name.split(",") : null;
            if (qualifyNames && qualifyNames.length) {
              let qualifyIds = item.id.split(",");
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
      }
      return djAuthorityCandidateList;
    },
    formatAuthority(list) {
      if (!list || !list.length) return [];
      var formatList = [
        { names: [], title: "所有人" },
        { names: [], title: "用户" },
        { names: [], title: "部门" },
        { names: [], title: "岗位" }
      ];
      list.forEach(item => {
        let index = this.qualifytypes.indexOf(item.qualifyType);
        if (index != -1) {
          formatList[index].names.push(item.qualifyName);
        }
      });
      return formatList.map(item => {
        if (item.names.length) {
          return item.title + ": " + item.names.join(", ");
        }
      });
    },
    openLoading() {
      this.loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
    },
    closeLoad() {
      this.loading && this.loading.close();
    },
    openDialog(data) {
      this.openLoading();
      if (this.businessLineList.length) {
        this.initData(data);
      } else {
        this.getAllDjTypeOrg(data);
      }
    },
    getAllDjTypeOrg(data) {
      let that = this;
      uc.getAllDjTypeOrg().then(res => {
        if (res && res.data && res.data.length) {
          let businessLineList = [];
          res.data.forEach(item => {
            item.djTypeName = that.getDjTypeName(item.djType);
            for (let i = 0; i < businessLineList.length; i++) {
              if (item.businessLineId == businessLineList[i].businessLineId) {
                businessLineList[i].djTypeList.push(item);
                return;
              }
            }
            businessLineList.push({
              businessLineId: item.businessLineId,
              businessLine: item.businessLine,
              djTypeList: [item]
            });
          });
          that.businessLineList = businessLineList;
          that.djTypeList = businessLineList[0].djTypeList;
          that.initData(data);
        } else {
          that.$message.error("没有获取到点将流程");
        }
      });
    },
    getDjTypeName(type) {
      for (let i = 0; i < this.allDjTypeList.length; i++) {
        if (type == this.allDjTypeList[i].key) {
          return this.allDjTypeList[i].name;
        }
      }
      return type;
    },
    setQualifyList(candidateList) {
      let mainQualifyList = [];
      if (candidateList && candidateList.length) {
        let qualifyList = this.orgPermissionList.map(item => {
          return {
            type: item.type,
            title: item.title,
            name: [],
            id: []
          };
        });
        candidateList.forEach(item => {
          let index = this.qualifytypes.indexOf(item.qualifyType);
          if (index != -1) {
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
      return mainQualifyList;
    },
    initData(data) {
      this.authorityList = [];
      if (data) {
        for (let key in this.form) {
          this.form[key] = data[key];
        }
        this.mainQualifyList = this.setQualifyList(
          data.djAuthorityCandidateList
        );
        this.djsQualifyList = this.setQualifyList(
          data.djsAuthorityCandidateList
        );
        this.isEdit = true;
        let that = this;
        req
          .get("${portal}/assp/djAuthority/v1/getDetail?id=" + data.id)
          .then(response => {
            if (response.data.data) {
              that.authorityList = response.data.data.authorityList;
            }
          });
      } else {
        for (let key in this.form) {
          this.form[key] = "";
        }
        this.form["outsideDjsAdd"] = "0";
        this.form["marketDjsManager"] = "0";
        this.mainQualifyList = [];
        this.djsQualifyList = [];
        this.isEdit = false;
      }
      this.closeLoad();
      this.dialogVisible = true;
    },
    changeBusinessLine(value, index) {
      this.form.businessLine = value;
      this.form.djType = "";
      this.djTypeList = this.businessLineList[index].djTypeList;
    },
    onSubmit(formName) {
      var that = this;
      this.$refs[formName].validate(valid => {
        if (valid) {
          that.handleSubmit();
        }
      });
    },
    handleSubmit() {
      for (let key in this.form) {
        if (["djsQualifyIds", "djsQualifyNames", "id"].indexOf(key) != -1)
          continue;
        if (!this.form[key]) {
          this.$message.warning("有必填项未填");
          return;
        }
      }
      this.openLoading();
      let that = this;
      var params = {};
      for (let key in this.form) {
        params[key] = this.form[key];
      }
      if (this.authorityList && this.authorityList.length) {
        let keyList = [
          "id",
          "infoEdit",
          "serviceEdit",
          "caseEdit",
          "djsAdd",
          "outsideDjsAdd",
          "marketDjsManager",
          "djAuthorityCandidateList"
        ];
        params.authorityList = [];
        this.authorityList.forEach(item => {
          let dataItem = {};
          item.outsideDjsAdd = item.djsAdd == "1" ? params.outsideDjsAdd : "0";
          item.marketDjsManager = "0";
          for (let i = 0; i < keyList.length; i++) {
            dataItem[keyList[i]] = item[keyList[i]];
          }
          params.authorityList.push(dataItem);
        });
      }
      req.post("${portal}/assp/djAuthority/v1/save", params).then(response => {
        that.closeLoad();
        if (response.data && response.data.code == "100000") {
          that.dialogVisible = false;
          that.$message.success(
            response.data.data || "更新点将部门授权配置表成功"
          );
          if (!that.isEdit) that.loadParam.pageBean.page = 1;
          that.$emit("load", that.loadParam);
        } else {
          that.$message.warning(
            response.data && response.data.message
              ? response.data.message
              : "保存点将部门授权配置表失败"
          );
        }
      });
    },
    onCancel() {
      this.$confirm("是否放弃保存修改？", "确认消息", {
        distinguishCancelAndClose: true,
        showCancelButton: true
      }).then(() => {
        this.dialogVisible = false;
      });
    },
    openSubDialog(data, index) {
      this.$refs.subDialog.openDialog(data, index);
    },
    deleSubItem(index) {
      this.$confirm("删除后授权组织将不再生效，是否确认删除?", "确认消息", {
        distinguishCancelAndClose: true,
        showCancelButton: true
      }).then(() => {
        this.authorityList.splice(index, 1);
      });
    },
    handleSub(type, data, index, func) {
      var djAuthorityList = data.djAuthorityCandidateList;
      if (!djAuthorityList || !djAuthorityList.length) {
        this.$message.warning("未选择授权组织!");
        return;
      }
      var mainDjAuthorityList = this.form.djAuthorityCandidateList;
      if (mainDjAuthorityList) {
        let qualifyName = this.compareDjAuthorityList(
          mainDjAuthorityList,
          djAuthorityList
        );
        if (qualifyName) {
          this.$message.warning(
            "授权组织" + qualifyName + "与主管理组织不能重复!"
          );
          return;
        }
      }
      for (let i = 0; i < this.authorityList.length; i++) {
        if (type && i == index) continue;
        let curDjAuthorityList = this.authorityList[i].djAuthorityCandidateList;
        let qualifyName = this.compareDjAuthorityList(
          curDjAuthorityList,
          djAuthorityList
        );
        if (qualifyName) {
          this.$message.warning("授权组织" + qualifyName + "不能重复!");
          return;
        }
      }
      if (type) {
        this.authorityList.splice(index, 1, data);
      } else {
        this.authorityList.push(data);
      }
      func();
    },
    compareDjAuthorityList(list, list1) {
      for (let i = 0; i < list.length; i++) {
        for (let j = 0; j < list1.length; j++) {
          if (
            list[i].qualifyType == list1[j].qualifyType &&
            list[i].qualifyId == list1[j].qualifyId
          ) {
            return list1[j].qualifyName;
          }
        }
      }
      return false;
    }
  }
};
</script>
<style scoped></style>
