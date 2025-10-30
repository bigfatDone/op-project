<template>
  <el-main class="activity-page" v-loading="loading">
    <div class="header">
      <p>填报模板</p>
      <div>
        <!-- <el-button icon="el-icon-plus" size="mini">添加组合</el-button> -->
        <el-button
          icon="el-icon-plus"
          size="mini"
          :disabled="disabled"
          @click="handleAddFormField"
          v-if="
            !['audit', 'view'].includes(action) &&
              hasPermission('assp_subsidy_add_customer_button')
          "
          >添加字段</el-button
        >
        <el-button @click="modifyEntity" size="mini" v-if="$route.query.modify"
          >删除字段</el-button
        >
      </div>
      <div>
        图示：
        <el-tooltip content="选中该字段，可编辑属性" placement="top-start">
          <el-button size="mini" class="editFiled">可编辑字段</el-button>
        </el-tooltip>
        <el-tooltip
          content="事业线自定义添加的字段，可编辑属性"
          placement="top-start"
        >
          <el-button size="mini" class="entityFiled">自定义字段</el-button>
        </el-tooltip>
        <el-tooltip
          content="定义固定或涉及计算的字段，系统固定属性，不可随意修改"
          placement="top-start"
        >
          <el-button size="mini" class="systemFiled">不可编辑字段</el-button>
        </el-tooltip>
        <!-- <el-button size="mini" class="infoFiled">被隐藏字段</el-button> -->
      </div>
    </div>
    <el-container class="container" v-if="projectDetail">
      <el-main class="widget-form-container">
        <widget-panel
          v-if="widgetForm"
          ref="widgetForm"
          :data="widgetForm"
          :select.sync="widgetFormSelect"
          :selectWidgetList.sync="selectWidgetList"
        />
      </el-main>
      <el-aside width="350px" class="property-container">
        <property-panel
          :data.sync="widgetFormSelect"
          :widgetForm="widgetForm"
          :main-bo-fields.sync="mainBoFields"
          :isView="isView"
        />
      </el-aside>
      <div class="bottom-wrap" v-if="action !== 'audit'">
        <div class="left">
          <span v-if="isView">{{ statusList[projectDetail.status] }}</span>
        </div>
        <div class="center">
          <template v-if="action !== 'view'">
            <el-button
              type="primary"
              v-if="
                action !== 'audit' &&
                  !(projectDetail.type == 11 || projectDetail.type == 12)
              "
              @click="next('four')"
              >下一步</el-button
            >
            <template
              v-if="
                action !== 'audit' &&
                  (projectDetail.type == 11 || projectDetail.type == 12)
              "
            >
              <el-button type="primary" @click="next('three')"
                >存草稿</el-button
              >
              <el-button type="primary" @click="onSubmit('three')"
                >提交审核</el-button
              >
            </template>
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
    </el-container>
    <approve-list v-if="projectDetail" ref="ApproveList"></approve-list>
    <audit-form
      v-if="action === 'audit' && projectDetail"
      :data="projectDetail"
      @onShowApproveList="onShowApproveList"
      ref="AuditForm"
    ></audit-form>
  </el-main>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect.vue";
import OnlineForm from "@/components/flow/OnlineForm.vue";
import req from "@/request.js";
import WidgetPanel from "@/components/form/WidgetPanel.vue";
import PropertyPanel from "@/components/form/PropertyPanel.vue";
import AddFormField from "./components/AddFormField/index";
import AuditForm from "./components/AuditForm";
import ApproveList from "./components/ApproveList";
import ModifyEntityField from "./components/ModifyEntityField";
import PageBus from "@/components/eipControl/bus/PageBus.js";
import { LIMIT_LENGTH } from "./components/AddFormField/constact";
import PermissionMixins from "@/mixins/permission";
import AddRemark from "@/views/marketSubsidy/components/AddRemark";

