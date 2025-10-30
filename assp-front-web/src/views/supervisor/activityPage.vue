<template>
  <el-main class="activity-page">
    <div style="min-width:1080px; margin: 0px auto 0; background-color: #fff;">
      <div class="form-content">
        <form v-if="html" data-vv-scope="custom-form">
          <online-form
            class="custom-form"
            :html="html"
            :data="data"
            :permission="permission"
            :isView="isView"
          />
        </form>
      </div>
      <div style="wdith:100%;text-align :center;padding-top:20px;">
        <el-button
          type="success"
          v-if="startFlow && startFlow != 'false'"
          @click="start"
          :disabled="disabled"
          >发起流程</el-button
        >
        <el-button type="primary" @click="boSave" :disabled="disabled"
          >提交</el-button
        >
        <el-button type="error" @click="close">返回</el-button>
      </div>
    </div>
  </el-main>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect.vue";
import OnlineForm from "@/components/flow/OnlineForm.vue";
import utils from "@/utils.js";
import req from "@/request.js";

export default {
  name: "formContent",
  props: ["action"],
  data() {
    return {
      id: "",
      html: null,
      data: null,
      permission: null,
      isView: true,
      disabled: false,
      startFlow: false,
      defKey: "",
      isShowForm: false,
      isEdit: false,
      formData: null,
      formKey: "", // 表单别名
      boAlias: "" // 建模别名
    };
  },
  components: { OnlineForm, SubsidySelect },
  methods: {
    //启动
    start() {
      utils.getOnlineFormData(true).then(formDataStr => {
        let data = { flowKey: this.defKey };
        data.data = Base64.encode(formDataStr);
        this.disabled = true;
        this.$store
          .dispatch("storeProcess/start", data)
          .then(() => {
            this.close(true);
          })
          .catch(() => {
            this.disabled = false;
          });
      });
    },
    //保存
    boSave() {
      utils.getOnlineFormData(true).then(formDataStr => {
        const formData = utils.parseToJson(formDataStr);
        console.log("formDataStr", formData);
        // 督查任务填报 的活动创建，用另外的接口
        // if (formData.yxhdjbxx.process_key === "dcrwtb") {
        this.boSaveSuperviseActivity(formData);
        // return;
        // }
        // let data = {
        //   boAlias: this.boAlias,
        //   boData: formData
        // };
        // this.disabled = true;
        // let url = "form/boSave";
        // let params = data;
        // this.$store.dispatch(url, params).then(result => {
        //   if (result.state || result.status === 200) {
        //     if (result.state) {
        //       this.$message.success(result.message);
        //     } else {
        //       this.$message.success(result.data.message);
        //     }
        //     this.close(true);
        //   } else {
        //     this.disabled = false;
        //   }
        // });
      });
    },
    // 督查活动 保存
    boSaveSuperviseActivity(formData) {
      let url = window.context.portal + "/assp/activityCommon/v1/saveActivity";
      let params = {
        departmentId: formData.yxhdjbxx.department_id, // 所属部门
        type: formData.yxhdjbxx.type, // 填报类型
        pictures: formData.yxhdjbxx.pictures, // 封面图
        attachments: formData.yxhdjbxx.attachments, // 活动附件
        activityName: formData.yxhdjbxx.activity_name,
        typeName: formData.yxhdjbxx.type_name,
        // type: 0,
        status: 1,
        content: formData.yxhdjbxx.content,
        processName: formData.yxhdjbxx.process_name,
        processKey: formData.yxhdjbxx.process_key,
        processType: null,
        startDt: formData.yxhdjbxx.start_dt,
        endDt: formData.yxhdjbxx.end_dt,
        boAlias: formData.yxhdjbxx.bo_alias,
        formKey: "kfdd"
      };
      // 所属流程 的查看范围 字段不一样
      if (formData.yxhdjbxx.process_key === "dcrwtb") {
        // 督查 查看范围
        params.activityInstRelations = formData.dchd.activity_inst_relations.reduce(
          (prev, cur) => {
            prev.push({
              instSubject: cur.instSubject,
              instId: cur.instId,
              processKey: cur.processKey,
              processName: cur.processName,
              orgId: cur.orgId
            });
            return prev;
          },
          []
        );
      } else {
        // 备案 查看范围字段
        params.receiver = formData.yxhdjbxx.receiver;
      }
      // 编辑
      if (this.$route.query.id) {
        params.id = this.$route.query.id;
        params.deleted = 0;
      }
      this.disabled = true;
      req
        .post(url, params)
        .then(res => {
          if (res.status) {
            this.$message.success(res.data.message);
            this.close();
          }
        })
        .catch(err => {
          this.disabled = false;
          this.$message.error("接口请求异常");
        });
    },
    // 督查活动 详情
    getDetail(formData) {
      let url = window.context.portal + "/assp/activityCommon/v1/getJson";
      let params = {
        id: this.id,
        instId: ""
      };
      this.disabled = true;
      req
        .get(url, params)
        .then(res => {
          this.disabled = false;
          if (res.status) {
            const data = res.data;
            let formData = {
              yxhdjbxx: {
                department_id: data.departmentId, // 所属部门
                type: data.type, // 填报类型
                pictures: data.pictures, // 封面图
                attachments: data.attachments, // 活动附件
                activity_name: data.activityName, // 活动名称
                type_name: data.typeName,
                content: data.content,
                process_name: data.processName,
                process_key: data.processKey,
                start_dt: data.startDt,
                end_dt: data.endDt,
                bo_alias: data.boAlias,
                receiver: data.receiver
              },
              dchd: {
                activity_inst_relations: data.activityInstRelations
              }
            };
            this.data = formData;
          }
        })
        .catch(err => {
          this.disabled = false;
          this.$message.error("接口请求异常");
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
        this.boAlias = query.boAlias;
        if (this.id) {
          this.getDetail();
        }
      }
    },
    getForm(val) {
      let _me = this;
      let data = {
        formKey: val ? val.form_key : _me.formKey,
        boAlias: val ? val.bo_alias : _me.boAlias,
        id: "", // _me.id ? _me.id : ""
        action: _me.action
      };
      _me.$store.dispatch("form/getTemplateForm", data).then(rep => {
        if (rep.result) {
          // 新建的时候，需要用 建模数据初始化表单
          if (!_me.id) _me.data = rep.data;
          if (rep.permission) {
            _me.permission = rep.permission;
          }
          _me.html = rep.form.formHtml;
          // if (val) {
          //   _me.data.yxhdjbxx = Object.assign(_me.data.yxhdjbxx, val);
          //   _me.data.yxhdjbxx.process_key !== ""
          //     ? (_me.isShowForm = true)
          //     : (_me.isShowForm = false);
          // } else {
          //   _me.isShowForm = true;
          // }
          eval(rep.form.diyJs); //打开debugger
        }
      });
    }
  },
  created() {
    this.getRouterData();
  },
  mounted() {
    this.getForm();
  }
};
</script>

<style lang="stylus" scoped>
.activity-page {
  padding-top: 0;
}
>>> .form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

>>> .form-table > thead > tr > th, >>> .form-table > tbody > tr > th {
  text-align: right;
  color: #666;
  font-weight: normal;
}

>>> .form-table > tbody > tr > th.group-th {
  text-align: left;
  background: #f9f9f9;
  font-weight: bold;
}

>>> .form-table > thead > tr.sub-table-header > th {
  text-align: center;
  background: #fafafa;
}

>>> .form-table > tbody > tr > th > span, >>> .form-table > thead > tr > th > span {
  color: #f00;
}

>>> .form-table > tbody > tr > th, >>> .form-table > tbody > tr > td, >>> .form-table > tfoot > tr > td, >>> .form-table > thead > tr > th {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  padding: 10px;
  min-width: 0;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
}

>>> .form-table > tfoot > tr > td {
  padding: 5px 10px;
}

.form-container {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 10px;
}

.form-container > span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.form-content {
  padding: 11px 0;
}

>>> div[aria-invalid='true'] + small, >>> small.error-message {
  display: block;
  margin-top: 8px;
  color: #f56c6c;
  font-size: 12px;
  font-weight: bold;
  line-height: 1;
}
</style>
