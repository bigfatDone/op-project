<template>
  <div class="showroomApply">
    <div class="applyHeader">请选择申请流程</div>
    <div class="applyClassify">
      <div class="classifyHeader">申请事业部</div>
      <el-button-group>
        <el-button
          v-for="item in classifyArr"
          :key="item.code"
          size="mini"
          :type="form.classify == item.code ? 'primary' : 'default'"
          @click="changeClassify(item)"
          >{{ item.name }}</el-button
        >
      </el-button-group>
    </div>
    <div class="applyFlow">
      <div class="flowHeader">申请类型</div>
      <el-button-group>
        <el-button
          v-for="item in applyType"
          :key="item.code"
          size="mini"
          :type="form.applyType == item.name ? 'primary' : 'default'"
          @click="changeApplyType(item)"
          >{{ item.name }}</el-button
        >
      </el-button-group>
    </div>
    <div class="applyBtn">
      <el-button type="primary" @click="toApply">开始申请</el-button>
    </div>
  </div>
</template>

<script>
import CurrentUser from "@/currentUser";
import allClassifyList from "./allClassifyList.js";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
export default {
  name: "showroomApply",
  data() {
    return {
      form: {
        classify: "",
        classifyName: "",
        applyType: "",
        applyTypeCode: "",
        applyTypeTableKey: ""
      },
      allClassifyArr: [],
      classifyArr: [],
      applyType: [
        { name: "展厅参观", code: "ztcgsqlc", tableKey: "ztcgsqd" },
        { name: "团购使用展厅", code: "zttgsqlc", tableKey: "zttgsqd" }
      ],
      flowId: ""
    };
  },
  async created() {
    await this.getAllClassifyDic();
    this.getClassifyList();
  },
  methods: {
    getAllClassifyDic() {
      return new Promise(resolve => {
        let { ROOT_market_classify, getTreeDictData } = useDictData([
          "ROOT_market_classify"
        ]);
        getTreeDictData("ROOT_market_classify").then(res => {
          this.allClassifyArr = [];
          ROOT_market_classify.value.forEach(item => {
            if (item.value != "OP-WY0") {
              this.allClassifyArr.push({ name: item.label, code: item.value });
            }
          });
          resolve(true);
        });
      });
    },
    getClassifyList() {
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      let url =
        "${ucenterapi}/internal/org/getOrgBelongMarketClassifyByOrgId?orgId=" +
        user.attributes.orgId;
      this.classifyArr = [];
      this.$http.get(url).then(response => {
        if (
          response.status === 200 &&
          response.data &&
          response.data.data &&
          response.data.data.length
        ) {
          response.data.data.forEach(item => {
            this.allClassifyArr.forEach(it => {
              if (item.orgBelongMarketClassify === it.code) {
                this.classifyArr.push(it);
              }
            });
          });
        }
      });
    },
    getFlowId() {
      return new Promise((resolve, reject) => {
        let querys = [
          {
            property: "defKey",
            value: this.form.applyTypeCode,
            group: "main",
            operation: "LIKE",
            relation: "AND"
          },
          {
            property: "is_main_",
            value: "Y",
            group: "main",
            operation: "LIKE",
            relation: "AND"
          }
        ];
        let data = {
          pageBean: { page: 1, pageSize: 10, total: 0 },
          querys
        };
        this.$store.dispatch("oftenFlow/getFlowId", data).then(res => {
          if (res.status === 200) {
            if (res.data && res.data.rows && res.data.rows.length) {
              resolve(res.data.rows[0].defId);
            } else {
              this.$message("当前流程还未配置，请联系管理员！");
              reject(false);
            }
          }
        });
      });
    },
    changeClassify(item) {
      this.form.classify = item.code;
      this.form.classifyName = item.name;
    },
    changeApplyType(item) {
      this.form.applyType = item.name;
      this.form.applyTypeCode = item.code;
      this.form.applyTypeTableKey = item.tableKey;
    },
    async getMarketData() {
      return new Promise((resolve, reject) => {
        let queryOb = {};
        let user = JSON.parse(sessionStorage.getItem("currentUser"));
        queryOb["user"] = user;
        let url =
          "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
          user.attributes.orgId +
          "&orgBelongMarketClassify=" +
          this.form.classify;
        this.$http.get(url).then(response => {
          if (response.status) {
            if (response.data.data.length) {
              response.data.data[0].orgStoreAdminTel = "";
              if (response.data.data[0].orgStoreAdminId) {
                let adminTelUrl =
                  "${ucenterapi}/internal/user/getUserById?userId=" +
                  response.data.data[0].orgStoreAdminId;
                this.$http.get(adminTelUrl).then(res => {
                  if (res.status) {
                    if (res.data && res.data.data) {
                      response.data.data[0].orgStoreAdminTel =
                        res.data.data.mobile;
                    }
                    queryOb["org"] = response.data.data[0];
                    queryOb["classifyCode"] = this.form.classify;
                    queryOb["classifyName"] = this.form.classifyName;
                    queryOb["applyType"] = this.form.applyType;
                    queryOb["applyTypeCode"] = this.form.applyTypeCode;
                    queryOb["applyTypeTableKey"] = this.form.applyTypeTableKey;
                    sessionStorage.setItem(
                      "flowQueryOb",
                      Base64.encode(JSON.stringify(queryOb))
                    );
                    resolve(true);
                  }
                });
              } else {
                queryOb["org"] = response.data.data[0];
                queryOb["classifyCode"] = this.form.classify;
                queryOb["classifyName"] = this.form.classifyName;
                queryOb["applyType"] = this.form.applyType;
                queryOb["applyTypeCode"] = this.form.applyTypeCode;
                queryOb["applyTypeTableKey"] = this.form.applyTypeTableKey;
                sessionStorage.setItem(
                  "flowQueryOb",
                  Base64.encode(JSON.stringify(queryOb))
                );
                resolve(true);
              }
            } else {
              this.$message("当前事业部下找不到商场信息，请联系商场管理员处理");
              reject(false);
            }
          }
        });
      });
    },
    async toApply() {
      if (!this.form.classify) {
        this.$message("请选择申请事业部");
        return;
      }
      if (!this.form.applyType) {
        this.$message("请选择申请类型");
        return;
      }
      sessionStorage.removeItem("flowQueryOb");
      await this.getMarketData();
      this.getFlowId().then(res => {
        this.$router.push({
          path: "/agentStart/" + res + "/0?name=changeSent"
        });
      });
    }
  }
};
</script>

<style scoped>
.applyHeader {
  font-size: 20px;
}
.applyClassify,
.applyFlow {
  padding-top: 16px;
}
.classifyHeader,
.flowHeader {
  padding-bottom: 10px;
}
.applyBtn {
  padding-top: 20px;
}
</style>
