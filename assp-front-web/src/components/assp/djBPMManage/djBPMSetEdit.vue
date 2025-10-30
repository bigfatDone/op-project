<template>
  <div class="BPM_set_detail" v-loading.fullscreen.lock="fullscreenLoading">
    <div class="BPM_set_detail_title">{{ $route.meta.name }}</div>
    <el-form label-width="150px" ref="form" :model="formData" :rules="rules">
      <EipDjRelatSelector
        ref="djRelate"
        isBPM
        v-model="selectData"
        :getDataType="[1]"
        isShowFlow
        isOneline
        canGetFlowKey
        :defaultShow="3"
        :businessLineAttr="{ permission }"
        :djTypeAttr="{ permission }"
        :flowAttr="{ permission }"
      ></EipDjRelatSelector>
      <el-form-item label="单据类型">
        费用类
      </el-form-item>
      <el-row>
        <el-col :span="12">
          <el-form-item label="是否当年承担" prop="specialBear">
            <ht-select
              v-model="formData.specialBear"
              v-if="permission != 'r'"
              :options="[
                { key: 1, value: '是' },
                { key: 0, value: '否' }
              ]"
              placeholder="请选择是否当年承担"
            />
            <span v-else>{{ formData.specialBear ? "是" : "否" }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="经办人" prop="applyPersonName">
            <EipUserSelector
              :single="true"
              v-if="permission != 'r'"
              v-model="formData.applyPersonName"
              :config="{
                account: 'formData.applyPersonN',
                departmentId: 'applyDepartmentId'
              }"
              v-form
            />
            <span v-else>{{ formData.applyPersonName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经办部门">
            {{ formData.applyDeptName }}
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12" v-if="false">
          <el-form-item label="部门审核人" prop="deptApproveName">
            <EipUserSelector
              :single="true"
              v-if="permission != 'r'"
              v-model="formData.deptApproveName"
              :config="{
                account: 'formData.deptApproveNo'
              }"
              v-form
            />
            <span v-else>{{ formData.deptApproveName }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12" v-if="false">
          <el-form-item label="是否需要财务审核" prop="financialAudit">
            <ht-select
              v-model="formData.financialAudit"
              v-if="permission != 'r'"
              :options="[
                { key: '是', value: '是' },
                { key: '否', value: '否' }
              ]"
              placeholder="请选择是否需要财务审核"
            />
            <span v-else>{{ formData.financialAudit }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="发生变更财务通知人" prop="financialAuditName">
            <EipUserSelector
              :single="true"
              v-if="permission != 'r'"
              v-model="formData.financialAuditName"
              :config="{
                account: 'formData.financialAuditAccount'
              }"
              v-form
            />
            <span v-else>{{ formData.financialAuditName }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label=" 费用物料名称" prop="materialCode">
            <ht-select
              v-model="formData.materialCode"
              :permission="permission"
              :options="materialList"
              placeholder="请选择费用物料名称"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="选择同步节点" prop="syncTaskNode">
            <ht-select
              v-model="formData.syncTaskNode"
              :permission="permission"
              :options="taskNodeList"
              placeholder="请选择同步节点"
            />
            <div style="width: 470px;line-height: 20px; color:#aaa;">
              默认是点将单结束后自动同步，选择节点后则该节点结束后进行自动同步。
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <div class="dialog-footer" style="text-align: center;">
          <el-button @click="onCancel()">返回</el-button>
          <el-button
            @click="onConfirm()"
            v-if="permission == 'w'"
            type="primary"
            >确定</el-button
          >
        </div>
      </el-row>
      <div
        style="text-align: center; color:#aaa; line-height: 60px;"
        v-if="permission == 'w'"
      >
        注：确定后，以上配置只会对新发起的流程生效，已发起的流程不生效。
      </div>
    </el-form>
    <benefit-org
      ref="BenefitOrg"
      :loading="orgLoading"
      :pageBean.sync="pageOrg"
      @getK3OrgList="getK3OrgList"
      @onBenefitOrgChange="onBenefitOrgChange"
      :tableList="benefitOrgList"
    ></benefit-org>
    <benefit-dept
      ref="BenefitDept"
      :loading="deptLoading"
      :pageBean.sync="pageDept"
      @getK3DepartmentList="getK3DepartmentList"
      @onBenefitDepChange="onBenefitDepChange"
      :tableList="benefitDeptList"
    ></benefit-dept>
  </div>
</template>
<script>
import req from "@/request.js";
import EipDjRelatSelector from "@/components/eipControl/EipDjRelatSelector.vue";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import BenefitOrg from "@/views/marketSubsidy/components/BenefitOrgList";
import BenefitDept from "@/views/marketSubsidy/components/BenefitDeptList";
import _uniqBy from "lodash/uniqBy";
import K3 from "@/api/k3";
export default {
  name: "djBPMSetEdit",
  components: {
    EipDjRelatSelector,
    EipUserSelector,
    BenefitOrg,
    BenefitDept
  },
  data() {
    const materialList = [
      { key: "G80060732", value: "点将费用G80060732" },
      {
        key: "G80060705",
        value: "点将费用-MTDS系统商场点将服务费G80060705"
      }
    ];
    return {
      fullscreenLoading: false,
      permission: this.$route.params.type ? "r" : "w",
      selectData: this.$route.query || {
        businessOnlineId: "",
        djType: "",
        flowKey: ""
      },
      applyDepartmentId: "",
      materialList: materialList,
      formData: {
        applyDeptCode: "",
        applyDeptName: "",
        applyPersonN: "",
        applyPersonName: "",
        benefitDeptCode: "",
        benefitDeptName: "",
        benefitOrgCode: "",
        benefitOrgId: "",
        benefitOrgName: "",
        deptApproveName: "",
        deptApproveNo: "",
        documentType: 1,
        financialAuditAccount: "",
        financialAuditName: "",
        financialAudit: "否", //默认值为否
        materialCode: materialList[0].key,
        materialName: "",
        specialBear: "",
        syncTaskNode: "",
        syncTaskNodeName: "",
        deleted: 0
      },
      rules: {
        specialBear: [
          { required: true, message: "请选择是否当年承担", trigger: "change" }
        ],
        applyPersonName: [
          {
            required: true,
            message: "请选择经办人",
            trigger: ["blur", "change"]
          }
        ],
        deptApproveName: [
          { required: true, message: "请选择部门审核人", trigger: "blur" }
        ],
        financialAudit: [
          {
            required: true,
            message: "请选择是否需要财务审核",
            trigger: "change"
          }
        ],
        financialAuditName: [
          {
            required: true,
            message: "请选择配置发生变更财务通知人",
            trigger: "blur"
          }
        ],
        materialCode: [
          {
            required: true,
            message: "请选择费用物料名称",
            trigger: "change"
          }
        ],
        // benefitOrgName: [
        //   {
        //     required: true,
        //     message: "请选择收益/承担部门组织",
        //     trigger: "change"
        //   }
        // ],
        // benefitDeptName: [
        //   {
        //     required: true,
        //     message: "请选择收益/承担部门",
        //     trigger: "change"
        //   }
        // ],
        syncTaskNode: [
          { required: true, message: "请选择同步节点", trigger: "change" }
        ]
      },
      isConfirm: false,
      taskNodeList: [],
      benefitOrgList: [], // K3组织列表
      benefitDeptList: [], //  K3 部门列表
      orgLoading: false,
      deptLoading: false,
      keywordOrg: "",
      keywordDept: "",
      pageOrg: {
        pageNo: 1,
        pageSize: 5
      },
      pageDept: {
        pageNo: 1,
        pageSize: 5
      },
      oriData: null
    };
  },
  computed: {
    isAdmin({ $currentUser }) {
      let isAdmin = $currentUser.isAsspAdmin();
      let isAsspSysAdmin = $currentUser.isAsspSysAdmin();
      let isAsspGroupAdmin = $currentUser.isAsspGroupAdmin();
      return isAdmin || isAsspSysAdmin || isAsspGroupAdmin;
    }
  },
  watch: {
    formData: {
      handler: function(val, oldVal) {
        if (this.isConfirm) {
          this.valueChange();
        }
      },
      deep: true
    },
    'selectData.flowKey': {
      handler: function(val, oldVal) {
        if (val && oldVal && val != oldVal) { 
          this.taskNodeList = [];
          this.formData.syncTaskNode = "";
        }
        this.getTaskNodeList(val);
      }
    },
    applyDepartmentId(nval) {
      if (!nval) {
        this.formData.applyDeptCode = "";
        this.formData.applyDeptName = "";
        return;
      }
      req
        .get(
          "${ucenterapi}/internal/department/getDepartmentById?departmentId=" +
            nval
        )
        .then(res => {
          if (res && res.data && res.data.data && res.data.data.parentIds) {
            let parentIds = res.data.data.parentIds.split(",");
            let parentIdsNames = res.data.data.parentIdsName.split(".");
            let index = parentIds.length > 2 ? 2 : parentIds.length - 1;
            this.formData.applyDeptCode = parentIds[index];
            this.formData.applyDeptName = parentIdsNames[index];
          } else {
            this.formData.applyDeptCode = "";
            this.formData.applyDeptName = "";
          }
        });
    }
  },
  created() {
    this.getK3OrgList(); // 获取K3组织编码
    if (this.$route.params && this.$route.params.id) {
      this.getDetail(this.$route.params.id);
    }
  },
  methods: {
    getDetail(id) {
      this.fullscreenLoading = true;
      req
        .get("${portal}/assp/DjCostBpmConf/v1/getJson?id=" + id)
        .then(response => {
          this.fullscreenLoading = false;
          if (response && response.data && response.data.data) {
            let oriData = response.data.data;
            for (let key in this.formData) {
              this.formData[key] = oriData[key];
            }
            this.formData.financialAudit = "否"; //暂时设为否
            this.oriData = oriData;
          }
        });
    },
    setSyncTaskNodeName(val) {
      for (let i = 0; i < this.taskNodeList.length; i++) {
        if (this.taskNodeList[i].key == val) {
          return this.taskNodeList[i].value;
        }
      }
      return "";
    },
    getTaskNodeList(val) {
      if (val) {
        req
          .get(
            "${portal}/flow/node/v1/getNodeByDefKey?defKey=" +
              val +
              "&topDefKey="
          )
          .then(response => {
            var list = response && response.data && response.data.nodes;
            list = list && list.length ? list.slice(2) : null;
            var taskNodeList = [];
            if (list && list.length) {
              taskNodeList = list.map(obj => {
                return { key: obj.nodeId, value: obj.nodName };
              });
            }
            taskNodeList.push({ key: "end", value: "结束" });
            if (!this.formData.syncTaskNode) this.formData.syncTaskNode = "end";
            this.taskNodeList = taskNodeList;
          });
      }
    },
    onConfirm() {
      this.$refs.form.validate(valid => {
        this.isConfirm = true;
        if (valid) {
          var curFlow = this.$refs.djRelate.getSelectData();
          var param = { ...this.formData, ...curFlow };
          if (this.oriData) {
            param.id = this.oriData.id;
          }
          param.materialName =
            param.materialCode == this.materialList[0].key
              ? "点将费用"
              : "点将费用-MTDS系统商场点将服务费";
          param.syncTaskNodeName = this.setSyncTaskNodeName(param.syncTaskNode);
          this.fullscreenLoading = true;
          req.post("${portal}/assp/DjCostBpmConf/v1/save", param).then(res => {
            this.fullscreenLoading = false;
            if (res.data.status) {
              this.$message.success("保存成功");
              this.onCancel();
            }
          });
        } else {
          return false;
        }
      });
    },
    onCancel() {
      // start 关闭 路由 tag
      let crumbsList = JSON.parse(sessionStorage.getItem("crumbsList"));
      let list = crumbsList.filter(item => {
        return item.name != this.$route.name;
      });
      sessionStorage.setItem("crumbsList", JSON.stringify(list));
      // end 关闭 路由 tag
      this.$router.push("/djBPMSet");
    },
    valueChange() {
      this.$refs.form.validate(valid => {
        if (!valid) {
          return false;
        }
      });
    },
    // 获取k3组织列表
    async getK3OrgList(keyword = "", pageBean) {
      if (
        ((keyword || this.keywordOrg) && keyword !== this.keywordOrg) ||
        !pageBean
      ) {
        this.keywordOrg = keyword;
        this.pageOrg.pageNo = 1;
      }
      const option = {
        ...this.pageOrg
      };
      if (keyword) option.fName = keyword;
      this.orgLoading = true;
      const { status, data } = await K3.orgList(option).finally(
        () => (this.orgLoading = false)
      );
      if (status) {
        this.benefitOrgList = data;
      }
    },
    // 获取k3部门列表
    async getK3DepartmentList(params = {}) {
      const { keyword, pageBean } = params;
      if (
        ((keyword || this.keywordDept) && keyword !== this.keywordDept) ||
        !pageBean
      ) {
        this.keywordDept = keyword;
        this.pageDept.pageNo = 1;
      }
      const option = {
        fUseOrgId: this.formData.benefitOrgId,
        fUseOrgNo: this.formData.benefitOrgCode,
        ...this.pageDept
      };
      if (keyword) option.fName = keyword;
      this.deptLoading = true;
      const { status, data } = await K3.departmentList(option).finally(
        () => (this.deptLoading = false)
      );
      if (status) {
        this.benefitDeptList = data;
      }
    },
    // 承担组织变化时
    onBenefitOrgChange(fUseOrgId) {
      this.formData.benefitDeptName = "";
      this.formData.benefitDeptCode = "";
      this.formData.benefitOrgId = fUseOrgId;
      const benefitOrg = this.benefitOrgList.find(
        bo_ => bo_.fOrgId === fUseOrgId
      );
      if (benefitOrg) {
        this.formData.benefitOrgName = benefitOrg.fName;
        this.formData.benefitOrgCode = benefitOrg.fNumber;
        this.getK3DepartmentList();
      }
    },
    onBenefitDepChange(fNumber) {
      this.formData.benefitDeptCode = fNumber;
      const benefitDept = this.benefitDeptList.find(
        bo_ => bo_.fNumber === fNumber
      );
      if (benefitDept) {
        this.formData.benefitDeptName = benefitDept.fName;
      }
    },
    // 打开收益/承担部门组织
    openBenefitOrg() {
      this.$refs.BenefitOrg.onShow(this.formData.benefitOrgId);
    },
    // 打开受益/承担部门
    openBenefitDept() {
      if (!this.formData.benefitOrgId) {
        this.$message.warning("请先选择收益/承担部门组织!");
        return;
      }
      this.$refs.BenefitDept.onShow(this.formData.benefitDeptCode);
    }
  }
};
</script>
<style lang="scss" scoped>
.BPM_set_detail {
  // min-width: 1000px;
  padding: 5px 3%;
}
.BPM_set_detail_title {
  font-size: 16px;
  font-weight: bold;
  line-height: 60px;
}
.el-button {
  width: 120px;
  margin: 20px 30px;
}
</style>
