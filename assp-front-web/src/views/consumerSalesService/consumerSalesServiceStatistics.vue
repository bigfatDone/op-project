<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="4">
          <el-select
            v-model="marketParams.belongMarketClassify"
            style="width:100%;"
            placeholder="所属营销线"
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in ROOT_market_classify"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-date-picker
            class="datePick"
            :picker-options="pickerOptions"
            v-model="times"
            @change="selectedExpectTime"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          >
          </el-date-picker>
        </el-col>
        <el-col :span="6">
          <el-input
            clearable
            v-model="marketParams.market"
            placeholder="请输入商场组织编码/商场名称模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="8" style="text-align: right;">
          <el-button type="primary" @click="search('search')">搜索</el-button>
          <el-button type="primary" @click="exportData">导出</el-button>
        </el-col>
      </el-row>
    </div>
    <div class="list-container">
      <h4>注：本菜单数据T+1进行统计，即今天创建的单据，明天才能统计出来</h4>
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
        >
          <template slot-scope="scope">
            <span
              v-if="
                scope.row.statisticMap !== null &&
                  scope.row.statisticMap[column.key] !== undefined
              "
              >{{ scope.row.statisticMap[column.key] }}</span
            >
            <span v-else>{{ scope.row[column.key] }}</span>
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
import {
  defineComponent,
  ref,
  onMounted,
  getCurrentInstance
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import ucApi from "@/api/uc";

import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

export default defineComponent({
  name: "consumerSalesServiceList",
  components: {},
  props: {
    hideSearch: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const { proxy } = getCurrentInstance();
    let times = ref([
      new Date(new Date().toLocaleDateString()).getTime() - 604800000,
      new Date(new Date().toLocaleDateString()).getTime() - 86400000
    ]);
    let middleTimes = ref([]);
    const marketParams = ref({
      startTime: times.value[0],
      endTime: times.value[1],
      pageSize: 20,
      pageNo: 1,
      belongMarketClassify: "OP-YG0",
      market: ""
    });
    const total = ref(0);
    const tableData = ref([]);
    const tableHeader = ref();
    const loading = ref(false);
    let timeOutType = ref("");

    let { ROOT_market_classify, getTreeDictData } = useDictData([
      "ROOT_market_classify"
    ]);
    getTreeDictData("ROOT_market_classify").then(val => {
      getUcInfo();
    });
    const search = type => {
      tableHeader.value = [
        { name: "所属营销线", width: 150, key: "belongMarketClassifyName" },
        { name: "商场组织编码", width: 150, key: "orgNo" },
        { name: "商场名称", minWidth: 150, key: "orgName" }
      ];
      loading.value = true;
      consumerSalesService
        .statisticPage(marketParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
            let statisticMap = {};
            res.data.data.records.forEach(element => {
              if (element.statisticMap !== null) {
                statisticMap = element.statisticMap;
              }
            });
            if (statisticMap !== null) {
              for (const key in statisticMap) {
                tableHeader.value.push({
                  name: key,
                  minWidth: 150,
                  key: key
                });
              }
            }
          }
        })
        .finally(() => {
          setTimeout(() => {
            loading.value = false;
          }, 1500);
        });
    };
    const exportData = () => {
      loading.value = true;
      consumerSalesService
        .excelStatisticExport(marketParams.value)
        .then(res => {
          if (res.status === 200) {
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, "售服单量统计导出.xlsx");
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = "售服单量统计导出.xlsx";
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
            loading.value = false;
          }
        })
        .catch(error => {
          console.error(error);
        });
    };
    let flag = false;
    onMounted(() => {});
    const selectedExpectTime = val => {
      middleTimes.value = val;
      if (val !== null) {
        marketParams.value.startTime = val[0];
        marketParams.value.endTime = val[1];
      }
      flag = false;
    };
    const pickerOptions = {
      onPick: ({ maxDate, minDate }) => {
        flag = true;
        middleTimes.value = [];
        middleTimes.value[0] = minDate.getTime();
      },
      disabledDate(time) {
        if (middleTimes.value !== null && flag) {
          return (
            time.getTime() > middleTimes.value[0] + 518400000 ||
            time.getTime() < middleTimes.value[0] ||
            time.getTime() >=
              new Date(new Date().toLocaleDateString()).getTime()
          );
        } else {
          return (
            time.getTime() >=
            new Date(new Date().toLocaleDateString()).getTime()
          );
        }
      }
    };
    const getUcInfo = () => {
      ucApi.getCurrentUser({ platformType: "ASSP_CS" }).then(res => {
        if (res.data.status) {
          let roleList = res.data.roleList;
          // 存在售服平台-集团管理员、售服平台-超级管理员：选项值显示全量事业线，默认选中第一个（因为目前只有衣柜所有默认选中衣柜）
          if (
            roleList.some(
              val =>
              ["assp_cs_group_admin",
               "assp_cs_super_admin",
               "assp_cs_toilet_inside_market_reserve",
               "assp_cs_kitchen_inside_market",
               "assp_cs_smart_Home_inside_market_reserve"].includes(val.code)
            )
          ) {
            console.log(1);
            marketParams.value.belongMarketClassify = "";
            ROOT_market_classify.value.unshift({
              value: "",
              label: "全部"
            });
          } else {
            const user = JSON.parse(sessionStorage.getItem("currentUser"));

            marketParams.value.belongMarketClassify = user.allBelongClassify[0];
            if (marketParams.value.belongMarketClassify === "OP-YXZNBM") {
              ROOT_market_classify.value = [
                { value: "OP-YXZNBM", label: "营销职能部门" }
              ];
            } else {
              ROOT_market_classify.value = ROOT_market_classify.value.find(
                item => {
                  item.value === marketParams.value.belongMarketClassify;
                }
              );
            }
          }
          proxy.$forceUpdate();
          search();
        }
      });
    };
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      exportData,
      timeOutType,
      selectedExpectTime,
      times,
      pickerOptions,
      ROOT_market_classify,
      middleTimes
    };
  }
});
</script>
<style lang="scss" scoped>
.isAll {
  margin-right: 10px;
}
.market-list {
  .search-container {
    margin-bottom: 12px;
  }
  .pagination {
    text-align: right;
  }
}
::v-deep {
  .datePick {
    width: 100%;
  }
}
</style>
