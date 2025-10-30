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
          :fixed="column.fixed"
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
import { useRouter } from "@/hooks/useVueApi";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";

export default defineComponent({
  name: "consumerSalesServiceList",
  components: {},
  props: {
    id: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const router = useRouter();
    const marketParams = ref({
      orderId: props.id,
      pageSize: 20,
      pageNo: 1
    });

    const total = ref(0);

    const tableData = ref([]);
    const tableHeader = [
      {
        name: "流程编号",
        width: 250,
        key: "processNo",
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
                  linkFlow(props.row);
                }
              }
            },
            [props.row.processNo]
          );
        }
      },
      { name: "流程标题", minWidth: 300, key: "processTitle" },
      { name: "所属流程", width: 220, key: "processType" },
      { name: "当前状态", width: 200, key: "processStatus" },
      { name: "当前节点", width: 100, key: "processNode" },
      { name: "当前处理人", width: 100, key: "currentHandler" },
      { name: "发起时间", width: 250, key: "createDt", type: "date" },
      { name: "发起人", width: 100, key: "creator" }
    ];
    const loading = ref(false);
    const search = () => {
      loading.value = true;
      consumerSalesService
        .outerProcess(marketParams.value)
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
    const linkFlow = row => {
      router.push({
        name: "applyDetail",
        query: {
          instId: row.processNo
        },
        params: {
          category: FLOW_CATEGORY.SHFKXM
        }
      });
    };
    const formatDate = value => {
      return utils.formatDate(value);
    };
    search();
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      linkFlow,
      formatDate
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
  ::v-deep .el-table {
    height: calc(100vh - 250px) !important;
  }
}
</style>
<style lang="scss">

</style>
