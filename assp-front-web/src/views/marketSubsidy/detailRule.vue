<template>
  <el-main class="rule-page">
    <rule-data-view
      ref="ruleDataView"
      :formKey="formKey"
      :projectId="id"
      :disabled="action === 'view' || action === 'audit'"
      :fieldOptions="fieldOptions"
      :exceptRuleViews="['rule_hidden']"
      @get-current-def="getCurrentDef"
    ></rule-data-view>
    <div style="height: 100px;"></div>
    <div class="bottom-wrap" v-if="action !== 'audit'">
      <div class="left">
        <span v-if="isView"> {{ statusLabel }}</span>
      </div>
      <div class="center">
        <template v-if="action !== 'view'">
          <!-- <el-button type="primary" v-if="action === 'audit'" @click="onAudit"
            >审核</el-button
          > -->
          <el-button type="primary" v-if="action !== 'audit'" @click="next"
            >存草稿</el-button
          >
          <el-button type="primary" v-if="action !== 'audit'" @click="onSubmit"
            >提交审核</el-button
          >
        </template>
      </div>
      <div class="right">
        <el-button
          v-if="isView"
          type="text"
          @click="onShowApproveList({ isCompare: true })"
          >查看审批记录</el-button
        >
      </div>
    </div>
    <audit-form
      v-if="action === 'audit' && projectDetail"
      :data="projectDetail"
      @onShowApproveList="onShowApproveList"
      ref="AuditForm"
    ></audit-form>
    <approve-list v-if="projectDetail" ref="ApproveList"></approve-list>
  </el-main>
</template>
<script>
import AuditForm from "./components/AuditForm";
import AddRemark from "@/views/marketSubsidy/components/AddRemark";
import ApproveList from "./components/ApproveList";
import rules from "@/api/rules";
function getCanConfigField(config, fieldList, result) {
  if (Array.isArray(config)) {
    config.forEach(c => getCanConfigField(c, fieldList, result));
  } else {
    if (config.fieldPath && fieldList.some(x => x === config.fieldPath)) {
      result.push(config);
    } else if (config.list || config.columns) {
      const _list = config.list || config.columns;
      getCanConfigField(_list, fieldList, result);
    }
  }
}
export default {
  name: "two",
  props: ["action"],
  data() {
    return {
      projectDetail: null,
      statusList: ["草稿", "待审批", "已审批", "被驳回"],
      id: "",
      disabled: true,
      isView: false,
      formKey: "", // 表单别名
      widgetForm: null,
      currentDef: null,
      fieldOptions: []
    };
  },
  components: {
    AuditForm,
    ApproveList,
    AddRemark
  },
  computed: {
    statusLabel() {
      if (this.projectDetail) {
        return this.statusList[this.projectDetail.status];
      } else {
        return "";
      }
    }
  },
  watch: {
    widgetForm: {
      handler(val) {
        if (val && this.currentDef) {
          this.handleCurrentDef(this.currentDef, val);
        }
      },
      deep: true
    },
    currentDef: {
      handler(val) {
        if (val && this.widgetForm) {
          this.handleCurrentDef(val, this.widgetForm);
        }
      },
      deep: true
    }
  },
  methods: {
    getCurrentDef(val) {
      this.currentDef = val;
    },
    handleCurrentDef(currentDef, widgetForm) {
      const condition_fields = currentDef.condition_fields;
      const fieldList = condition_fields.map(i =>
        `${i.field_name}`.replace("#", ".")
      );
      const _res = [];
      getCanConfigField(widgetForm, fieldList, _res);
      const selectFields = _res
        .filter(x => x.ctrlType === "select")
        .map(i => {
          return {
            field: i.name,
            table: i.tableName,
            desc: i.desc,
            options: i.options.options.map(o => {
              return {
                label: o.value,
                value: o.key
              };
            })
          };
        });
      this.fieldOptions = selectFields;
    },
    next() {
      // 下一步
      this.$router.push({
        path: `/marketSubsidyDetail/${this.$route.params.action}/three/three/`,
        query: this.$route.query
      });
    },
    onAudit() {
      this.$refs.AuditForm.onShow();
    },
    async onSubmit() {
      let remarks;
      // TODO: 先校验规则是否合法
      const _checkParams = {
        ucDictName: "ROOT_ASSP_subsidy_calculate",
        formRuleList: this.$refs.ruleDataView.allRuleData.map(i => {
          const _id = i.id;
          delete i.id;
          return {
            id: _id,
            projectId: this.id,
            content: JSON.stringify(i)
          };
        }),
        calculationField: "dyfo_yf_subsidy_assp#bu_tie_ji_suan_fang_shi",
        ruleName: ""
      };
      const res = await rules.checkRuleLegal(_checkParams);
      if (!res.status) {
        return;
      }
      if (this.$route.params && this.$route.params.action == "edit") {
        remarks = await AddRemark();
      }
      this.loading = true;
      this.$store
        .dispatch("subsidyMarketing/submitReviewProject", {
          projectId: this.id,
          approveOpinion: remarks.remark,
          attachment: remarks.attachment
        })
        .then(res => {
          this.loading = false;
          if (res.data.status) {
            this.$message.success("提交成功，审核通过后制度即可生效。");
            this.next();
          }
        })
        .catch(err => {
          this.loading = false;
          this.$message.error("接口请求异常");
        });
    },
    onShowApproveList(params = {}) {
      this.$refs.ApproveList.onShow(
        Object.assign({ id: this.projectDetail.id }, params)
      );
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
            this.$emit("onTypeChange", this.projectDetail.type);
            this.$route.query.formKey = this.projectDetail.formKey;
            this.$route.query.defKey = this.projectDetail.defKey;
            // this.widgetForm = data;
            this.widgetForm = JSON.parse(this.projectDetail.formData);
            if (
              this.widgetForm.entityField &&
              this.widgetForm.entityField.length >= 5
            ) {
              this.disabled = true;
            }
          }
        })
        .catch(err => {
          this.disabled = false;
          this.$message.error("接口请求异常");
        });
    },
    // 获取编辑的数据
    getRouterData() {
      if (this.$route.query) {
        let query = this.$route.query;
        this.id = query.id;
        this.formKey = query.formKey;
        this.action = this.$route.params.action;
        this.isView = ["audit", "view"].includes(this.action);
        if (this.id) {
          this.getDetail();
        }
      }
    }
  },
  created() {
    this.getRouterData();
  },
  mounted() {}
};
</script>
<style lang="scss" scoped>
.rule-page {
  padding-bottom: 160px;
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
  z-index: 100;
  align-items: center;
  .left {
    color: #a30014;
    text-shadow: 1px 0px 3px white;
    font-size: 16px;
  }
}
</style>
