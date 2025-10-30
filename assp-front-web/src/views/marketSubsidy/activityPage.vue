<template>
  <el-main class="activity-page" v-loading="disabled">
    <subsidy-relationship
      ref="relationship"
      :typeList="typeList"
      @submit="receiveFormInfo"
    ></subsidy-relationship>
    <div class="header">
      <div v-if="project" class="info">
        <div>
          <span class="left">已选补贴制度项目：</span>
          {{ project.classifyName }} - {{ project.typeName }} -
          {{ project.year }}年 （{{ project.versionNo }}-
          {{ project.projectName }}）
          <el-button
            type="text"
            size="large"
            class="switch-btn"
            icon="el-icon-edit"
            v-if="action === 'add'"
            @click="$refs.relationship.onShow()"
            >切换</el-button
          >
        </div>
        <div>
          <span class="left">流程所属事业部：</span>
          {{ flowClassifyName }}
        </div>
        <div>
          <span class="left">项目时效：</span>{{ project.startDt }} 至
          {{ project.endDt }}
        </div>
        <div v-if="project.type != 11">
          <span class="left">补贴项目：</span>
          {{ adProjectName }}
        </div>
      </div>
    </div>
    <div
      style="min-width:1080px; margin: 0px auto 0; background-color: #fff;"
      v-if="isShowForm"
      class="activity-page-form"
    >
      <div class="form-content">
        <form v-if="html" data-vv-scope="custom-form">
          <ht-online-form
            class="custom-form"
            :html="html"
            :data="data"
            :permission="permission"
            :isView="true"
          />
        </form>
      </div>
      <div style="wdith:100%;text-align :center;padding-top:20px;">
        <template v-if="project.type == 14 && action === 'edit'">
          <el-button type="primary" @click="downloadQr">下载二维码</el-button>
          <el-button type="primary" @click="copyUrl">复制链接</el-button>
        </template>
        <el-button type="primary" @click="boSave" :disabled="disabled"
          >保存</el-button
        >
        <el-button type="error" @click="close">返回</el-button>
      </div>
      <div id="qrmsg" v-show="showQr">
        <canvas id="qrcodeImg"></canvas>
        <div class="qrmsg-txt">
          <span> 活动名称：</span>{{ this.data[this.boAlias].activity_name }}
        </div>
        <div class="qrmsg-txt">
          <span>所属事业部：</span>{{ flowClassifyName }}
        </div>
      </div>
    </div>
  </el-main>
