<template>
  <div class="orderList">
    <div class="playOrderBtn">
      <el-input
        style="width: 400px;margin-right: 10px"
        placeholder="搜索客户姓名、订单编号、工厂合同自编号"
        v-model="orderListParams.searchKeyWord"
        size="small"
        clearable
      ></el-input>
      <el-button size="small" type="primary" @click="getOrderList"
        >搜索</el-button
      >
      <el-button
        v-if="orderType === 'task'"
        size="small"
        type="primary"
        @click="toPlayOrder"
        >我要下单</el-button
      >
    </div>
    <op-table :data="tableData.list" :maxHeight="300">
      <op-column
        v-for="column in tableKeyList"
        :key="column.prop"
        :type="column.type"
        :width="column.width"
        :template="column.template"
        :min-width="column.minWidth"
        :label="column.label"
        :prop="column.prop"
        :showTooltip="column.showTooltip"
      >
        <template slot-scope="scope">
          <span v-if="column.type === 'time'">{{
            scope.row[column.prop] | dataFormat("YYYY-MM-DD HH:mm:ss")
          }}</span>
          <span v-else-if="column.type === 'ucDic'">{{
            getUcDic(scope.row[column.prop], column.prop)
          }}</span>
          <span v-else-if="column.type === 'isIf'">{{
            scope.row[column.prop] ? "是" : "否"
          }}</span>
          <span v-else>{{ scope.row[column.prop] }}</span>
        </template>
      </op-column>
      <op-column
        fixed="right"
        label="操作"
        width="140"
        v-if="orderType === 'task'"
      >
        <template slot-scope="scope">
          <el-button
            v-if="scope.row.thirdPartyBusinessId"
            type="text"
            @click="orderEdit(scope.row)"
            >编辑</el-button
          >
          <el-button type="text" @click="orderView(scope.row)">查看</el-button>
        </template>
      </op-column>
    </op-table>
    <el-pagination
      class="tablePagination"
      @current-change="tabCurrentChange"
      :current-page="tableData.pageNo"
      :page-size="tableData.pageSize"
      layout="total, prev, pager, next"
      :total="tableData.total"
    >
    </el-pagination>
    <el-dialog
      title="工厂订单"
      custom-class="playOrderdialog"
      :visible.sync="playOrderdialog"
      :before-close="handleClose"
      fullscreen
    >
      <div>
        <iframe
          :src="iframeUrl"
          frameborder="0"
          width="100%"
          :height="`${iframeHeight}px`"
          referrerpolicy="no-referrer"
        ></iframe>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapState } from "vuex";
import { getCookie } from "@/helper/cookieExpand";

