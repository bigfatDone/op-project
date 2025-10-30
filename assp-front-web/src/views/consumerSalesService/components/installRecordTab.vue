<template>
  <div class="market-list">
    <div class="list-container">
      <op-table :data="tableData" :loading="loading">
        <op-column
          v-for="(column, index) in tableHeader"
          :key="index"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
        ></op-column>
      </op-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="marketParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="marketParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <fileViewDialog
      :fileUrlLists="fileUrlLists"
      :fileViewDialogVisible.sync="fileViewDialogVisible"
    ></fileViewDialog>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";
import fileViewDialog from "@/views/consumerSalesService/components/fileViewDialog";
import { useRouter } from "@/hooks/useVueApi";
import { computed } from "vue-demi";
import { useLinkToIframe } from "@/hooks/useLinkToIframe";

export default defineComponent({
  name: "installRecordTab",
  components: { fileViewDialog },
  props: {
    mobile: {
      type: String,
      default: ""
    },
    recordType: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1
    });

    const total = ref(0);

    const tableData = ref([]);
    const installTableHeader = [
      {
        name: "序号",
        type: "index"
      },
      {
        name: "业务单号",
        width: 160,
        key: "serviceTicketNo",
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
                  gotoInstallRecord(props.row, "install");
                }
              }
            },
            [props.row.serviceTicketNo]
          );
        }
      },
      {
        name: "安装单状态",
        minWidth: 120,
        key: "serviceTicketProcessStatusDesc"
      },
      { name: "经销商备注", width: 150, key: "distributorRemark" },
      { name: "产品品类", width: 100, key: "categoryDesc" },
      { name: "产品名称", width: 180, key: "productName" },
      {
        name: "关联工厂合同自编号",
        width: 200,
        key: "productioOrderContractNo"
      },
      { name: "客户姓名", width: 100, key: "customerName" },
      { name: "客户电话", width: 120, key: "customerPhone" },
      { name: "其他电话", width: 120, key: "customerOtherPhone" },
      { name: "省份", width: 200, key: "areaDescribe" },
      { name: "详细地址", width: 200, key: "address" }
    ];
    const afterSalesTableHeader = [
      {
        name: "序号",
        type: "index"
      },
      {
        name: "业务单号",
        width: 160,
        key: "orderNo",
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
                  gotoInstallRecord(props.row, "afterSales");
                }
              }
            },
            [props.row.orderNo]
          );
        }
      },
      {
        name: "反馈类型",
        minWidth: 120,
        key: "orderType"
      },
      {
        name: "售后单状态",
        minWidth: 120,
        key: "orderStatus",
        template: (h, props) => {
          return translateOrderStatus(props.row.orderStatus);
        }
      },
      { name: "问题描述", width: 280, key: "description" },
      {
        name: "产品品类",
        width: 100,
        key: "brandName",
        template: (h, props) => {
          return props.row.brandName + "-" + props.row.categoryName;
        }
      },
      {
        name: "其他品类",
        width: 100,
        key: "otherCategory",
        template: (h, props) => {
          return translateCategory(props.row.otherCategory);
        }
      },
      { name: "产品名称", width: 180, key: "productName" },
      {
        name: "关联客户服务单号",
        width: 200,
        key: "serviceOrderNo"
      },
      { name: "客户姓名", width: 100, key: "customerName" },
      { name: "客户电话", width: 120, key: "customerMobile" },
      { name: "其他电话", width: 120, key: "customerStandbyMobile" },
      { name: "省份", width: 200, key: "customerRegionText" },
      { name: "详细地址", width: 200, key: "customerAddress" }
    ];
    const tableHeader = computed(() => {
      return props.recordType === "afterSalesRecord"
        ? afterSalesTableHeader
        : installTableHeader;
    });
    const loading = ref(false);
    let installTimes = ref([]);
    let evaluateTimes = ref([]);
    let fileUrlLists = ref([]);
    let fileViewDialogVisible = ref(false);
    const router = useRouter();
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    const search = () => {
      loading.value = true;
      marketParams.value.customerPhone = props.mobile;
      let ajaxName = "serviceTicketInstallPage";
      if (props.recordType) {
        ajaxName = "getOrderPage";
        marketParams.value.customerInfo = props.mobile;
        delete marketParams.value.customerPhone;
      }
      consumerSalesService[ajaxName](marketParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
            emit("getInstallRecordCount", {
              total: total.value,
              type: props.recordType
            });
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const workOrderHandle = row => {
      let url = "/workOrderHandle-out/" + row.id + "/" + row.workOrderNo;
      window.open(`${window.context.workOrder}${url}`);
    };
    const getInstallOrderAttachment = (row, type) => {
      loading.value = true;
      consumerSalesService
        .installOrderAttachment({ id: row.id, data: { type: type } })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            console.log(res.data);
            fileUrlLists.value = res.data.data;
          }
        })
        .finally(() => {
          setTimeout(() => {
            loading.value = false;
            fileViewDialogVisible.value = true;
          }, 500);
        });
    };
    const translateStatus = value => {
      let text = "";
      switch (value) {
        case "NOT_COMMIT":
          text = "未提交";
          break;
        case "BE_EVALUATED":
          text = "待评价";

          break;
        case "FINISHED":
          text = "已完成";

          break;
        default:
          break;
      }
      return text;
    };
    const gotoInstallRecord = (row, type) => {
      if (type === "afterSales") {
        let serverType = "";
        const user = JSON.parse(sessionStorage.getItem("currentUser"));
        ["oppein", "oppein.com"].includes(user.attributes.departmentType)
          ? (serverType = "group")
          : (serverType = "agent");
        routeToWithIframe({
          name: "consumerSalesServiceDetails",
          params: {
            id: row.id
          },
          query: {
            no: row.orderNo,
            pageType: 3,
            serverType: serverType
          }
        });
      } else {
        routeToWithIframe({
          name: "installDetail",
          params: {
            serviceId: row.id
          }
        });
      }
    };
    const translateCategory = value => {
      let text = "";
      switch (value) {
        case "CDBH":
          text = "百货电器";
          break;
        case "ZNMT":
          text = "智能马桶";
          break;
        case "WYBZP":
          text = "卫浴标准品";
          break;
        default:
          break;
      }
      return text;
    };
    const translateOrderStatus = val => {
      let text = "";
      switch (val) {
        case "NOT_REPLY":
          text = "未回复";
          break;
        case "REPLIED":
          text = "未解决";
          break;
        case "CANCELED":
          text = "已取消";
          break;
        case "BE_EVALUATED":
          text = "待评价";
          break;
        case "FINISHED":
          text = "已完结";
          break;
        case "TERMINATION":
          text = "终止";
          break;
        default:
          break;
      }
      return text;
    };
    onMounted(() => {
      search();
    });
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      workOrderHandle,
      translateStatus,
      installTimes,
      evaluateTimes,
      getInstallOrderAttachment,
      fileUrlLists,
      fileViewDialogVisible,
      gotoInstallRecord
    };
  }
});
</script>
<style lang="scss" scoped>
.market-list {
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
.title {
  font-size: 14px;
}
</style>