</template>
<script>
import SubsidyRelationship from "./components/SubsidyRelationship";
import HtOnlineForm from "@/components/flow/OnlineForm.vue";
import utils from "@/utils.js";
import PageBus from "@/components/eipControl/bus/PageBus.js";
import { mapState } from "vuex";
import { defineComponent } from "vue-demi";
import req from "@/request.js";
import QRCode from "qrcode";
import * as htmlToImage from "html-to-image";
export default defineComponent({
  name: "activityPage",
  props: ["action"],
  data() {
    return {
      id: "",
      html: null,
      data: null,
      permission: null,
      disabled: false,
      isShowForm: false,
      formData: null,
      form: null, // 关系维护信息
      project: null, // 项目信息
      flowClassifyCode: "",
      finalFlowDef: "",
      formKey: "",
      boAlias: "",
      showQr: false,
      typeList: [
        {
          label: "广告补贴",
          value: "4"
        },
        {
          label: "装修补贴",
          value: "5"
        },
        {
          label: "卖场补贴",
          value: "6"
        },
        {
          label: "样品补贴",
          value: "7"
        },
        {
          label: "其他补贴",
          value: "8"
        },
        {
          label: "装修/样品补贴",
          value: "9"
        },
        {
          label: "卖场补贴",
          value: "10"
        },
        {
          label: "通用补贴(集团)",
          value: "11"
        },
        {
          label: "通用补贴(经销商)",
          value: "12"
        },
        {
          label: "调整补贴",
          value: "13"
        },
        {
          label: "特批申请",
          value: "14"
        }
      ]
    };
  },
  components: { HtOnlineForm, SubsidyRelationship },
  computed: {
    ...mapState({
      ucDic: state => state.ucenterDic.dictObj
    }),
    flowClassifyName({ ucDic, flowClassifyCode }) {
      if (ucDic && flowClassifyCode) {
        const ucDicList = ucDic["ROOT_market_classify"];
        ucDicList.push({
            value: "OP-JTGG",
            label: "集团公共事业部"
          },
          {
            value: "OP-GD0",
            label: "欧派营销广东事业部"
          }
        );
        const nameList = ucDicList.filter(x => x.value === flowClassifyCode);
        return nameList[0].label;
      } else {
        return "";
      }
    },
    adProjectName({ ucDic, boAlias, data }) {
      if (ucDic && data && data[boAlias]) {
        const typeList = data[boAlias].ad_type.split(",");
        const ucDicList = [
          ...ucDic["ROOT_ASSP_ad_subsidy_project"],
          ...ucDic["ROOT_ASSP_market_subsidy_project"],
          ...ucDic["ROOT_ASSP_decoration_sample_subsidy_project"],
          ...ucDic["ROOT_ASSP_common_subsidy_project"],
          ...ucDic["ROOT_ASSP_special_project"]
        ];
        const nameList = ucDicList.filter(x => typeList.includes(x.value));
        return nameList.map(i => i.label).join("，");
      } else {
        return "";
      }
    }
  },
  methods: {
    getUrl() {
      return `${req.getContext().mobile}/marketActivitySpecialDetail?detailId=${
        this.id
      }&formKey=${this.formKey || "jtyxbthd"}&name=${
        this.data[this.boAlias].activity_name
      }&boAlias=${this.boAlias || "yxhdjbxx"}`;
    },
    // 下载二维码
    downloadQr() {
      const _this = this;
      _this.showQr = true;
      setTimeout(() => {
        QRCode.toCanvas(document.getElementById("qrcodeImg"), _this.getUrl(), {
          width: 220,
          margin: 1
        });
        htmlToImage
          .toPng(document.getElementById("qrmsg"))
          .then(function(dataUrl) {
            const link = document.createElement("a");
            link.download = `${
              _this.data[_this.boAlias].activity_name
            }二维码.png`;
            link.href = dataUrl;
            link.click();
          });
      }, 100);
    },
    // 复制链接
    copyUrl() {
      this.$copyText(this.getUrl()).then(() => {
        this.$message.success("确定并复制链接成功");
      });
    },
    //保存
    boSave() {
      utils.getOnlineFormData(true).then(formDataStr => {
        // let data = {
        //   boAlias: this.boAlias,
        //   boData: utils.parseToJson(formDataStr)
        // };
        // console.log(utils.parseToJson(formDataStr));
        const formData = utils.parseToJson(formDataStr);
        const data = formData[this.boAlias];
        let postData = {
          activityType: 0, //0活动填报，1常用填报
          activityName: data.activity_name,
          content: data.content,
          startDt: data.start_dt,
          endDt: data.end_dt,
          projectKey: this.project.projectKey,
          finalFlowDef: this.finalFlowDef,
          flowClassifyCode: this.flowClassifyCode,
          receiver: (data.receiver && JSON.stringify(data.receiver)) || "",
          attachments: data.attachments,
          adType: data.ad_type,
          bpmConfId: data.bpmConfId
        };
        if (this.action === "edit") {
          postData.id = this.id;
        }
        this.disabled = true;
        this.$store
          .dispatch("subsidyMarketing/subsidiesActivitySave", postData)
          .then(res => {
            if (!res.data.status) {
              return;
            }
            this.$message.success(
              this.action === "edit" ? "修改成功" : "创建成功"
            );
            PageBus.$emit("acticityPage");
            this.close();
          })
          .finally(() => {
            this.disabled = false;
          });
      });
    },
    typeListFilter(val) {
      const index = this.typeList.findIndex(_ => {
        return _.value == val;
      });
      return this.typeList[index].label;
    },
    //关闭窗口
    close() {
      const crumbsList = JSON.parse(sessionStorage.getItem("crumbsList"));
      const newCrumbsList = crumbsList.filter(item => {
        return item.name !== "marketSubsidyActivityPage";
      });
      sessionStorage.setItem("crumbsList", JSON.stringify(newCrumbsList));
      this.$router.go(-1);
    },
    // 获取子组件传值
    receiveFormInfo(val, project, params) {
      console.log({ val, project, params });
      if (!val || !project) return;
      this.form = val;
      this.project = project;
      this.boAlias = val.boAlias;
      this.formKey = val.formKey;
      this.isShowForm = false;
      this.html = null;
      this.data = null;
      this.permission = null;
      this.flowClassifyCode = params.confClassifyCode;
      this.finalFlowDef = params.finalFlowDef;
      this.getForm(val, params);
    },
    // 获取编辑的数据
    getRouterData() {
      if (this.$route.query) {
        let query = this.$route.query;
        this.id = query.id;
        this.formKey = query.formKey;
        this.boAlias = query.boAlias;
      }
    },
    getForm(val, params) {
      let _me = this;
      let data = {
        formKey: val ? val.formKey : _me.formKey,
        boAlias: val ? val.boAlias : _me.boAlias,
        id: "",
        action: "add"
      };
      _me.$store.dispatch("form/getTemplateForm", data).then(rep => {
        if (rep.result) {
          _me.data = rep.data;
          _me.data[data.boAlias].type = _me.$route.query.projectType;
          if (rep.permission) {
            _me.permission = rep.permission;
          }
          _me.html = rep.form.formHtml;
          if (this.action === "add") {
            _me.data[data.boAlias].attachments = this.project.attachments;
            // 用classify_code classify_name 这两个字段放 项目时效 的开始结束时间
            _me.data[data.boAlias].classify_code = this.project.startDt;
            _me.data[data.boAlias].classify_name = this.project.endDt;
            _me.data[data.boAlias].ad_type = params.projectType;
            _me.data[data.boAlias].type = params.businessType;
            _me.data[data.boAlias].bpmConfId = params.bpmConfId;
            _me.isShowForm = true;
          } else {
            this.getACtivityDetail();
          }
          eval(rep.form.diyJs); //打开debugger
        }
      });
    },
    getACtivityDetail() {
      const _me = this;
      this.form = {};
      this.project = null;
      this.$store
        .dispatch("subsidyMarketing/subsidiesActivityJson", { id: this.id })
        .then(res => {
          const data = res.data.data;
          this.data[this.boAlias].activity_name = data.activityName;
          this.data[this.boAlias].content = data.content;
          this.data[this.boAlias].start_dt = data.startDt;
          this.data[this.boAlias].end_dt = data.endDt;
          this.data[this.boAlias].receiver = data.receiver;
          this.data[this.boAlias].ad_type = data.adType;
          this.data[this.boAlias].type = data.mainProject.type;
          this.data[this.boAlias].bpmConfId = data.bpmConfId;
          _me.data[this.boAlias].attachments = data.attachments;
          this.flowClassifyCode = data.flowClassifyCode;
          this.form.businessOnlineId = data.classifyCode;
          this.form.businessOnline = data.classifyName;
          this.form.businessType = data.type;
          this.project = data.mainProject;
          this.finalFlowDef = data.finalFlowDef;
          _me.isShowForm = true;
        });
    }
  },
  created() {
    this.$store.dispatch("ucenterDic/actionLoadDic");
  },
  mounted() {
    this.showQr = false;
    if (this.action === "edit") {
      this.getRouterData();
      this.getForm();
    } else {
      this.$refs.relationship.onShow();
    }
  }
});
</script>

