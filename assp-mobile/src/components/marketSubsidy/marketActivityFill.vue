<template>
  <div style="width:100%;">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">{{ $route.query.name }}</span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <div class="form_btn">
        <van-button color="#fd8a2c" block @click="toAgent">开始填报</van-button>
      </div>
    </div>
  </div>
</template>

<script>
import { Toast } from "vant";
export default {
  name: "marketActivityDetail",
  data() {
    return {
      data: null,
      permission: null,
      isView: true,
      flowKey: this.$route.query.flowKey, //"ZDSJSDJTZ",
      classifyCode: this.$route.query.classifyCode || "",
      businessType: this.$route.query.businessType || "",
      bpmConfId: this.$route.query.bpmConfId || "",
      onlyProject: false
    };
  },
  computed: {},
  mounted() {
    if (this.flowKey) {
      this.toAgent();
    } else {
      Toast("未传入流程key");
    }
  },
  methods: {
    // 开始填报
    async toAgent() {
      const flag = await this.getMarketData();
      // 确保商场信息获取成功才给进入填报页面
      if (flag) {
        this.$router.push({
          path: "/noDraft/flowStart",
          query: {
            flowKey: this.flowKey
          }
        });
      } else {
        this.$dialog
          .confirm({
            showCancelButton: false,
            message: "商场信息获取失败，请返回上一页重新打开活动信息"
          })
          .then(() => {
            this.$router.back();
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
            queryOb["bpmConfId"] = this.bpmConfId;
            sessionStorage.setItem(
              "flowQueryOb",
              Base64.encode(JSON.stringify(queryOb))
            );
            resolve(true);
          } else {
            reject(false);
          }
        });
      });
    }
  },
  async created() {}
};
</script>
<style>
.list_content {
  position: fixed;
  bottom: 0;
  width: 100%;
}
</style>
