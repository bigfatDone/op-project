<template>
  <div v-loading="loading">
    <el-row :gutter="10" style="margin-bottom: 16px;margin-top: 16px;">
      <el-col :span="6">
        <el-input
          v-model="searchParams.orgNo"
          clearable
          placeholder="请输入组织编码"
        ></el-input>
      </el-col>
      <el-col :span="6">
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </el-col>
      <el-col :span="11" style="text-align: right;">
        <el-button type="primary" @click="handleExport">导出</el-button>
      </el-col>
    </el-row>
    <op-table
      :data="tableData"
      :loading="loading"
      table-id="feiShuSeatManagementList"
      route-name-id
      :max-height="600"
      style="margin-bottom: 16px;"
    >
      <op-column
        v-for="column in tableHeader"
        :key="column.prop"
        :type="column.type"
        :width="column.width"
        :label="column.label"
        :template="column.template"
        :prop="column.prop"
        :fixed="column.fixed"
      >
      </op-column>
      <op-column label="操作" fixed="right" width="100" init-displayed-column>
        <template slot-scope="scope">
          <el-button type="text" @click="viewDetail(scope.row)">查看</el-button>
        </template>
      </op-column>
    </op-table>
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page.sync="pageParams.pageNo"
      :page-size.sync="pageParams.pageSize"
      :total="pageParams.total"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
    />
  </div>
</template>

<script>
import { defineComponent, ref, onMounted } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";
import fsSeat from "@/api/fsSeat";
import { downloadFile } from "@/helper/tool";
import moment from "moment";

export default defineComponent({
  setup() {
    const router = useRouter();
    const loading = ref(false);
    const searchParams = ref({
      orgNo: ""
    });
    const pageParams = ref({
      pageNo: 1,
      pageSize: 10,
      total: 2
    });
    // mock数据
    const tableData = ref([]);

    // 表格表头定义
    const tableHeader = ref([
      { prop: "orgNo", label: "组织编码", fixed: "left" },
      {
        prop: "totalQuota",
        label: "总席位",
        template: (h, props) => {
          return h("span", {}, `${props.row.totalQuota}`);
        }
      },
      {
        prop: "defaultQuota",
        label: "默认席位",
        template: (h, props) => {
          return h("span", {}, `${props.row.defaultQuota}`);
        }
      },
      {
        prop: "usedQuota",
        label: "已使用席位",
        template: (h, props) => {
          return h("span", {}, `${props.row.usedQuota}`);
        }
      },
      {
        prop: "usageRate",
        label: "席位利用率",
        template: seatUsageRateTemplate
      },
      {
        prop: "inactiveUserNumber",
        label: "未激活",
        template: (h, props) => {
          return h("span", {}, `${props.row.inactiveUserNumber}`);
        }
      },
      {
        prop: "unJoinUserNumber",
        label: "未加入",
        template: (h, props) => {
          return h("span", {}, `${props.row.unJoinUserNumber}`);
        }
      },
      {
        prop: "yesterdayActiveUserRate",
        label: "昨日活跃用户率",
        template: yesterdayActiveUserRateTemplate
      }
    ]);

    function seatUsageRateTemplate(h, props) {
      const val = props.row.usageRate || 0;
      let color;
      if (val < 80) {
        color = "#f6b94c";
      } else if (val < 90) {
        color = "#4fc47f";
      } else {
        color = "#f2637b";
      }
      return h("span", { style: { color } }, `${val}%`);
    }
    function yesterdayActiveUserRateTemplate(h, props) {
      const val = props.row.yesterdayActiveUserRate || 0;
      return h("span", {}, `${val}%`);
    }
    function search() {
      loading.value = true;
      const params = {
        orgNo: searchParams.value.orgNo,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize
      };
      fsSeat
        .getSeatList(params)
        .then(res => {
          tableData.value = res.records;
          pageParams.value.total = res.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function resetSearch() {
      searchParams.value.orgNo = "";
      search();
    }
    function handleSizeChange(size) {
      pageParams.value.pageSize = size;
      search();
    }
    function handleCurrentChange(page) {
      pageParams.value.pageNo = page;
      search();
    }
    function viewDetail(row) {
      router.push({
        name: "feiShuSeatManagementDetail",
        query: { orgNo: row.orgNo, orgName: row.orgName, orgId: row.orgId }
      });
    }
    function handleExport() {
      fsSeat.exportSeat({}).then(res => {
        downloadFile(res, `飞书席位管理${moment().format("YYYY-MM-DD")}.xlsx`);
      });
    }
    onMounted(() => {
      search();
    });
    return {
      loading,
      searchParams,
      pageParams,
      tableData,
      tableHeader,
      search,
      resetSearch,
      handleSizeChange,
      handleCurrentChange,
      viewDetail,
      handleExport
    };
  }
});
</script>

<style scoped>
.pagination {
  margin-top: 16px;
  text-align: right;
}
</style>