<style lang="scss" scoped>
.info {
  .switch-btn {
    padding: 0;
  }
  div {
    margin: 0 0 13px;
  }
  div:last-child {
    margin: 0;
  }
  .left {
    display: inline-block;
    width: 120px;
    text-align: right;
  }
}
.header {
  display: flex;
  justify-content: space-between;
  margin: 15px 0;
}
.activity-page {
  padding-top: 0;
}
>>> .form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

>>> .form-table > thead > tr > th,
>>> .form-table > tbody > tr > th {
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

>>> .form-table > tbody > tr > th > span,
>>> .form-table > thead > tr > th > span {
  color: #f00;
}

>>> .form-table > tbody > tr > th,
>>> .form-table > tbody > tr > td,
>>> .form-table > tfoot > tr > td,
>>> .form-table > thead > tr > th {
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

>>> div[aria-invalid="true"] + small,
>>> small.error-message {
  display: block;
  margin-top: 8px;
  color: #f56c6c;
  font-size: 12px;
  font-weight: bold;
  line-height: 1;
}
.activity-page-form {
  position: relative;
}
#qrmsg {
  padding: 10px;
  width: 340px;
  height: 300px;
  text-align: center;
  background-color: white;
}
.qrmsg-txt {
  text-align: left;
  span {
    text-align: right;
    display: inline-block;
    width: 100px;
    padding-top: 10px;
  }
}
</style>
