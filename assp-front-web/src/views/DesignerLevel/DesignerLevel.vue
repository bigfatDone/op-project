<template>
  <div v-loading.fullscreen.lock="loading">
    <el-container style="margin: 0 auto">
      <el-header class="search-area" style="height: auto;">
        <div class="search-area__formArea">
          <div class="search-area__formArea-formItem">
            <ht-select
              v-model="quarter"
              :options="quarters"
              filterable
              placeholder="年份季度"
            />
          </div>
          <div class="search-area__formArea-formItem">
            <ht-select
              v-model="belongMarketClassifyList"
              :options="marketClassify"
              :props="{ key: 'value', value: 'label' }"
              filterable
              :multiple="isAdmin || marketClassify.length > 1"
              placeholder="所属事业部"
              :clearable="isAdmin"
            />
          </div>
          <div class="search-area__formArea-formItem">
            <ht-select
              v-model="currentSystemRankList"
              :options="sysLevels"
              multiple
              placeholder="本季度系统分级"
              clearable
            />
          </div>
          <div class="search-area__formArea-formItem">
            <ht-select
              v-model="currentAdjustRankList"
              :options="levels"
              multiple
              placeholder="当前调整分级"
              clearable
            />
          </div>
          <div class="search-area__formArea-formItem">
            <ht-select
              v-model="selfDefineChannel"
              :options="channels"
              placeholder="请选择渠道"
              clearable
            />
          </div>
          <div class="search-area__formArea-formItem">
            <el-input
              placeholder="请输入设计师姓名"
              v-model="designerName"
              clearable
            />
          </div>
          <div class="search-area__formArea-formItem">
            <MultipleSearch
              v-model="designerPhoneList"
              searchName="设计师手机号"
              ref="designerPhone"
            />
          </div>
          <div class="search-area__formArea-formItem">
            <el-input
              placeholder="请输入商场名称"
              v-model="marketOrgName"
              clearable
            />
          </div>
          <div class="search-area__formArea-formItem">
            <MultipleSearch
              v-model="marketOrgNoList"
              searchName="组织编码"
              ref="marketOrgNo"
            />
          </div>
          <div style="margin-right: 8px;">
            <el-button type="primary" @click="search" size="small">
              搜索
            </el-button>
            <el-button @click="reload" size="small">
              重置
            </el-button>
          </div>
          <div>
            <el-button type="primary" @click="openChangeDialog()" size="small">
              批量调整分级
            </el-button>
            <el-button type="primary" @click="exportData" size="small">
              导出
            </el-button>
          </div>
        </div>
      </el-header>
      <el-main>
        <el-table
          :data="tableData"
          style="width: 100%"
          @selection-change="handleSelectionChange"
          stripe
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
        >
          <el-table-column type="selection" width="55" fixed="left" />
          <el-table-column
            v-for="(item, index) in tableHeadList"
            :prop="item.prop"
            :label="item.label"
            :width="item.width"
            :key="index"
            :fixed="item.fixed || false"
          >
            <template v-if="!item.children" slot-scope="pscope">
              <div v-if="item.render">
                <expand-dom
                  :row="pscope.row"
                  :format="item"
                  :render="item.render"
                ></expand-dom>
              </div>
              <div v-else-if="item.format">
                {{ item.format(pscope.row[item.prop], pscope.row) }}
              </div>
              <div v-else-if="item.formatType">
                {{ formatItem(pscope.row[item.prop], item) }}
              </div>
              <div v-else>{{ pscope.row[item.prop] }}</div>
            </template>
            <template v-if="item.children">
              <el-table-column
                v-for="(itemSub, indexSub) in item.children"
                :prop="itemSub.prop"
                :label="itemSub.label"
                :width="itemSub.width"
                :key="indexSub"
              >
                <template slot-scope="scope">
                  <div v-if="itemSub.format">
                    {{ itemSub.format(scope.row[itemSub.prop], scope.row) }}
                  </div>
                  <div v-else-if="itemSub.formatType">
                    {{ formatItem(scope.row[itemSub.prop], itemSub) }}
                  </div>
                  <div v-else>{{ scope.row[itemSub.prop] }}</div>
                </template>
              </el-table-column>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" width="120">
            <template slot-scope="scope">
              <el-button type="text" @click="openChangeDialog(scope.row)"
                >调整</el-button
              >
              <el-button type="text" @click="openRecord(scope.row)"
                >调整记录</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            value-format="yyyy-MM-dd"
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 50, 100, 200, 300]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
    <MultipleChange :levels="levels" ref="multipleChange" @refresh="loadData" />
    <ChangeRecord ref="changeRecord" />
  </div>
</template>

