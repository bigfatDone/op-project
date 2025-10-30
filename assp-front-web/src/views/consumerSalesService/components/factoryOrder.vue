<template>
  <div class="market-list">
    <div class="list-container">
      <div class="handleSection" v-if="pageType !== 'install'">
        <div class="keyWord">
          <el-input
            clearable
            v-model="keyWord"
            placeholder="请输入订单编号/主合同号/工厂合同自编号/服务单号精确查询"
          ></el-input>
        </div>
        <div class="search">
          <el-button type="primary" @click="search()">查询</el-button>
        </div>
        <div class="addLeaveOrder" v-if="serverType === 'agent' || isSF">
          <el-button type="primary" @click="viewDetail(null)"
            >新增遗留单</el-button
          >
        </div>
      </div>
      <h2 class="title">客户相关工厂订单：</h2>
      <op-table :data="tableData" :loading="loading">
        <op-column
          v-for="column in tableHeader"
          :key="column.key"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :fixed="column.fixed"
        >
        </op-column>
        <op-column
          fixed="right"
          label="操作"
          width="200"
          v
          v-if="serverType === 'agent'"
        >
          <template slot-scope="scope">
            <el-button
              type="text"
              @click="viewDetail(scope.row)"
              v-if="scope.row.old === 1"
              >遗留判定申请
            </el-button>
            <el-button type="text" @click="viewDetail(scope.row)"
              >费用审批申请
            </el-button>
          </template>
        </op-column>
      </op-table>
      <el-link></el-link>
      <el-pagination
        @size-change="getData()"
        @current-change="getData()"
        :current-page.sync="marketParams.pageNo"
        :page-sizes="[100, 200, 300]"
        :page-size.sync="marketParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  computed,
  onMounted
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import useUserInfo from "@/hooks/useUserInfo";
import { type } from "jquery";

export default defineComponent({
  name: "consumerSalesServiceList",
  components: {},
  props: {
    id: {
      type: String,
      default: ""
    },
    serverType: {
      type: String,
      default: ""
    },
    pageType: {
      type: String,
      default: ""
    },
    customerTel: {
      type: String,
      default: ""
    },
    orgId: {
      type: String,
      default: ""
    },
    isSF: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const marketParams = ref({
      pageSize: 100,
      pageNo: 1
    });
    const total = ref(0);
    const tableData = ref([]);
    const tableHeaders = [
      {
        name: "订单编号",
        width: 200,
        key: "no",
        fixed: "left",
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary",
                size: "small"
              },
              style: {
                fontSize: "12px"
              },
              on: {
                click: () => {
                  viewDetail(props.row);
                }
              }
            },
            [props.row.no]
          );
        }
      },
      { name: "主合同号", width: 200, key: "mainContractNo" },
      { name: "空间产品名", minWidth: 150, key: "spaceProduct" },
      { name: "工厂合同自编号", width: 200, key: "productionOrderContractNo" },
      {
        name: "是否遗留单",
        width: 150,
        key: "old",
        template: (h, props) => {
          return props.row.old === 1 ? "是" : "否";
        }
      },
      {
        name: "是否补单",
        width: 120,
        key: "repeatOrder",
        template: (h, props) => {
          return props.row.repeatOrder === 1 ? "是" : "否";
        }
      },
      { name: "当前进度", width: 120, key: "progressName" },
      { name: "订单状态", width: 120, key: "statusName" },
      {
        name: "是否传单",
        width: 120,
        key: "syncStatus",
        template: (h, props) => {
          return props.row.syncStatus === 1 ? "是" : "否";
        }
      },
      { name: "商场确认备注", width: 120, key: "shopConfirmationNotes" },
      { name: "客户姓名", width: 120, key: "customerName" },
      { name: "客户电话", width: 120, key: "customerTel" },
      { name: "品牌", width: 120, key: "brandName" },
      { name: "品类", width: 120, key: "categoryName" },
      { name: "招商渠道", width: 120, key: "channelName" },
      { name: "门店", width: 120, key: "shopName" },
      { name: "订单备注", width: 120, key: "remark" }
    ];
    const tableHeader = computed(() => {
      if (props.pageType === "install") {
        return tableHeaders.filter(item => {
          return item.key !== "specialApplyNo";
        });
      }
      return tableHeaders;
    });
    const loading = ref(false);
    let keyWord = ref("");
    let baseData = ref([]);
    const { orgId, isOppein } = useUserInfo();
    const getData = () => {
      if (!props.id && !props.customerTel) return;
      if (props.id) {
        marketParams.value.serviceOrderId = props.id;
      } else {
        marketParams.value.customerTel = props.customerTel;
        if (!isOppein) marketParams.value.orgId = orgId.value;
      }
      loading.value = true;
      consumerSalesService
        .getProductionOrderPage(marketParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data.records;
            baseData.value = res.data.data.records;
            total.value = res.data.data.total;
            emit("setNum", res.data.data.total);
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const viewDetail = row => {
      let url = "";
      if (props.serverType === "agent" || props.isSF) {
        let path = "";
        row === null
          ? props.serverType === "agent"
            ? (path = "/#/child/microapp-handbill/project-order/all-order")
            : (path =
                "/#/child/microapp-handbill/mtds-order-managment/internal-my-order")
          : (path =
              "/#/child/microapp-handbill/project-order/all-order?getData=getData-key-word>" +
              row.no);
        url = `${window.context.mtdsPc}${path}`;
      } else {
        url =
          process.env.VUE_APP_GROUP +
          "resources/view-order/create-retail-order/" +
          row.id +
          "?menu=Query&orderType=Retail&serviceOrderId=" +
          row.no +
          "&type=check&orderId=" +
          row.id +
          "&method=view&isReplaceTransmit=1";
      }
      window.open(url);
    };
    const urlLink = row => {
      window.open(row.workflowUrl);
    };
    const search = val => {
      if (keyWord.value.trim() !== "") {
        tableData.value = baseData.value.filter(
          val =>
            val.no === keyWord.value ||
            val.productionOrderContractNo === keyWord.value ||
            val.mainContractNo === keyWord.value ||
            val.serviceOrderNo === keyWord.value
        );
      } else {
        tableData.value = baseData.value;
      }
    };
    onMounted(() => {
      getData();
    });
    return {
      marketParams,
      loading,
      getData,
      viewDetail,
      tableHeader,
      tableData,
      total,
      keyWord,
      search,
      baseData
    };
  }
});
</script>
<style lang="scss" scoped>
.market-list {
  .getData-container {
    margin-bottom: 12px;
  }
  .pagination {
    text-align: right;
  }
  ::v-deep .el-table {
    height: calc(100vh - 350px) !important;
  }
}
.addLeaveOrder {
  text-align: right;
  padding-bottom: 15px;
}
.title {
  font-size: 14px;
}
.handleSection {
  display: flex;
  justify-content: end;
  .search {
    margin-left: 15px;
  }
  .keyWord {
    display: inline-block;
    width: 400px;
  }
  .addLeaveOrder {
    margin-left: 15px;
  }
}
</style>
