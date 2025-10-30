<template>
  <div style="width:100%;">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">{{ $route.query.name }}</span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <div class="form_content">
        <form v-if="html" data-vv-scope="custom-form" v-form>
          <online-form
            v-if="isGetData"
            class="custom-form"
            :html="html"
            :data="data"
            :permission="permission"
            :isView="isView"
          />
        </form>
      </div>
      <div class="form_btn">
        <van-button v-if="html" color="#fd8a2c" block @click="toAgent"
          >开始填报</van-button
        >
      </div>
    </div>
  </div>
</template>

<script>
import OnlineForm from "@/components/flow/OnlineForm.vue";
import marketSubsidy from "@/api/marketSubsidy.js";
import { Toast } from "vant";
import { BUSINESS_TYPE } from "@/helper/constant";
export default {
  name: "marketActivitySpecialDetail",
  components: { OnlineForm },
  data() {
    return {
      html: null,
      detail: null,
      data: null,
      permission: null,
      isView: true,
      flowKey: "",
      classifyCode: "",
      businessType: "",
      mainProject: "",
      bpmConfId: "",
      activityDetail: {},
      isGetData: false
    };
  },
  computed: {
    onlyProject() {
      const boAlias = this.$route.query.boAlias;
      const adTypeStr = this.data[boAlias].ad_type;
      const adTypeList = adTypeStr.split(",");
      return adTypeList.length === 1 && adTypeStr.indexOf("project") > -1;
    }
  },
  methods: {
    // 开始填报
    async toAgent() {
      const hasAut = await this.hashAuthority();
      const flag = await this.getMarketData();
      if (!flag && !hasAut) {
        Toast("您没有权限，请联系您的商场管理员！");
        return;
      }
      // 确保商场信息获取成功才给进入填报页面
      const addsAut = await this.addMarketsToAuthority();
      if (flag && addsAut) {
        this.$router.push({
          path: "/flowStart",
          query: {
            flowKey: this.flowKey,
            toList: true
          }
        });
      } else {
        this.$dialog
          .confirm({
            showCancelButton: false,
            message: "商场信息获取失败，请重试"
          })
          .then(() => {
            // this.$router.back();
          });
      }
    },
    // 获取商场信息
    async getMarketData() {
      return new Promise((resolve, reject) => {
        let queryOb = {};
        let user = JSON.parse(sessionStorage.getItem("currentUser"));
        queryOb["user"] = user;
        let url =
          "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
          user.attributes.orgId +
          "&orgBelongMarketClassify=" +
          this.classifyCode;
        this.$http.get(url).then(response => {
          if (response.status && response.data.data.length) {
            if (!response.data.data[0].orgJoinDate.includes(":")) {
              response.data.data[0].orgJoinDate = `${response.data.data[0].orgJoinDate} 00:00:00`;
              response.data.data[0].deleted = "0";
            }
            let orgData = null;
            if (this.onlyProject) {
              const gongchengOrgData = response.data.data.filter(
                i => i.orgChannelName && i.orgChannelName.indexOf("工程") > -1
              );
              orgData = gongchengOrgData[0];
            } else {
              orgData = response.data.data[0];
            }
            queryOb["org"] = orgData;
            queryOb["activityId"] = this.$route.query.detailId;
            queryOb["activityName"] = this.$route.query.name;
            queryOb["businessType"] = this.businessType;
            queryOb["classifyCode"] = this.classifyCode;
            const filterBpmConfList = this.mainProject.bpmConfList.filter(
              i =>
                !i.confClassifyCode ||
                i.confClassifyCode === orgData.orgBelongMarketClassify
            );
            this.mainProject.bpmConfList = filterBpmConfList;
            queryOb["mainProject"] = this.mainProject;
            queryOb["bpmConfId"] = this.bpmConfId;
            if (this.$route.query.processKey === "dcrwtb") {
              queryOb[
                "activityInstRelations"
              ] = this.data.yxhdjbxx.activityInstRelations;
            }
            queryOb["adType"] = this.data.yxhdjbxx.ad_type;
            sessionStorage.setItem(
              "flowQueryOb",
              Base64.encode(JSON.stringify(queryOb))
            );
            resolve(true);
          } else {
            resolve(false);
          }
        });
      });
    },
    // 获取活动详情
    async getDetailData() {
      return new Promise(resolve => {
        marketSubsidy
          .getMarketActiveDetail({
            id: this.$route.query.detailId
          })
          .then(res => {
            // 附件有问题
            // 获取活动信息
            this.detail = res.data;
            this.isGetData = true;
            this.mainProject = res.data.mainProject;
            this.bpmConfId = res.data.bpmConfId;
            this.classifyCode =
              res.data.flowClassifyCode || this.mainProject.classifyCode;
            const boAlias = this.$route.query.boAlias;
            this.data[boAlias].activity_name = res.data.activityName;
            this.data[boAlias].process_type =
              BUSINESS_TYPE[res.data.mainProject.type];
            this.data[boAlias].classify_name = this.getClassifyName(
              res.data.flowClassifyCode
            );
            this.data[boAlias].classify_code = res.data.mainProject.year;
            this.data[boAlias].start_dt = res.data.startDt;
            this.data[boAlias].end_dt = res.data.endDt;
            this.data[boAlias].create_dt = res.data.createDt;
            this.data[boAlias].content = res.data.content;
            this.data[boAlias].attachments = res.data.attachments;
            this.data[boAlias].ad_type = res.data.adType;
            this.flowKey = res.data.finalFlowDef || res.data.mainProject.defKey;
            resolve(true);
          });
      });
    },
    async getAllClassify() {
      this.classifyFlowRelation = await this.$store.dispatch(
        "oftenFlow/getMarketClassifyFlowRelation",
        {
          activityType: 0,
          type: 1
        }
      );
    },
    getClassifyName(classifyCode) {
      if (this.classifyFlowRelation.length) {
        const currentClassifyFlowRelation = this.classifyFlowRelation.find(
          x => x.classify === classifyCode
        );
        if (currentClassifyFlowRelation) {
          return currentClassifyFlowRelation.classifyName;
        } else {
          return classifyCode;
        }
      }
    },
    async hashAuthority() {
      const res = await marketSubsidy.hashAuthority({
        activityId: this.$route.query.detailId
      });
      if (!res.data || this.detail.status == 0) {
        return false;
      }
      return true;
    },
    async addMarketsToAuthority() {
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      const res = await marketSubsidy.addMarketsToAuthority({
        activityId: this.$route.query.detailId,
        orgNo: user.attributes.departmentNo
      });
      return res.status;
    }
  },
  async created() {
    let _me = this;
    let handler = function() {
      let data = {
        formKey: _me.$route.query.formKey + "mobile",
        boAlias: _me.$route.query.boAlias,
        id: "" // 督查任务填报 需要请求另外的接口 拿详情数据data
      };
      _me.$store.dispatch("form/getTemplateForm", data).then(async rep => {
        if (rep.result && rep.form) {
          _me.data = rep.data;
          if (rep.permission) {
            _me.permission = rep.permission;
          }
          _me.html = rep.form.formHtml;
          await _me.getAllClassify();
          await _me.getDetailData();
          eval(rep.form.diyJs); //打开debugger
        } else {
          Toast("当前流程匹配不到表单，请联系管理员！");
        }
      });
    };
    handler();
  }
};
</script>

<style lang="scss" scoped>
.base-main {
  background-color: #e9eef3;
}

.list_content {
}
.form_content {
  height: calc(100vh - 90px);
  overflow: scroll;
}
.form-btn {
  /*height 54px;*/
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

>>> .form-table-noBorder {
  border-top: 0px solid #ebeef5;
  border-left: 0px solid #ebeef5;
}
>>> .form-table-noBorder > tbody > tr > th,
>>> .form-table-noBorder > tbody > tr > td,
>>> .form-table-noBorder > tfoot > tr > td,
>>> .form-table-noBorder > thead > tr > th {
  border-right: 0px solid #ebeef5;
  border-bottom: 0px solid #ebeef5;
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
</style>