<script>
import utils from "@/utils.js";
import MultipleSearch from "@/components/assp/DesignerLevel/multipleSearch.vue";
import MultipleChange from "@/components/assp/DesignerLevel/multipleChange.vue";
import ChangeRecord from "@/components/assp/DesignerLevel/changeRecord.vue";
import designerLevel from "@/api/designerLevel";
import moment from "moment";
import { downloadFile } from "@/helper/tool";

export default {
  components: {
    MultipleSearch,
    MultipleChange,
    ChangeRecord,
    expandDom: {
      functional: true,
      props: {
        row: Object,
        format: Object,
        render: Function,
        index: Number,
        column: {
          type: Object,
          default: null
        }
      },
      render: (h, ctx) => {
        const params = {
          row: ctx.props.row,
          format: ctx.props.format,
          index: ctx.props.index
        };
        if (ctx.props.column) params.column = ctx.props.column;
        return ctx.props.render(h, params);
      }
    }
  },
  data() {
    return {
      designerName: "",
      designerPhoneList: "",
      marketOrgName: "",
      marketOrgNoList: "",
      loading: false,
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      currentSystemRankList: "",
      currentAdjustRankList: "",
      levels: [
        { key: "A", value: "A" },
        { key: "B", value: "B" },
        { key: "C", value: "C" }
      ],
      selfDefineChannel: "",
      channels: [
        { key: "整装", value: "整装" },
        { key: "零售", value: "零售" },
        { key: "其他", value: "其他" }
      ],
      belongMarketClassifyList: "",
      marketClassify: [],
      quarters: [],
      quarter: "",
      tableData: [],
      tableHeadList: [
        {
          label: "营销事业部",
          prop: "belongDepartmentName",
          fixed: true,
          width: 150
        },
        {
          label: "商场名称",
          prop: "marketOrgName",
          fixed: true,
          width: 150
        },
        {
          label: "设计师",
          prop: "designerName",
          fixed: true
        },
        {
          label: "渠道",
          prop: "selfDefineChannel"
        },
        {
          label: "本季度系统分级",
          prop: "currentSystemRank"
        },
        {
          label: "当前调整分级",
          prop: "currentAdjustRank",
          format(val, row) {
            return val || "--";
          }
        },
        {
          label: "上季度调整分级",
          prop: "lastAdjustRank",
          format(val, row) {
            return val || "--";
          }
        },
        {
          label: "调整分级与上季度对比",
          prop: "currentAdjustRankCompared",
          formatType: "DICT",
          formatValue: [
            { key: "DOWN", value: "下降" },
            { key: "UP", value: "提升" },
            { key: "STAY", value: "持平" }
          ],
          render: (h, params) => {
            let curItem = params.format.formatValue.find(
              item => item.key == params.row.currentAdjustRankCompared
            );
            let attrs = null;
            let data = "--";
            if (curItem) {
              if (curItem.key == "DOWN") {
                attrs = {
                  attrs: { style: "color: red;" }
                };
              }
              data = curItem.value;
            }
            return h("div", attrs, data);
          }
        },
        {
          label: "本季度最新调整时间",
          prop: "currentAdjustDt",
          width: 140,
          formatType: "TIME"
        },
        {
          label: "本季度最新调整来源",
          prop: "currentAdjustOrg",
          formatType: "DICT",
          formatValue: [
            { key: "OPPEIN", value: "集团" },
            { key: "MARKET", value: "商场" }
          ]
        },
        {
          label: "本季度情况",
          children: [
            {
              label: "客增责遗留单量",
              prop: "currentPeriodCustomerResponsibilityCount"
            },
            {
              label: "设计责遗留单量",
              prop: "currentPeriodDesignerResponsibilityCount"
            },
            {
              label: "设计客增责遗留单量",
              prop: "currentPeriodLegacyCount"
            },
            {
              label: "出仓单量",
              prop: "currentPeriodOrderCount"
            },
            {
              label: "设计客增责遗留率",
              prop: "currentPeriodLegacyRate",
              formatType: "PERCENT"
            },
            {
              label: "设计客增责遗留率同级别排名",
              prop: "currentPeriodLegacyCountSortNo",
              formatType: "PERCENT",
              width: 84
            },
            {
              label: "出仓单量商场排名",
              prop: "currentPeriodOrderCountSortNo",
              formatType: "PERCENT"
            }
          ]
        },
        {
          label: "上季度情况",
          children: [
            {
              label: "客增责遗留单量",
              prop: "lastPeriodCustomerResponsibilityCount"
            },
            {
              label: "设计责遗留单量",
              prop: "lastPeriodDesignerResponsibilityCount"
            },
            {
              label: "设计客增责遗留单量",
              prop: "lastPeriodLegacyCount"
            },
            {
              label: "设计客增责遗留率",
              prop: "lastPeriodLegacyRate",
              formatType: "PERCENT"
            },
            {
              label: "设计客增责遗留率同级别排名",
              prop: "lastPeriodLegacyCountSortNo",
              formatType: "PERCENT",
              width: 84
            },
            {
              label: "出仓单量商场排名",
              prop: "lastPeriodOrderCountSortNo",
              formatType: "PERCENT"
            }
          ]
        },
        {
          label: "商场组织编码",
          prop: "marketOrgNo"
        },
        {
          label: "市场级别（最高）",
          prop: "marketRank"
        },
        {
          label: "设计师账号",
          prop: "designerAccount"
        },
        {
          label: "设计师电话",
          prop: "designerPhone",
          width: 100
        },
        {
          label: "设计师账号状态",
          prop: "designerAccountStatus",
          formatType: "DICT",
          formatValue: [
            { key: "UNUSED", value: "未启用" },
            { key: "INACTIVATED", value: "未激活" },
            { key: "NORMAL", value: "正常" },
            { key: "DISABLE", value: "禁用" },
            { key: "INVALID", value: "失效" },
            { key: "UNKOWN", value: "未知" }
          ]
        },
        {
          label: "账号创建时间",
          prop: "designerAccountCreateDt",
          formatType: "TIME",
          width: 140
        }
      ],
      dataSelection: []
    };
  },
  computed: {
    isAdmin({ $currentUser }) {
      return (
        $currentUser.isAsspAdmin() ||
        $currentUser.hasAuthority("designerLevelAdmin")
      );
    },
    sysLevels({ levels }) {
      let curLevels = utils.deepClone(levels);
      curLevels.push({ key: "NA", value: "NA" });
      return curLevels;
    }
  },
  created() {
    this.quarters = this.getAllQuarters();
    this.getMarketClassify();
  },
  watch: {},
  methods: {
    hasPower() {
      if (
        !this.isAdmin &&
        (!this.marketClassify || !this.marketClassify.length)
      ) {
        this.$message.warning("您没有数据权限查看该页面");
        return false;
      }
      return true;
    },
    formatItem(value, filter) {
      if (value === "" || value === null || value === undefined) return "";
      let formatValue = filter.formatValue;
      let formatType = filter.formatType;
      if (formatType == "TIME") {
        //formatValue: //默认格式YYYY-MM-DD HH:mm:ss
        return moment(value).format(formatValue || "YYYY-MM-DD HH:mm:ss");
      } else if (formatType == "DICT") {
        if (formatValue) {
          let choItem = formatValue.find(item => {
            return item.key == value;
          });
          return choItem ? choItem.value : value;
        }
      } else if (formatType == "PERCENT") {
        let fixed = value == 1 || value == 0 ? 0 : 2;
        return `${(value * 100).toFixed(fixed)}%`;
      }
      return value;
    },
    getMarketClassify() {
      this.$store.dispatch("ucenterDic/actionLoadDic").then(resp => {
        const allMarketClassify = resp.ROOT_ASSP_designer_level_business_line;
        if (this.isAdmin) {
          this.marketClassify = allMarketClassify;
          this.loadData();
        } else {
          const currentUser = this.$currentUser.currentUser();
          let allBelongClassify =
            currentUser && currentUser.allBelongClassify
              ? currentUser.allBelongClassify
              : [];
          if (allBelongClassify.length) {
            this.marketClassify = allMarketClassify.filter(item =>
              allBelongClassify.includes(item.value)
            );
          }
          if (this.marketClassify[0]) {
            this.belongMarketClassifyList = this.marketClassify[0].value;
            this.loadData();
          }
        }
      });
    },
    handleSizeChange: function(size) {
      this.pagination.pageSize = size;
      this.pagination.page = 1;
      this.loadData();
    },
    handleCurrentChange: function(currentPage) {
      this.pagination.page = currentPage;
      this.loadData();
    },
    getAllQuarters() {
      let date = new Date();
      let year = date.getFullYear();
      let month = Math.floor((date.getMonth() + 1) / 3);
      let quarters = [];
      const num = ["", "一", "二", "三", "四"];
      for (let i = 2024; i <= year; i++) {
        let curMonth = i < year ? 4 : month;
        for (let j = 1; j <= curMonth; j++) {
          quarters.push({
            key: `${i}Q${j}`,
            value: `${i}年第${num[j]}季度`
          });
        }
      }
      if (quarters.length) {
        this.quarter = quarters[quarters.length - 1].key;
      }
      return quarters;
    },
    reload() {
      this.designerName = "";
      this.currentAdjustRankList = "";
      this.currentSystemRankList = "";
      this.$refs.designerPhone.setVal("");
      this.$refs.marketOrgNo.setVal("");
      if (this.isAdmin) this.belongMarketClassifyList = "";
      this.search();
    },
    search() {
      this.pagination.page = 1;
      this.loadData();
    },
    loadData() {
      if (!this.hasPower()) return;
      this.loading = true;
      designerLevel
        .getReportList(this.getQuery())
        .then(res => {
          if (res && res.data) {
            this.pagination.total = res.data.total;
            this.pagination.page = res.data.current;
            this.tableData = res.data.records || [];
          } else {
            this.$message.warning(res.data.message || "获取设计师等级数据失败");
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    exportData() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出设计师等级信息",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let params = this.getQuery(1);
      designerLevel
        .exportReportList(this.getQuery(1))
        .then(res => {
          downloadFile(res, `${params.exportFileName}.xlsx`);
        })
        .finally(() => {
          loading.close();
        });
    },
    getQuery(type) {
      let params = type
        ? {
            currentRankPeriod: this.quarter,
            exportFileName: this.exportFileName(),
            exportSheets: [this.getExportSheets()]
          }
        : {
            pageNo: this.pagination.page,
            pageSize: this.pagination.pageSize,
            currentRankPeriod: this.quarter
          };
      let paramsItem = ["designerName", "selfDefineChannel", "marketOrgName"];
      paramsItem.forEach(item => {
        if (this[item]) params[item] = this[item];
      });
      let paramsItem1 = [
        "designerPhoneList",
        "marketOrgNoList",
        "belongMarketClassifyList",
        "currentSystemRankList",
        "currentAdjustRankList"
      ];
      paramsItem1.forEach(item => {
        if (this[item])
          params[item] = this[item].split(",").map(item => item.trim());
      });
      if (!this.isAdmin && !this.belongMarketClassifyList) {
        params.belongMarketClassifyList = this.marketClassify.map(
          item => item.value
        );
      }
      return params;
    },
    exportFileName() {
      let date = new Date().getTime();
      return `${this.quarter}设计师等级${date}`;
    },
    getExportSheets() {
      let headers = [];
      this.tableHeadList.forEach(item => {
        if (item.children) {
          item.children.forEach(child => {
            headers.push(this.getTableHeadItem(child, item));
          });
          return;
        }
        headers.push(this.getTableHeadItem(item));
      });
      return {
        sheetName: "设计师等级",
        headers
      };
    },
    getTableHeadItem(item, parentItem) {
      let newItem = {
        headerName: item.label,
        field: item.prop
      };
      if (parentItem) {
        newItem.headerGroup = parentItem.label;
      }
      if (item.formatType) {
        newItem.format = { type: item.formatType };
        if (item.formatType == "TIME") {
          newItem.format.timeFormat = item.formatValue || "YYYY-MM-DD HH:mm:ss";
        } else if (item.formatType == "DICT") {
          newItem.format.enumFormat = item.formatValue;
        }
      }
      return newItem;
    },
    handleSelectionChange(val) {
      this.dataSelection = val;
    },
    openChangeDialog(data) {
      let type = 0;
      if (!data) {
        if (!this.dataSelection || !this.dataSelection.length) {
          this.$message.warning("请选择设计师");
          return;
        }
        let seleItem = this.dataSelection.find(item => {
          return !item.designerAccount;
        });
        if (seleItem) {
          this.$message.warning("当前选中设计师无账号信息");
          return;
        }
        type = 1;
        data = this.dataSelection;
      } else {
        if (!data.designerAccount) {
          this.$message.warning("当前设计师无账号信息");
          return;
        }
      }
      this.$refs.multipleChange.openPage(type, data);
    },
    openRecord(data) {
      this.$refs.changeRecord.openPage(data);
    }
  }
};
</script>
<style lang="scss" scoped>
.search-area {
  width: 100%;
  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  &__formArea {
    display: flex;
    flex-wrap: wrap;
    margin-right: 1em;
    align-items: center;
    &-formItem {
      flex: 1;
      flex-basis: 150px; //兼容ie11
      // max-width: 180px;
      margin-right: 8px;
      margin-bottom: 8px;
      margin-top: 8px;
      display: flex;
      align-items: center;
      .formItemLabel {
        margin-right: 5px;
      }
      .formItemLabel ~ div {
        flex: 1;
      }
    }
  }
  &__buttonArea {
    flex-shrink: 0;
    margin-left: 1em;
    display: flex;
  }
  &__advance {
    margin-top: 1em;
    &-button {
      display: flex;
      justify-content: center;
    }
  }
}
</style>
