<template>
  <div class="market-list">
    <h2 class="title">客户400工单系统反馈记录：</h2>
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
  </div>
</template>
<script>
import { defineComponent, ref } from "@vue/composition-api";

import consumerSalesService from "@/api/consumerSalesService";
import collaborative from "@/api/collaborative";

export default defineComponent({
  name: "consumerSalesServiceList",
  components: {},
  props: {
    id: {
      type: String,
      default: ""
    },
    contactPhone: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    const marketParams = ref({
      orderId: props.id,
      pageSize: 20,
      pageNo: 1
    });

    const total = ref(0);

    const tableData = ref([]);
    const tableHeader = [
      {
        name: "工单编号",
        width: 160,
        key: "workOrderNo",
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
                  workOrderHandle(props.row);
                }
              }
            },
            [props.row.workOrderNo]
          );
        }
      },
      { name: "工单类型", width: 120, key: "type" },
      {
        name: "工单状态",
        minWidth: 150,
        key: "status",
        template: (h, props) => {
          return h("span", {}, translateStatus(props.row.status));
        }
      },
      { name: "客户反馈内容", width: 120, key: "customerDemands" },
      { name: "合同号", width: 120, key: "contractNo" },
      { name: "责任部门", width: 120, key: "companyProcessersDepartment" },
      { name: "责任人", width: 120, key: "companyProcessersUserName" },
      { name: "商场名称", width: 120, key: "market" },
      { name: "组织编码", width: 120, key: "orgNo" },
      { name: "售后处理人", width: 120, key: "marketHandler" },
      { name: "售后联系电话", width: 120, key: "marketHandlerMobile" },
      { name: "客户姓名", width: 120, key: "customerName" },
      { name: "来电号码", width: 150, key: "contactPhone" },
      { name: "其他号码", width: 120, key: "otherPhone" },
      { name: "购买城市", width: 120, key: "market" },
      { name: "创建时间", width: 120, key: "createTime" }
    ];
    const loading = ref(false);
    const search = () => {
      loading.value = true;
      if (props.contactPhone) {
        search1();
        return;
      }
      consumerSalesService
        .getWorkOrderPage(marketParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            setTableData(res.data.data.records, res.data.data.total);
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const search1 = () => {
      collaborative.
        getAllByWorkOrderPage({
          pageNumber: marketParams.value.pageNo,
          pageSize: marketParams.value.pageSize,
          contactPhone: props.contactPhone,
          sort: "createTime",
          order: "desc"
        })
        .then(res => {
          if (res.status === 200 && res.data.success) {
            setTableData(res.data.result.list, res.data.result.total);
          }
        })
        .finally(() => {
          loading.value = false;
        });
    }
    const setTableData = (data, totalVal) => {
      data.map(item => {
        item.companyProcessersDepartment =
          item.companyProcessers.length > 0
            ? item.companyProcessers[0].department
            : null;
        item.companyProcessersUserName =
          item.companyProcessers.length > 0
            ? item.companyProcessers[0].userName
            : null;
      });
      tableData.value = data;
      total.value = totalVal;
      emit("setNum", totalVal);
    };
    const workOrderHandle = row => {
      let url = "/workOrderHandle-out/" + row.id + "/" + row.workOrderNo;
      window.open(`${window.context.workOrder}${url}`);
    };
    const translateStatus = value => {
      let text = "";
      switch (value) {
        case 0:
          text = "待提交";
          break;
        case 1:
          text = "未回复";

          break;
        case 2:
          text = "已回复";

          break;
        case 3:
          text = "已解决";

          break;
        case 4:
          text = "已关闭";

          break;
        case 5:
          text = "已取消";
          break;
        default:
          break;
      }
      return text;
    };
    search();
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      workOrderHandle,
      translateStatus
    };
  }
});
</script>
<style lang="scss" scoped>
.market-list {
  .search-container {
    margin-bottom: 12px;
  }
  .pagination {
    text-align: right;
  }
}
.title {
  font-size: 14px;
}
</style>
