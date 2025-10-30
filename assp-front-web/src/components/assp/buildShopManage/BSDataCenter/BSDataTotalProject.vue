<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item> <BSTimeSelector v-model="seleTime"/></el-form-item>
            <el-form-item label="所属事业部">
              <BSClassifySelector
                ref="djRelation"
                v-model="businessOnlineId"
                :updateClassify="updateClassify"
                :type="0"
              />
            </el-form-item>
            <el-form-item>
              <el-button icon="el-icon-search" @click="search()" type="primary"
                >查询
              </el-button>
              <el-button
                v-if="hasPermission('BSDataTotalViewExport')"
                icon="el-icon-right"
                @click="exportExcel"
                type="primary"
                >导出
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding: 0 60px 30px">
        <el-table
          :row-style="{ height: '42px' }"
          ref="mainTable"
          :span-method="objectSpanMethod"
          :data="tableData"
          :border="true"
          :cell-class-name="cellClassName"
          header-row-class-name="headerRowClass"
          style="width: 100%"
        >
          <el-table-column type="index" width="50" align="center" label="序号">
          </el-table-column>
          <el-table-column
            property="belongMarketClassifyName"
            align="center"
            label="事业部"
            min-width="100"
          >
            <template v-slot="{ row }">
              {{
                row.belongMarketClassify
                  | filterClassify(row.belongMarketClassifyName, allClassify)
              }}
            </template>
          </el-table-column>
          <el-table-column
            property="templateName"
            width="280"
            align="center"
            label="项目模板"
          ></el-table-column>
          <el-table-column
            property="sysNum"
            min-width="70"
            align="center"
            label="建店项目数"
          >
            <template v-slot="{ row }">
              {{ row.sysNum | filterNum }}
            </template>
          </el-table-column>
          <el-table-column
            label="系统口径（项目系统周期目标-创建时间）"
            align="center"
          >
            <el-table-column
              v-for="(item, index) in attrList"
              :key="index"
              :property="item.property"
              min-width="70"
              align="center"
              :label="item.label"
            >
              <template v-slot="{ row }">
                {{ row[item.property] | filterNum(row, item.type) }}
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column
            label="业务口径（项目周期终点-项目周期起点）"
            align="center"
          >
            <el-table-column
              v-for="(item, index) in attrList1"
              :key="index"
              :property="item.property"
              min-width="70"
              align="center"
              :label="item.label"
            >
              <template v-slot="{ row }">
                {{ row[item.property] | filterNum(row, item.type) }}
              </template>
            </el-table-column>
          </el-table-column>
        </el-table>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import BSClassifySelector from "../Components/BSClassifySelector.vue";
import BSTimeSelector from "./BSTimeSelector.vue";
import { downloadFile } from "@/helper/tool";
import Permission from "@/mixins/permission.js";

