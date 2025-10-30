<template>
  <div class="eipOrderList">
    <orderList orderType="project"></orderList>
  </div>
</template>

<script>
import orderList from "./components/orderList";
export default {
  name: "EipOrderListSelector",
  components: {
    orderList
  },
  data() {
    return {
      productChannelList: [],
      tableData: {
        allList: [],
        list: [],
        total: 0,
        pageNo: 1,
        pageSize: 10
      },
      tableKeyList: [
        { prop: "index", label: "序号", width: "50", type: "index" },
        { prop: "no", label: "订单编号" },
        { prop: "productionOrderContractNo", label: "工厂自编合同号" },
        { prop: "productChannel", label: "产品渠道" },
        { prop: "spaceProduct", label: "空间产品" }
      ],
      orderListParams: {
        serviceIdInclude: [],
        orgId: "",
        statusExclude: ["1012"]
      }
    };
  },
  mounted() {
    // this.getProductChannelList();
    // this.getServiceId();
  },
  methods: {
    getServiceId() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .get(
          "${crm}/internal/service/selectServiceRelation?businessType=create_shop_project&businessId=" +
            this.$route.params.instId
        )
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.orderListParams.serviceIdInclude = [];
            if (res.data.length) {
              res.data.forEach(item => {
                this.orderListParams.serviceIdInclude.push(item.serviceId);
              });
              this.getOrderList();
            }
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    getProductChannelName(key) {
      let productChannelObj = this.productChannelList.find(x => x.key === key);
      return productChannelObj.label;
    },
    getProductChannelList() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .get(
          "${ucenterapi}/dict/getDictListByTypeToMTDS?type=ROOT_ProductChannel"
        )
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.productChannelList = res.data.map(item => {
              return {
                label: item.label,
                key: item.value
              };
            });
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    tabCurrentChange(val) {
      this.tableData.pageNo = val;
      this.setCurrentList();
    },
    setCurrentList() {
      const startIndex = (this.tableData.pageNo - 1) * this.tableData.pageSize;
      const endIndex = this.tableData.pageNo * this.tableData.pageSize;
      this.tableData.list = this.tableData.allList.slice(startIndex, endIndex);
    },
    getOrderList() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.orderListParams.orgId = this.$route.params.orgId;
      this.$http
        .post("${order}/productionOrderQuery/queryList", this.orderListParams)
        .then(result => {
          const res = result.data;
          if (res.status) {
            const data = res.data;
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
    }
  }
};
</script>

<style lang="scss" scoped>
.eipOrderList {
  margin-left: 30px;
  .tablePagination {
    padding-top: 10px;
    text-align: right;
  }
}
</style>
