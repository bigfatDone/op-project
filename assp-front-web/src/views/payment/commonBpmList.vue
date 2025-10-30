<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="4">
          <el-select
            v-model="paymentParams.belongMarketClassify"
            style="width:100%;"
            placeholder="所属事业线"
            clearable
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in ROOT_market_classify"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="paymentParams.xpayStatus"
            style="width:100%;"
            placeholder="结算状态"
            clearable
          >
            <el-option label="成功" :value="3"></el-option>
            <el-option label="失败" :value="2"></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="paymentParams.orgName"
            placeholder="商场名称模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="paymentParams.storeName"
            placeholder="K3客户名称模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="paymentParams.orderNo"
            placeholder="申请扣款流水号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="paymentParams.bussinessOrderNo"
            placeholder="业务单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="paymentParams.billNo"
            placeholder="BPM费用单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="search()">查询</el-button>
          <el-button type="primary" @click="exportData">导出</el-button>
        </el-col>
      </el-row>
    </div>
    <div class="list-container">
      <op-table :data="tableData" :loading="loading">
        <op-column
          v-for="(column, index) in tableHeader"
          :key="index"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.label"
          :prop="column.prop"
          :fixed="column.fixed"
        ></op-column>
      </op-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="paymentParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="paymentParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { useRoute } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

export default defineComponent({
  name: "PaymentBpmList",
  props: {
    businessType: {
      type: String
    },
    exportName: {
      type: String
    },
    handleView: {
      type: Function,
      default: () => {}
    }
  },
  setup(props) {
    const route = useRoute();
    let initOrderNo = route.query.orderNo || "";
    const paymentParams = ref({
      pageSize: 20,
      pageNo: 1,
      belongMarketClassify: "",
      xpayStatus: "",
      orgName: "",
      storeName: "",
      orderNo: initOrderNo,
      bussinessOrderNo: "",
      billNo: "",
      businessType: props.businessType
    });
    const { ROOT_market_classify, getTreeDictData, getDictData } = useDictData([
      "ROOT_market_classify"
    ]);
    const total = ref(0);
    const tableData = ref([]);
    const tableHeader = ref([
      {
        prop: "orderNo",
        label: "申请扣款流水号",
        minWidth: 220
      },
      {
        prop: "businessOrderNo",
        label: "业务单号",
        minWidth: 220,
        template: (h, scope) => {
          return h(
            "el-button",
            {
              props: {
                type: "text",
                size: "small"
              },
              on: {
                click: () => {
                  props.handleView(scope.row);
                }
              }
            },
            scope.row.businessOrderNo
          );
        }
      },
      {
        prop: "billNo",
        label: "BPM费用单号",
        minWidth: 220,
        template: (h, props) => {
          return h(
            "el-button",
            {
              props: {
                type: "text",
                size: "small"
              },
              on: {
                click: () => {
                  viewBpmInfo(props.row);
                }
              }
            },
            props.row.billNo
          );
        }
      },
      {
        prop: "amount",
        label: "金额(元)",
        template: (h, props) => {
          // 接口传过来是分，转化为元
          const yuan = props.row.amount / 100;
          return yuan.toFixed(2);
        }
      },
      {
        prop: "bpmStatusName",
        width: 160,
        label: "同步BPM状态"
      },
      {
        prop: "failMsg",
        width: 160,
        label: "同步失败原因"
      },
      {
        prop: "xpayStatusName",
        label: "结算状态"
      },
      {
        prop: "settlementTime",
        label: "结算时间",
        type: "date"
      },
      {
        prop: "materielName",
        label: "物料名称"
      },
      {
        prop: "storeName",
        width: 160,

        label: "K3客户名称"
      },
      {
        prop: "storeCode",
        width: 160,

        label: "K3客户编码"
      },
      {
        prop: "billTypeName",
        label: "单据类型"
      },
      {
        prop: "profitOrgName",
        label: "收益承担部门",
        width: 160
      },
      {
        prop: "profitDepartCode",
        width: 200,

        label: "收益承担部门编码"
      },
      {
        prop: "profitOrgName",
        width: 160,

        label: "承担部门组织"
      },
      {
        prop: "profitOrgCode",
        width: 160,
        label: "承担部门组织编码"
      },
      {
        prop: "specialBear",
        label: "当年承担",
        template: (h, props) => {
          let txt = props.row.specialBear === "1" ? "是" : "否";
          return h("span", txt);
        }
      },
      {
        prop: "applyPersonName",
        label: "经办人姓名",
        width: 160
      },
      {
        prop: "applyPersonNo",
        label: "经办人工号",
        width: 160
      },
      {
        prop: "applyDeptName",
        width: 160,

        label: "经办部门名称"
      },
      {
        prop: "applyDeptCode",
        width: 160,

        label: "经办部门编码"
      },
      {
        prop: "comment",
        label: "通用摘要"
      },
      {
        prop: "personalizedSummary",
        width: 160,

        label: "个性化摘要"
      },
      {
        prop: "belongMarketClassify",
        label: "所属事业部",
        width: 160,
        template: (h, props) => {
          return translateClassify(props.row.belongMarketClassify);
        }
      },
      {
        prop: "orgName",
        label: "所属商场"
      },
      {
        prop: "orgNo",
        width: 160,
        label: "商场组织编码"
      },
      {
        prop: "creator",
        label: "创建人",
        width: 160
      },
      {
        prop: "createDt",
        label: "创建时间",
        type: "date",
        width: 160
      }
    ]);
    const loading = ref(false);

    const search = () => {
      loading.value = true;
      consumerSalesService
        .getTransferOrderPage(paymentParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    function viewBpmInfo(row) {
      window.open(
        `${process.env.VUE_APP_VFDP}?processId=${row.processId}`,
        "_blank"
      );
    }
    const translateStatus = value => {
      let text = "";
      switch (value) {
        case "SUCCESS":
          text = "成功";
          break;
        case "FAILURE":
          text = "失败";
          break;
        default:
          break;
      }
      return text;
    };

    const exportData = () => {
      var date = new Date();
      var year = String(date.getFullYear());
      var month = String(date.getMonth() + 1);
      var strDate = String(date.getDate());
      if (month < 10) {
        month = "0" + month;
      }
      if (strDate < 10) {
        strDate = "0" + strDate;
      }
      let time = year + month + strDate;
      loading.value = true;
      consumerSalesService
        .exportTransferOrderPage(paymentParams.value)
        .then(res => {
          if (res.status === 200) {
            const eleLink = document.createElement("a");
            eleLink.download = props.exportName + time + ".xlsx";
            eleLink.style.display = "none";
            eleLink.href = URL.createObjectURL(res.data);
            document.body.appendChild(eleLink);
            eleLink.click();
            document.body.removeChild(eleLink);
            loading.value = false;
          }
        })
        .catch(error => {
          console.error(error);
        });
    };
    const translateClassify = classify => {
      let item = ROOT_market_classify.value.find(val => val.value === classify);
      let text = item ? item.label : "";
      return text;
    };
    getTreeDictData("ROOT_market_classify");
    search();

    return {
      paymentParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      translateStatus,
      exportData,
      viewBpmInfo,
      ROOT_market_classify
    };
  }
});
</script>
<style lang="scss" scoped>
.market-list {
  padding: 15px;
  .search-container {
    margin-bottom: 12px;
    .el-row .el-col {
      margin-bottom: 5px;
    }
  }
  .pagination {
    text-align: right;
  }
}
</style>