export default {
  name: "orderList",
  props: {
    orderType: {
      type: String,
      default: "task"
    }
  },
  data() {
    return {
      orderListParams: {
        serviceOrderIdInclude: [],
        orgId: "",
        searchKeyWord: ""
      },
      tableData: {
        allList: [],
        list: [],
        total: 0,
        pageNo: 1,
        pageSize: 5
      },
      tableKeyList: [
        { prop: "index", label: "序号", width: "50", type: "index" },
        { prop: "no", label: "订单编号", width: "150" },
        { prop: "mainContractNo", label: "主合同号", width: "200" },
        {
          prop: "productionOrderContractNo",
          label: "工厂合同自编号",
          width: "200"
        },
        { prop: "syncStatus", label: "是否传单", type: "isIf" },
        { prop: "syncDt", label: "传单时间", type: "time", width: "130" },
        { prop: "status", label: "订单状态", type: "ucDic" },
        { prop: "customerName", label: "客户姓名" },
        { prop: "brand", label: "品牌", type: "ucDic" },
        { prop: "category", label: "品类", type: "ucDic" },
        { prop: "orderType", label: "订单类型", type: "ucDic" },
        { prop: "productCategory", label: "产品类别", type: "ucDic" },
        { prop: "productChannel", label: "产品渠道", type: "ucDic" },
        { prop: "spaceProduct", label: "空间产品名", width: "90" },
        { prop: "creator", label: "创建人" },
        { prop: "createDt", label: "创建时间", type: "time", width: "130" },
        {
          prop: "lastUpdateDt",
          label: "最后更新时间",
          type: "time",
          width: "130"
        },
        { prop: "principal", label: "传单员" },
        { prop: "firstPrincipal", label: "首次传单人", width: "90" },
        {
          prop: "firstSyncDt",
          label: "首次传单时间",
          type: "time",
          width: "130"
        }
      ],
      productChannelList: [],
      playOrderdialog: false,
      playOrderUrl: "",
      iframeHeight: "",
      iframeUrl: "",
      orderPrePage: "",
      orderCreatePage: "",
      orderEditPage: "",
      orderViewPage: "",
      orderObj: {
        orgId: "",
        serviceOrderId: "",
        orderId: "",
        generateOrderType: ""
      },
      ucDic: {
        brand: [],
        category: [],
        productCategory: [],
        productChannel: [],
        orderType: [],
        status: []
      },
      brandList: []
    };
  },
  computed: {
    ...mapState({
      taskDetail: state => state.ssms.taskDetail,
      projectDetail: state => state.ssms.projectDetail
    })
  },
  async mounted() {
    this.setOrderObj();
    await this.getProductChannelList();
    this.getUserBrand();
    this.getOrderList();
    this.getOrderPage();
    this.watchOrderMessage();
    this.iframeHeight = window.innerHeight - 46;
  },
  methods: {
    setOrderObj() {
      if (this.orderType === "task") {
        this.orderObj.orgId = this.taskDetail.orgId;
        this.orderListParams.orgId = this.taskDetail.orgId;
      } else {
        this.orderObj.orgId = this.projectDetail.orgId;
        this.orderListParams.orgId = this.projectDetail.orgId;
      }
    },
    getProductChannelName(key) {
      let productChannelObj = this.productChannelList.find(x => x.key === key);
      return productChannelObj.label;
    },
    getUserBrand() {
      this.$http
        .get(
          "${ucenterapi}/internal/brand/getBrandListByUserId?userId=" +
            this.$currentUser.currentUser().userId
        )
        .then(result => {
          this.brandList = result.data.data;
        });
    },
    getProductChannelList() {
      return new Promise(resolve => {
        this.$http
          .post("${ucenterapi}/internal/dict/selectDictMapByCon", {
            dictTypeList: [
              "ROOT_brand",
              "ROOT_category",
              "ROOT_MTDS_order_type",
              "ROOT_product_category",
              "ROOT_ProductChannel",
              "ROOT_MTDS_pro_order_status"
            ]
          })
          .then(result => {
            const res = result.data;
            if (res.status) {
              const dicKey = [
                { key1: "brand", key2: "ROOT_brand" },
                { key1: "category", key2: "ROOT_category" },
                { key1: "orderType", key2: "ROOT_MTDS_order_type" },
                { key1: "productCategory", key2: "ROOT_product_category" },
                { key1: "productChannel", key2: "ROOT_ProductChannel" },
                { key1: "status", key2: "ROOT_MTDS_pro_order_status" }
              ];
              dicKey.forEach(item => {
                this.ucDic[item.key1] = res.data[item.key2].map(item => {
                  return {
                    label: item.label,
                    key: item.value
                  };
                });
              });
              resolve(true);
            }
          });
      });
    },
    getAllTaskId() {
      const allTaskId = [];
      if (
        this.projectDetail.flowCOList &&
        this.projectDetail.flowCOList.length
      ) {
        this.projectDetail.flowCOList.forEach(flow => {
          if (flow.nodeCOList && flow.nodeCOList.length) {
            flow.nodeCOList.forEach(node => {
              if (node.taskCOList && node.taskCOList.length) {
                node.taskCOList.forEach(task => {
                  if (task.orderEnable === "POSITIVE") {
                    allTaskId.push(task.id);
                  }
                });
              }
            });
          }
        });
      }
      return allTaskId;
    },
    async getOrderList(toUpData) {
      await this.getTaskOrderRelation();
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      const orderListParams = Object.assign({}, this.orderListParams);
      this.tableData.allList = [];
      this.tableData.total = 0;
      if (!this.orderListParams.serviceOrderIdInclude.length) {
        loading.close();
        return;
      }
      this.$http
        .post("${order}/productionOrderQuery/queryList", orderListParams)
        .then(result => {
          const res = result.data;
          if (res.status) {
            const data = res.data;
            data.sort((a, b) => {
              return (
                (b.firstSyncDt !== "" && b.firstSyncDt !== null) -
                  (a.firstSyncDt !== "" && a.firstSyncDt !== null) ||
                a.firstSyncDt - b.firstSyncDt
              );
            });
            this.tableData.allList = data;
            this.tableData.total = data.length;
            this.setCurrentList();
            if (toUpData) {
              this.$emit("updata");
            }
          } else {
            this.tableData.list = [];
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    setCurrentList() {
      const startIndex = (this.tableData.pageNo - 1) * this.tableData.pageSize;
      const endIndex = this.tableData.pageNo * this.tableData.pageSize;
      this.tableData.list = this.tableData.allList.slice(startIndex, endIndex);
    },
    tabCurrentChange(val) {
      this.tableData.pageNo = val;
      this.setCurrentList();
    },
    getOrderPage() {
      const token = getCookie("Oauth2-AccessToken");
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      let isReplaceTransmit = 1;
      if (user.attributes.departmentType.toLowerCase() !== "oppein") {
        isReplaceTransmit = 0;
      }
      this.orderPrePage = `${window.context.mtdsPc}/#/child/microapp-handbill/quickly-create-order?org-id=${this.orderObj.orgId}&order-properties=customization&generate-type=productionOrderGenerateFastStoreBuild&router-post-message=true&hidden=aside,header,footer&scenario-flay=serviceNoCreateFastStoreBuild&source-channel=142340&fast-build-scenario-flay=serviceOrderCreateFastStoreBuild&Oauth2-AccessToken=${token}`;
      this.orderCreatePage = `${window.context.mtdsPc}/#/child/microapp-handbill/retail-order/create-retail-order?type=newRetail&generateType=productionOrderGenerateFastStoreBuild&serviceOrderId=${this.orderObj.serviceOrderId}&generateOrderType=${this.orderObj.generateOrderType}&productChannel=&isReplaceTransmit=${isReplaceTransmit}&hidden=header,aside,footer&router-post-message=true&hidden-copy=true&show-close=true&thirdPartyBusinessId=${this.taskDetail.id}&Oauth2-AccessToken=${token}`;
      //productionOrderSaveFastStoreBuild
      this.orderEditPage = `${window.context.mtdsPc}/#/child/microapp-handbill/retail-order/compile-retail-order/${this.orderObj.orderId}?type=compile&generateType=productionOrderUpdateDefault&orderId=${this.orderObj.orderId}&serviceOrderId=${this.orderObj.serviceOrderId}&method=edit&generateOrderType=${this.orderObj.generateOrderType}&hidden=header,aside,footer&router-post-message=true&show-close=true&hidden-copy=true&Oauth2-AccessToken=${token}&isReplaceTransmit=${isReplaceTransmit}`;
      this.orderViewPage = `${window.context.mtdsPc}/#/child/microapp-handbill/view-order/create-retail-order/${this.orderObj.orderId}?type=check&orderId=${this.orderObj.orderId}&serviceOrderId=${this.orderObj.serviceOrderId}&method=view&status=0&generateOrderType=${this.orderObj.generateOrderType}&hidden=header,aside,footer&hidden-copy=true&show-close=true&Oauth2-AccessToken=${token}`;
    },
    getTaskOrderRelation() {
      return new Promise((resolve, reject) => {
        // orderType === 'task'
        let ajaxParams = {};
        if (this.orderType === "task") {
          ajaxParams.taskId = this.taskDetail.id;
          ajaxParams.projectInstanceId = this.taskDetail.projectInstanceId;
        } else {
          ajaxParams.projectInstanceId = this.projectDetail.id;
        }
        this.$http
          .post("${ssms}/projectOrderRelation/list", ajaxParams)
          .then(result => {
            const res = result.data;
            if (res.status) {
              this.orderListParams.serviceOrderIdInclude = [];
              res.data.forEach(item => {
                this.orderListParams.serviceOrderIdInclude.push(item.serviceId);
              });
              resolve(true);
            } else {
              reject(false);
            }
          });
      });
    },
    saveTaskOrderRelation(serviceOrderId) {
      return new Promise((resolve, reject) => {
        this.$http
          .post("${ssms}/projectOrderRelation/create", {
            taskId: this.taskDetail.id,
            serviceId: serviceOrderId,
            projectInstanceId: this.taskDetail.projectInstanceId
          })
          .then(result => {
            const res = result.data;
            if (res.status) {
              this.orderListParams.serviceOrderIdInclude.push(serviceOrderId);
              resolve(true);
            } else {
              reject(false);
            }
          });
      });
    },
    async watchOrderMessage() {
      window.addEventListener("message", async e => {
        console.log("message", e);
        if (e.data) {
          if (["cancel", "close"].includes(e.data.type)) {
            this.playOrderdialog = false;
            this.getOrderList();
          } else if (e.data.type === "create") {
            await this.saveTaskOrderRelation(e.data.data.serviceOrderId);
            this.orderObj.serviceOrderId = e.data.data.serviceOrderId;
            this.orderObj.generateOrderType = e.data.data.generateOrderType;
            this.getOrderPage();
            this.iframeUrl = this.orderCreatePage;
          } else if (e.data.type === "save") {
            const currentIframeUrl = this.iframeUrl;
            this.orderObj.orderId = e.data.data;
            this.getOrderPage();
            if (currentIframeUrl.includes("verification-my-order")) {
              this.iframeUrl = `${this.orderEditPage}&verification-my-order=true`;
            } else {
              this.iframeUrl = this.orderEditPage;
            }
          } else if (e.data.type === "transmit") {
            setTimeout(() => {
              this.playOrderdialog = false;
              this.getOrderList(true);
            }, 3000);
          } else if (e.data.type === "goLogin") {
            window.parent.postMessage(
              { type: "goLogin", data: e.data.data },
              "*"
            );
            if (window.location.origin.includes("assp")) {
              // 退出登录
              this.$store.dispatch("login/logoutAndCleanUp").then(res => {
                sessionStorage.removeItem("Oauth2-AccessToken");
                let callBack = window.location.origin;
                window.location.href =
                  res.data + callBack + "&AppCode=ASSP&SubAppCode=ASSPPC001";
              });
            }
          }
        }
      });
    },
    getUcDic(value, key) {
      const currentValue = this.ucDic[key].find(x => x.key === value);
      return currentValue.label;
    },
    handleClose() {
      this.playOrderdialog = false;
      this.getOrderList();
    },
    toPlayOrder() {
      if (!this.brandList.length) {
        this.$message("您没有专业能力，不能创建订单");
        return;
      }
      this.iframeUrl = this.orderPrePage;
      this.playOrderdialog = true;
      // window.open(this.playOrderUrl);
    },
    getViewAuth(row) {
      return new Promise((resolve, reject) => {
        if (row.creatorId !== this.$currentUser.currentUser().userId) {
          this.$message("您没有权限查看该订单");
          reject(false);
        } else if (!this.getUserBrandAuth(row)) {
          this.$message("您没有权限查看该订单");
          reject(false);
        } else {
          resolve(true);
        }
      });
    },
    getUserBrandAuth(row) {
      let hadAuth = false;
      const hadBrand = this.brandList.find(
        x => x.brand === row.brand && x.category === row.category
      );
      if (hadBrand) hadAuth = true;
      return hadAuth;
    },
    async orderEdit(row) {
      await this.getViewAuth(row);
      this.orderObj.orderId = row.id;
      this.orderObj.generateOrderType = row.orderType;
      this.orderObj.serviceOrderId = row.serviceOrderId;
      this.getOrderPage();
      this.iframeUrl = "";
      setTimeout(() => {
        this.iframeUrl = `${this.orderEditPage}&verification-my-order=true`;
        this.playOrderdialog = true;
      }, 100);
    },
    async orderView(row) {
      await this.getViewAuth(row);
      this.orderObj.orderId = row.id;
      this.orderObj.generateOrderType = row.orderType;
      this.orderObj.serviceOrderId = row.serviceOrderId;
      this.getOrderPage();
      this.iframeUrl = `${this.orderViewPage}&verification-my-order=true`;
      this.playOrderdialog = true;
    }
  }
};
</script>

<style lang="scss" scoped>
.orderList {
  .playOrderBtn {
    text-align: right;
    padding-bottom: 10px;
  }
  .tablePagination {
    padding-top: 10px;
    text-align: right;
  }
}
</style>
<style scoped>
/deep/.el-dialog__body {
  padding: unset !important;
}
/deep/.playOrderdialog::-webkit-scrollbar {
  width: 0;
  background-color: transparent;
}
</style>
