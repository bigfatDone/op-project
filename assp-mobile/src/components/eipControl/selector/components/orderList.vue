<template>
  <div class="orderList">
    <div class="playOrderBtn">
      <el-input
        style="width: 200px;margin-right: 10px"
        placeholder="搜索客户姓名、订单编号、工厂合同自编号"
        v-model="orderListParams.searchKeyWord"
        size="small"
        clearable
      ></el-input>
      <el-button size="small" type="primary" @click="getOrderList"
        >搜索</el-button
      >
    </div>
    <el-table ref="tableData" :data="tableData.list" max-height="200px" border>
      <el-table-column
        v-for="(item, index) in tableKeyList"
        :fixed="item.fixed"
        :key="index"
        :type="item.type"
        :prop="item.prop"
        :label="item.label"
        :width="item.width"
      >
        <template slot-scope="scope">
          <div v-if="item.type === 'index'">{{ scope.$index + 1 }}</div>
          <div v-else-if="item.type === 'time'">
            {{ scope.row[item.prop] | dataFormat("YYYY-MM-DD HH:mm:ss") }}
          </div>
          <div v-else-if="item.type === 'ucDic'">
            {{ getUcDic(scope.row[item.prop], item.prop) }}
          </div>
          <div v-else-if="item.type === 'isIf'">
            {{ scope.row[item.prop] ? "是" : "否" }}
          </div>
          <div v-else>{{ scope.row[item.prop] }}</div>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      class="tablePagination"
      @current-change="tabCurrentChange"
      :current-page="tableData.pageNo"
      :page-size="tableData.pageSize"
      layout="total, prev, pager, next"
      :total="tableData.total"
    >
    </el-pagination>
  </div>
</template>

<script>
import { mapState } from "vuex";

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
        { prop: "no", label: "订单编号", width: "160" },
        { prop: "mainContractNo", label: "主合同号", width: "200" },
        {
          prop: "productionOrderContractNo",
          label: "工厂合同自编号",
          width: "200"
        },
        { prop: "syncStatus", label: "是否传单", type: "isIf" },
        { prop: "syncDt", label: "传单时间", type: "time", width: "140" },
        { prop: "status", label: "订单状态", type: "ucDic" },
        { prop: "customerName", label: "客户姓名" },
        { prop: "brand", label: "品牌", type: "ucDic" },
        { prop: "category", label: "品类", type: "ucDic" },
        { prop: "orderType", label: "订单类型", type: "ucDic" },
        { prop: "productCategory", label: "产品类别", type: "ucDic" },
        { prop: "productChannel", label: "产品渠道", type: "ucDic" },
        { prop: "spaceProduct", label: "空间产品名", width: "90" },
        { prop: "creator", label: "创建人" },
        { prop: "createDt", label: "创建时间", type: "time", width: "140" },
        {
          prop: "lastUpdateDt",
          label: "最后更新时间",
          type: "time",
          width: "140"
        },
        { prop: "principal", label: "传单员" },
        { prop: "firstPrincipal", label: "首次传单人", width: "90" },
        {
          prop: "firstSyncDt",
          label: "首次传单时间",
          type: "time",
          width: "140"
        }
      ],
      productChannelList: [],
      iframeHeight: "",
      ucDic: {
        brand: [],
        category: [],
        productCategory: [],
        productChannel: [],
        orderType: [],
        status: []
      }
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
    this.getOrderList();
    this.iframeHeight = window.innerHeight - 46;
  },
  methods: {
    setOrderObj() {
      if (this.orderType === "task") {
        this.orderListParams.orgId = this.taskDetail.orgId;
      } else {
        this.orderListParams.orgId = this.projectDetail.orgId;
      }
    },
    getProductChannelName(key) {
      let productChannelObj = this.productChannelList.find(x => x.key === key);
      return productChannelObj.label;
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
    async getOrderList() {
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
          } else {
            this.tableData.list = [];
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    getTaskOrderRelation() {
      return new Promise((resolve, reject) => {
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
    setCurrentList() {
      const startIndex = (this.tableData.pageNo - 1) * this.tableData.pageSize;
      const endIndex = this.tableData.pageNo * this.tableData.pageSize;
      this.tableData.list = this.tableData.allList.slice(startIndex, endIndex);
    },
    tabCurrentChange(val) {
      this.tableData.pageNo = val;
      this.setCurrentList();
    },
    getUcDic(value, key) {
      const currentValue = this.ucDic[key].find(x => x.key === value);
      return currentValue.label;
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
