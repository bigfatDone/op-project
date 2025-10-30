<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10" v-if="!hideSearch">
        <el-col :span="4">
          <el-select
            style="width:100%;"
            v-model="marketParams.belongSalesType"
            clearable
            placeholder="请选择经销商类型"
          >
            <el-option
              label="衣柜独立经销商"
              value="衣柜独立经销商"
            ></el-option>
            <el-option
              label="橱衣综合经销商"
              value="橱衣综合经销商"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <!-- 线别 -->
          <marketLinSelect
            :multiple="true"
            style="width:100%;"
            :params.sync="marketParams.lineIdList"
            classify="OP-YG0"
          ></marketLinSelect>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="marketParams.marketRank"
            clearable
            style="width:100%;"
            placeholder="请选择市场级别"
          >
            <el-option
              v-for="item in ROOT_MARKETLEVEL"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-col>

        <el-col :span="5">
          <el-input
            clearable
            v-model="marketParams.orgSearchKey"
            placeholder="输入商场编码/名称/简称关键字"
          ></el-input>
        </el-col>
        <el-col :span="5">
          <el-input
            clearable
            v-model="marketParams.legalSearchKey"
            placeholder="输入法人姓名/法人身份证号码"
          ></el-input>
        </el-col>
        <el-col :span="2" style="text-align: right;">
          <el-button type="primary" @click="search">搜索</el-button>
        </el-col>
      </el-row>
      <el-row :gutter="10" v-else>
        <el-col :span="24" style="text-align: right;">
          <el-button icon="el-icon-refresh" @click="search"></el-button>
        </el-col>
      </el-row>
    </div>
    <div class="list-container">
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
        ></op-column>
        <op-column fixed="right" label="操作" width="140">
          <template slot-scope="scope">
            <el-button type="text" @click="viewDetail(scope.row)"
              >查看
            </el-button>
            <el-button
              type="text"
              @click="editDetail(scope.row)"
              v-if="hasPermission('marketInfo_edit', ['ASSP', 'MTDS'])"
              >编辑
            </el-button>
          </template>
        </op-column>
      </op-table>
      <el-link></el-link>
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
import { defineComponent, ref } from "vue-demi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import { useRouter } from "@/hooks/useVueApi";
import permission from "@/mixins/permission";
import useSystemType from "@/views/yiguiShopSample/hooks/useSystemType";

import yiguiShopSample from "@/api/yiguiShopSample";

import marketLinSelect from "./components/marketLinSelect";

export default defineComponent({
  mixins: [permission],
  name: "yigui-market-list",
  components: {
    marketLinSelect
  },
  props: {
    hideSearch: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const { ROOT_MARKETLEVEL, getDictData } = useDictData(["ROOT_MARKETLEVEL"]);
    const router = useRouter();

    const marketParams = ref({
      belongSalesType: "",
      lineIdList: [],
      marketRank: "",
      orgSearchKey: "",
      legalSearchKey: "",
      pageSize: 20,
      pageNo: 1,
      belongMarketClassify: "OP-YG0"
    });
    const total = ref(0);

    const tableData = ref([]);
    const tableHeader = [
      {
        name: "商场简称",
        width: 160,
        key: "orgSimpleName",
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
            [props.row.orgSimpleName]
          );
        }
      },
      { name: "组织编码", width: 120, key: "orgNo" },
      { name: "商场名称", minWidth: 150, key: "orgName" },
      { name: "法人", width: 120, key: "legalName" },
      { name: "经销商类型（衣柜）", width: 150, key: "belongSalesType" },
      { name: "商场状态", width: 120, key: "orgStatusName" },
      { name: "经营权状态", width: 120, key: "forbiddenStatusName" },
      { name: "所属经销部", width: 120, key: "salesName" },
      { name: "市场级别", width: 120, key: "marketRankName" },
      { name: "线别", width: 120, key: "lineName" }
    ];
    const loading = ref(false);
    const search = () => {
      loading.value = true;
      yiguiShopSample
        .getMarketManageRightList(marketParams.value)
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
    const { isMtds } = useSystemType();
    const viewDetail = row => {
      const _query = {};
      // FIXME: 这里临时这么做，其实不太合理，后面要用一个明确的mtds判断，尽量不用从外面传进去
      if (isMtds.value) {
        _query.isMtds = true;
      }
      router.push({
        name: "marketDetail",
        params: {
          type: "view",
          orgId: row.id
        },
        query: _query
      });
    };
    const editDetail = row => {
      const _query = {};
      // FIXME: 这里临时这么做，其实不太合理，后面要用一个明确的mtds判断，尽量不用从外面传进去
      if (isMtds.value) {
        _query.isMtds = true;
      }
      router.push({
        name: "marketDetail",
        params: {
          type: "edit",
          orgId: row.id
        },
        query: _query
      });
    };

    getDictData();
    search();
    return {
      marketParams,
      loading,
      search,
      viewDetail,
      editDetail,
      tableHeader,
      tableData,
      total,

      ROOT_MARKETLEVEL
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
</style>
