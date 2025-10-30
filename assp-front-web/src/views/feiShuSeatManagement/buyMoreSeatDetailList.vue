<template>
  <div v-loading="loading">
    <el-row :gutter="10" style="margin-bottom: 16px;">
      <el-col :span="4">
        <el-select
          v-model="searchParams.classify"
          clearable
          placeholder="请选择事业线"
          style="width: 100%;"
        >
          <el-option
            v-for="item in sortClassify"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select
          style="width:100%"
          placeholder="选择bpm状态"
          v-model="searchParams.bpmStatus"
          clearable
        >
          <el-option
            v-for="item of bpmStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-button type="primary" @click="search(true)">查询</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </el-col>
    </el-row>
    <op-table
      :data="tableData"
      :loading="loading"
      table-id="buyMoreSeatDetailList"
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
      <op-column label="操作" width="160" fixed="right" init-displayed-column>
        <template slot-scope="scope">
          <el-button
            type="text"
            style="margin-right:10px;"
            size="small"
            v-if="hasPermission('buyMoreSeatDetailList_bpm_sync') && scope.row.dyfo_feishu_seat_bpm.bpm_status == '3'"
            @click="handleClick('sync', scope.row)"
            >同步</el-button
          >
          <el-button
            type="text"
            style="margin-right:10px;"
            size="small"
            v-if="hasPermission('buyMoreSeatDetailList_edit')"
            @click="handleClick('edit', scope.row)"
            >编辑</el-button
          >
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
import { computed, defineComponent, ref, onMounted } from "vue-demi";
import { Message, MessageBox, Loading } from "element-ui";
import { useRouter } from "@/hooks/useVueApi";
import { useMergeClassify } from "@/views/marketSubsidy/composables/useMergeClassify";
import { useSystemSelect } from "@/views/marketSubsidy/composables/useProject";
import { getFlowCenterParams } from "@/helper";
import flowCenter from "@/api/flowCenter";
import fsSeat from "@/api/fsSeat";
import { FLOW_CENTER_STATUS, BPM_STATUS } from "@/helper/constant";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import Permission from "@/mixins/permission.js";

export default defineComponent({
  mixins: [Permission],
  setup() {
    const router = useRouter();
    const { ROOT_market_classify, getDictData } = useDictData([
      "ROOT_market_classify"
    ]);
    getDictData();
    const { getSortClassify } = useMergeClassify();
    const sortClassify = computed(() =>
      getSortClassify(ROOT_market_classify.value)
    );
    const loading = ref(false);
    const searchParams = ref({
      classify: "",
      bpmStatus: ""
    });
    const pageParams = ref({
      pageNo: 1,
      pageSize: 10,
      total: 2
    });
    const tableData = ref([]);

    // 表格表头定义
    const tableHeader = ref([
      {
        prop: "name",
        label: "流程名",
        width: 350,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  viewInfo(props.row);
                }
              }
            },
            props.row.name
          );
        } },
      { prop: "id", label: "流程编号", width: 200 },
      { prop: "dyfo_feishu_set_manager.org_name", label: "商场名称" },
      { prop: "dyfo_feishu_set_manager.org_no", label: "商场编码" },
      { prop: "statusName", label: "状态" },
      { prop: "dyfo_feishu_set_manager.amount", label: "费用（元）" },
      {
        prop: "dyfo_feishu_seat_bpm.bpm_status",
        label: "bpm状态",
        template: (h, props) => {
          if (props.row.dyfo_feishu_seat_bpm) {
            return BPM_STATUS[props.row.dyfo_feishu_seat_bpm.bpm_status];
          } else {
            return " - ";
          }
        }
      },
      { prop: "dyfo_feishu_set_manager.quota_of_seat_a", label: "A席位配额" },
      { prop: "dyfo_feishu_set_manager.quota_of_seat_a1", label: "A1席位配额" },
      { prop: "dyfo_feishu_set_manager.quota_of_seat_a2", label: "A2席位配额" },
      {
        prop: "dyfo_feishu_set_manager.create_dt",
        label: "填报时间",
        type: "date"
      }
    ]);
    const bpmStatusOptions = BPM_STATUS.map((key, index) => {
      return {
        label: key,
        value: index + ""
      };
    });
    async function search(status) {
      if (status) pageParams.value.pageNo = 1;
      const params = await handleParams();
      loading.value = true;
      const res = await flowCenter.getFlowInstListByEs(params);
      loading.value = false;
      if (res.status) {
        tableData.value = res.data.records.map(item => {
          item.statusName = FLOW_CENTER_STATUS[item.status];
          return item;
        });
        pageParams.value.total = res.data.total;
      }
    }
    function resetSearch() {
      searchParams.value.bpmStatus = "";
      searchParams.value.classify = "";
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
    // 处理工作流接口所需的参数
    async function handleParams(config = {}) {
      let formParams = {
        like: {},
        eq: {}
      };

      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          modelKey: {
            value: ["ZGFSXWLC"],
            queryType: "IN"
          }
        },
        formTableParam: []
      };
      if (searchParams.value.classify) {
        formParams.like.belong_classify_type_code = searchParams.value.classify;
      }
      params.formTableParam = [
        getFlowCenterParams("dyfo_feishu_set_manager", formParams)
      ];
      // bpm状态
      if (searchParams.value.bpmStatus) {
        params.formTableParam.push(
          getFlowCenterParams("dyfo_feishu_seat_bpm", {
            bpm_status: searchParams.value.bpmStatus
          })
        );
      }
      params.pageSize = pageParams.value.pageSize;
      params.pageNo = pageParams.value.pageNo;
      return params;
    }
    function viewInfo(row) {
      router.push({
        name: "applyDetail",
        query: {
          instId: row.id
        },
        params: {
          category: FLOW_CATEGORY.FSXW
        }
      });
    }
    function handleClick(type, row) {
      if (type == "edit") {
        // router.push({
        //   name: "groupInvestmentViewInvestmentCustomer",
        //   query: {
        //     type,
        //     id: row.id
        //   }
        // });
      } else if (type == "sync") {
        MessageBox.confirm("确定同步bpm？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          loading.value = true;
          fsSeat
            .getSyncBpm({ processInstanceId: row.id })
            .then(res => {
              Message.success("同步成功");
              search();
            })
            .finally(() => {
              loading.value = false;
            });
        });
      }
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
      sortClassify,
      handleClick,
      bpmStatusOptions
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