export default {
  name: "BSProjectOrder",
  mixins: [Permission],
  components: {
    BSClassifySelector,
    BSTimeSelector
  },
  data() {
    return {
      seleTime: [],
      tableData: [],
      fullscreenLoading: false,
      isFirst: false,
      businessOnlineId: "",
      curClassifys: [],
      totalIndexList: [],
      attrList: [
        {
          property: "sysEndNum",
          label: "已完结项目数"
        },
        {
          property: "sysAvgDay",
          label: "已完结项目平均天数"
        },
        {
          property: "sysPostponeNum",
          label: "超期项目数",
          type: 2
        },
        {
          property: "sysOnTimeRate",
          label: "项目按期完成率",
          type: 1
        },
        {
          property: "sysDay",
          label: "项目系统周期目标"
        }
      ],
      attrList1: [
        {
          property: "selfEndNum",
          label: "已完结项目数"
        },
        {
          property: "selfAvgDay",
          label: "已完结项目平均天数"
        },
        {
          property: "selfPostponeNum",
          label: "超期项目数",
          type: 3
        },
        {
          property: "selfOnTimeRate",
          label: "项目按期完成率",
          type: 1
        },
        {
          property: "selfStartTag",
          label: "项目周期起点"
        },
        {
          property: "selfEndTag",

          label: "项目周期终点"
        },
        {
          property: "selfDay",
          label: "项目建店周期目标"
        }
      ]
    };
  },
  props: {
    setTotalChart: Function
  },
  filters: {
    filterNum(value, row, type) {
      if (value == null || value == undefined) return "/";
      if (type == 1) {
        let fixedNum = value == 1 || value == 0 ? 0 : 2;
        return (value * 100).toFixed(fixedNum) + "%";
      } else if (type == 2) {
        return value + row.sysPostponeNum2;
      } else if (type == 3) {
        return value + row.selfPostponeNum2;
      }
      return value;
    },
    filterClassify(value, value1, allClassify) {
      return allClassify[value] || value1;
    }
  },
  computed: {
    allClassify() {
      var item = {};
      this.curClassifys.forEach(obj => {
        item[obj.orgBelongMarketClassify] = obj.orgBelongMarketClassifyName;
      });
      return item;
    }
  },
  watch: {},
  mounted() {},
  methods: {
    hasPower() {
      if (!this.curClassifys || !this.curClassifys.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      return true;
    },
    search() {
      if (!this.hasPower()) return;
      this.fullscreenLoading = true;
      let queryFilter = this.getQuerys();
      req
        .post("${ssms}/projectStatistics/project", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            this.formatData(res.data.data);
          } else {
            this.formatData([]);
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    formatData(list) {
      var newList = [],
        codeList = [],
        totalIndex = 0,
        totalIndexList = [];
      list.forEach(item => {
        if (codeList.indexOf(item.belongMarketClassify) == -1) {
          if (codeList.length) this.setTotalData(newList[totalIndex]);
          codeList.push(item.belongMarketClassify);
          let totalItem = { ...item };
          totalItem.subItem = [item];
          totalIndex = newList.length;
          totalIndexList.push(totalIndex);
          newList.push(totalItem);
          newList.push(item);
        } else {
          newList[totalIndex].subItem.push(item);
          newList.push(item);
        }
      });
      if (newList[totalIndex]) this.setTotalData(newList[totalIndex]);
      this.getNullData(newList, totalIndexList, codeList);
    },
    setTotalData(totalItem) {
      let notShowKey = [
        "sysNum",
        "sysEndNum",
        "sysPostponeNum",
        "sysPostponeNum2",
        "selfEndNum",
        "selfPostponeNum",
        "selfPostponeNum2",
        "sysTotalDay",
        "selfTotalDay"
        // "sysTotalRate",
        // "selfTotalRate"
      ];
      notShowKey.forEach(key => {
        totalItem[key] = 0;
      });
      totalItem.templateName = "总体";
      totalItem.selfDay = "/";
      totalItem.sysDay = "/";
      totalItem.subItem.forEach(item => {
        for (let i = 0; i < 7; i++) {
          let key = notShowKey[i];
          if (item[key]) totalItem[key] += item[key];
        }
        if (item.sysEndNum) {
          if (item.sysAvgDay)
            totalItem.sysTotalDay += item.sysEndNum * item.sysAvgDay;
          // if (item.sysOnTimeRate)
          //   totalItem.sysTotalRate += item.sysEndNum * item.sysOnTimeRate;
        }
        if (item.selfEndNum) {
          if (item.selfAvgDay)
            totalItem.selfTotalDay += item.selfEndNum * item.selfAvgDay;
          // if (item.selfOnTimeRate)
          //   totalItem.selfTotalRate += item.selfEndNum * item.selfOnTimeRate;
        }
      });
      totalItem.sysAvgDay = totalItem.sysEndNum
        ? (totalItem.sysTotalDay / totalItem.sysEndNum).toFixed(2)
        : 0;
      totalItem.selfAvgDay = totalItem.selfEndNum
        ? (totalItem.selfTotalDay / totalItem.selfEndNum).toFixed(2)
        : 0;
      totalItem.sysOnTimeRate = totalItem.sysEndNum
        ? (
            (totalItem.sysEndNum - totalItem.sysPostponeNum) /
            totalItem.sysEndNum
          ).toFixed(4)
        : null;
      totalItem.selfOnTimeRate = totalItem.selfEndNum
        ? (
            (totalItem.selfEndNum - totalItem.selfPostponeNum) /
            totalItem.selfEndNum
          ).toFixed(4)
        : null;
      // totalItem.sysOnTimeRate = totalItem.sysEndNum
      //   ? (totalItem.sysTotalRate / totalItem.sysEndNum).toFixed(3)
      //   : 0;
      // totalItem.selfOnTimeRate = totalItem.selfEndNum
      //   ? (totalItem.selfTotalRate / totalItem.selfEndNum).toFixed(3)
      //   : 0;
    },
    getNullData(newList, totalIndexList, codeList) {
      var nullDataList = [];
      if (this.businessOnlineId) {
        if (codeList.indexOf(this.businessOnlineId) == -1)
          nullDataList.push(
            this.curClassifys.find(item => {
              return item.orgBelongMarketClassify == this.businessOnlineId;
            })
          );
      } else {
        this.curClassifys.forEach(item => {
          if (codeList.indexOf(item.orgBelongMarketClassify) == -1) {
            nullDataList.push(item);
          }
        });
      }
      this.getTemplate(nullDataList, totalIndexList, newList, 0);
    },
    async getTemplate(nullDataList, totalIndexList, newList, index) {
      if (!nullDataList[index]) {
        this.totalIndexList = totalIndexList;
        this.tableData = newList;
        if (this.isFirst) {
          this.isFirst = false;
          this.setTotalChart && this.setTotalChart(newList);
        }
        return;
      }
      const item = nullDataList[index];
      let queryFilter = {
        belongMarketClassify: item.orgBelongMarketClassify,
        versionType: "MASTER",
        draft: "NEGATIVE"
      };
      const res = await req.post(
        "${ssms}/projectTemplate/getTemplateFlowNodes",
        queryFilter
      );
      var allTemplateList =
        res && res.data && res.data.data && res.data.data.data
          ? res.data.data.data
          : [];
      var nullTemp = [
        {
          belongMarketClassify: item.orgBelongMarketClassify,
          belongMarketClassifyName: item.orgBelongMarketClassifyName,
          sysDay: "/",
          selfDay: "/",
          templateName: "总体"
        }
      ];
      allTemplateList.forEach(obj => {
        nullTemp.push({
          belongMarketClassify: item.orgBelongMarketClassify,
          belongMarketClassifyName: item.orgBelongMarketClassifyName,
          sysDay: obj.mainStreamDay || "/",
          selfDay: obj.planDays || "/",
          templateName: obj.name
        });
      });
      totalIndexList.push(newList.length);
      newList = newList.concat(nullTemp);
      this.getTemplate(nullDataList, totalIndexList, newList, index + 1);
    },
    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 1 || columnIndex === 13 || columnIndex === 14) {
        let totalIndex = this.totalIndexList.indexOf(rowIndex);
        if (totalIndex != -1) {
          let endIndex =
            this.totalIndexList[totalIndex + 1] || this.tableData.length;
          return {
            rowspan: endIndex - this.totalIndexList[totalIndex],
            colspan: 1
          };
        } else {
          return {
            rowspan: 0,
            colspan: 0
          };
        }
      }
    },
    cellClassName({ row, column, rowIndex, columnIndex }) {
      if (columnIndex != 1 && columnIndex != 13 && columnIndex != 14) {
        if (row.templateName == "总体") return "totalRowCell";
      }
      return "";
    },
    exportExcel() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出建店事业部项目总体情况表",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .post(
          "${ssms}/projectStatistics/exportProject",
          this.getQuerys(1),
          "blob"
        )
        .then(res => {
          downloadFile(res.data, "事业部项目总体情况表.xlsx");
        })
        .finally(() => {
          loading.close();
        });
    },
    getQuerys(isExport) {
      var queryFilter = isExport ? {} : { pageNo: 1, pageSize: 500 };
      if (this.businessOnlineId) {
        queryFilter.belongMarketClassifies = [this.businessOnlineId];
      }
      if (this.seleTime && this.seleTime.length == 2) {
        queryFilter.dateTimes = [
          this.seleTime[0] + " 00:00:00",
          this.seleTime[1] + " 23:59:59"
        ];
      }
      return queryFilter;
    },
    updateClassify(data, orgClassify, userType, isGetData) {
      this.curClassifys = data;
      this.isFirst = true;
      this.search();
    }
  }
};
</script>

<style lang="scss" scoped>
::v-deep .totalRowCell {
  background-color: rgba(0, 153, 255, 0.1);
  color: #000;
  font-size: 14px;
}
::v-deep .headerRowClass {
  // color: #000;
  font-size: 14px;
}
</style>