export default {
  name: "two",
  mixins: [PermissionMixins],
  data() {
    return {
      widgetForm: null,
      projectDetail: null,
      widgetFormSelect: { options: { validateType: "" } },
      statusList: ["草稿", "待审批", "已审批", "被驳回"],
      selectWidgetList: [],
      mainBoFields: [],
      id: "",
      html: null,
      permission: null,
      isView: false,
      disabled: true,
      loading: false,
      defKey: "",
      isShowForm: false,
      isEdit: false,
      formData: null,
      formKey: "", // 表单别名
      boAlias: "" // 建模别名
    };
  },
  components: {
    OnlineForm,
    SubsidySelect,
    PropertyPanel,
    WidgetPanel,
    AuditForm,
    ApproveList,
    AddRemark
  },
  methods: {
    next(route) {
      this.onAddFormField(route);
    },
    onAudit() {
      this.$refs.AuditForm.onShow();
    },
    onShowApproveList(params = {}) {
      this.$refs.ApproveList.onShow(
        Object.assign({ id: this.projectDetail.id }, params)
      );
    },
    async onSubmit(route) {
      let remarks;
      if (this.$route.params && this.$route.params.action == "edit") {
        remarks = await AddRemark();
      }
      this.loading = true;
      // 保存表单（onAddFormField）后，提交审核（submitReviewProject）
      this.onAddFormField(route).then(async res => {
        if (!res) return;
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
              this.$router.push({
                path: `/marketSubsidyDetail/${this.$route.params.action}/${route}/${route}/`,
                query: this.$route.query
              });
            }
          })
          .catch(err => {
            this.loading = false;
            this.$message.error("接口请求异常");
          });
      });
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
              this.widgetForm.entityField.length >= LIMIT_LENGTH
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
    modifyEntity() {
      ModifyEntityField({
        fieldConfig: this.widgetForm.entityField
      }).then(form => {
        this.widgetForm.entityField = form;
      });
    },
    // route 跳转页面
    onAddFormField(route) {
      let url = `${window.context.portal}/assp/subsidiesProject/v1/saveFormJson`;
      this.disabled = true;
      let content = this.widgetForm;
      // content.entityField.splice(0, 4);
      content.entityField =
        content && content.entityField ? content.entityField : [];
      content = JSON.stringify(content);
      const postData = {
        id: this.$route.query.id,
        formBizTableName: this.projectDetail.formBizTableName,
        formVersion: this.projectDetail.formVersion,
        formData: content
      };
      return new Promise((resolve, reject) => {
        req
          .post(url, postData)
          .then(res => {
            this.disabled = false;
            console.log(res);
            if (res.status) {
              PageBus.$emit("listPage");
              this.$message.success("提交成功");
              resolve(true);
              // 下一步
              this.$router.push({
                path: `/marketSubsidyDetail/${this.$route.params.action}/${route}/${route}`,
                query: this.$route.query
              });
            }
          })
          .catch(err => {
            reject(false);
            this.disabled = false;
            this.$message.error("接口请求异常");
          });
      });
    },
    //关闭窗口
    close(isDelay) {
      let _me = this;
      if (isDelay) {
        setTimeout(function() {
          _me.$router.go(-1);
          _me.disabled = false;
        }, 2000);
      } else {
        _me.$router.go(-1);
        _me.disabled = false;
      }
      // start 关闭 路由 tag
      let crumbsList = JSON.parse(sessionStorage.getItem("crumbsList"));
      let list = crumbsList.filter(item => {
        return item.name != "supervisorActivityPage";
      });
      sessionStorage.setItem("crumbsList", JSON.stringify(list));
      // end 关闭 路由 tag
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
    },
    handleAddFormField() {
      AddFormField({
        data: this.widgetForm,
        formBizTableName: this.projectDetail.formBizTableName
      }).then(form => {
        const { entityFieldData, fieldData } = form;
        let content = this.widgetForm;
        content.entityField =
          content && content.entityField ? content.entityField : [];
        if (entityFieldData) content.entityField.push(entityFieldData);
        if (fieldData) content.list.push(fieldData);
      });
    }
  },
  created() {
    this.getRouterData();
  },
  mounted() {}
};
</script>

<style lang="scss" scoped>
.activity-page {
  min-width: 1080px;
  margin: 0px auto 0;
  background-color: #fff;
  padding-bottom: 220px;
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 20px;
    border-bottom: 1px solid #ebeef5;
    p {
      margin-right: 20%;
    }
  }
}
.widget-form-container {
  background: #fafafa;
  position: relative;
  padding: 0 5px;
  margin-top: 1px;
}
.container {
  height: calc(100vh - 261px);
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
.infoFiled {
  color: #999;
  background: #f8f8f8 !important;
  border: 1px solid #ccc;
}
.editFiled {
  color: #02a7f0;
  background: #fff !important;
  border: 1px solid #02a7f0;
}
.entityFiled {
  color: #02a7f0;
  background: #fff !important;
  border: 1px dashed #027db4;
}
.systemFiled {
  color: #000000;
  background: #fff !important;
  border: 1px dashed #000000;
}
</style>
