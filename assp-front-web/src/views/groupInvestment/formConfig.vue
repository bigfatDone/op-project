<template>
  <div>
    <!-- 搜索表单 -->
    <el-form label-position="right" label-width="100px" size="small">
      <el-row :gutter="20" type="flex" style="margin-top: 5px;flex-wrap: wrap;">
        <el-col :span="6">
          <!-- 所属事业部 -->
          <el-select
            style="width:100%;"
            :clearable="hasGroupInvestmentAdmin()"
            placeholder="所属事业部"
            filterable
            v-model="searchParams.belongMarketClassify"
          >
            <el-option
              v-for="item of belongClassifyList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-button
            size="small"
            icon="el-icon-search"
            type="primary"
            @click="search(true)"
          >
            搜索
          </el-button>
        </el-col>
      </el-row>
    </el-form>

    <!-- 表格 -->
    <div>
      <op-table :data="tableData" v-loading="loading">
        <op-column type="index" label="序号" width="80" />
        <op-column
          prop="belongMarketClassifyName"
          label="所属事业部"
          width="240"
        />
        <op-column label="更新时间">
          <template slot-scope="scope">
            {{ formatDate(scope.row.lastUpdateDt) }}
          </template>
        </op-column>
        <op-column prop="lastUpdator" label="更新人" />
        <op-column label="创建时间">
          <template slot-scope="scope">
            {{ formatDate(scope.row.createDt) }}
          </template>
        </op-column>
        <op-column prop="creator" label="创建人" />
        <op-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              v-if="hasPermission('groupInvestment_edit_form')"
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="text"
              size="small"
              v-if="hasPermission('groupInvestment_view_form')"
              @click="handleView(scope.row)"
            >
              查看
            </el-button>
          </template>
        </op-column>
      </op-table>

      <!-- 分页 -->
      <el-pagination
        @size-change="search(false)"
        @current-change="search(false)"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        style="text-align: right;"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted, watch } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";
import Permission from "@/mixins/permission.js";
import { useRouter } from "@/hooks/useVueApi";

export default defineComponent({
  name: "formConfig",
  mixins: [Permission],
  setup() {
    const router = useRouter();
    const loading = ref(false);
    const tableData = ref([]);

    const searchParams = ref({
      belongMarketClassify: ""
    });

    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });

    const { belongClassifyList, hasGroupInvestmentAdmin } = useClassify();

    // 监听事业部列表变化
    watch(
      () => belongClassifyList.value,
      val => {
        if (belongClassifyList.value.length && !hasGroupInvestmentAdmin()) {
          searchParams.value.belongMarketClassify =
            belongClassifyList.value[0].value;
        }
        if (belongClassifyList.value.length) {
          search();
        }
      },
      {
        immediate: true
      }
    );

    // 搜索数据
    const search = async (isReset = false) => {
      if (isReset) {
        pageParams.value.pageNo = 1;
      }
      loading.value = true;
      try {
        const params = {
          pageNo: pageParams.value.pageNo,
          pageSize: pageParams.value.pageSize,
          belongMarketClassify: searchParams.value.belongMarketClassify
        };

        const res = await investment.pageFindByCriteria(params);

        if (res.status) {
          tableData.value = res.data.records;
          pageParams.value.total = res.data.total;
        }
      } catch (error) {
        console.error("搜索失败", error);
        tableData.value = [];
        pageParams.value.total = 0;
      } finally {
        loading.value = false;
      }
    };

    // 处理编辑
    const handleEdit = row => {
      router.push({
        name: "groupInvestmentEditFormConfig",
        query: {
          id: row.id,
          belongMarketClassifyName: row.belongMarketClassifyName,
          belongMarketClassify: row.belongMarketClassify,
          type: "edit"
        }
      });
    };

    // 处理查看
    const handleView = row => {
      router.push({
        name: "groupInvestmentViewFormConfig",
        query: {
          id: row.id,
          belongMarketClassifyName: row.belongMarketClassifyName,
          belongMarketClassify: row.belongMarketClassify,
          type: "view"
        }
      });
    };

    // 格式化日期
    const formatDate = (date, formatType) => {
      return date
        ? moment(date).format(formatType || "YYYY-MM-DD HH:mm:ss")
        : "";
    };

    onMounted(async () => {
      if (belongClassifyList.value.length) {
        search();
      }
    });

    return {
      loading,
      tableData,
      searchParams,
      pageParams,
      belongClassifyList,
      hasGroupInvestmentAdmin,
      search,
      handleEdit,
      handleView,
      formatDate
    };
  }
});
</script>

<style scoped>
.searchBar {
  display: flex;
}
::v-deep .el-col {
  margin-bottom: 10px;
}
::v-deep .el-form-item {
  margin-top: 0px;
}
</style>
