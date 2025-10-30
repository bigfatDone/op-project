<template>
  <div class="market-select" v-loading="loading">
    <search-area
      :paramsConfig="paramsConfig"
      @handle-search="handleSearch"
      @handle-select="paramsSelectChange"
      :params.sync="params"
      showSearchBtn="查询"
    >
      <template #moreSearchBtn>
        <div>
          <mutipleSearchDialogVue
            title="批量查询商场"
            placeholder="请输入商场编码"
            tips='多个查询，则换行或用","隔开。一次最多可搜索500个商场'
            style="margin-left: 6px;"
            @submit="mutipleSearch"
          ></mutipleSearchDialogVue>
        </div>
      </template>
    </search-area>
    <el-table
      ref="multipleTable"
      :data="tableData"
      style="width: 100%"
      height="45vh"
      border
      @select="selectChange"
      @select-all="selectChange"
      header-row-class-name="table-header"
    >
      <el-table-column
        align="center"
        type="selection"
        min-width="55"
      ></el-table-column>
      <el-table-column
        v-for="item in headerConfig"
        :key="item.prop"
        :label="item.label"
        :prop="item.prop"
        align="center"
        :min-width="item.width || 55"
      >
      </el-table-column>
    </el-table>
    <el-pagination
      class="pagination"
      :page-size.sync="pagination.pageSize"
      :page-sizes="[10, 20, 100, 300, 500]"
      :current-page.sync="pagination.pageNum"
      :pager-count="5"
      @current-change="getMarketData()"
      @size-change="getMarketData()"
      layout="total, prev, pager, next, jumper, sizes"
      :total="pagination.total"
    >
    </el-pagination>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea";
import mutipleSearchDialogVue from "./components/mutipleSearchDialog.vue";
import { mapActions, mapState } from "vuex";
import uc from "@/api/uc";
export default {
  components: {
    SearchArea,
    mutipleSearchDialogVue
  },
  props: {
    classify: {
      // 用于判断当前可选事业部
      type: [String, Array],
      default: () => []
    },
    outList: {
      type: Array,
      default: () => [] // 外部权限列表，优先获取
    },
    // 从父组件传入的已选列表
    selectList: {
      type: Array,
      default: () => []
    },
    config: {
      type: Object,
      default: () => {
        return {};
      }
    }
  },
  data() {
    return {
      headerConfig: [
        { label: "商场编号", prop: "orgNo", width: "80" },
        { label: "商场名称", prop: "orgName", width: "120" },
        {
          label: "商场行政区划",
          prop: "orgRegionPidsName",
          width: "160"
        }
      ],
      loading: false,
      tableData: [],
      pagination: {
        total: 0,
        pageSize: 10,
        pageNum: 1
      },
      currentSelectList: [],
      params: {},
      classifyList: [], // 事业部列表
      marketRankList: [], // 市场级别列表
      marketLineList: [] // 市场线别列表
    };
  },
  computed: {
    ...mapState({
      ucDic: state => state.ucenterDic.dictObj
    }),
    paramsConfig() {
      return [
        {
          formType: "input",
          placeholder: "请输入商场编码",
          key: "searchStr",
          type: "base"
        },
        {
          formType: "select",
          placeholder: "请选择市场级别",
          options: this.marketRankList,
          key: "orgMarketRank",
          type: "base"
        },
        {
          formType: "select",
          placeholder: "请选择事业部",
          options: this.classifyList,
          key: "orgBelongMarketClassify",
          type: "base",
          disabled: this.classifyList.length === 1,
          defVal: this.classifyList[0] ? this.classifyList[0].value : ""
        },
        {
          formType: "tree",
          placeholder: "请选择线别",
          options: this.marketLineList,
          key:
            this.config.markets && this.config.markets.multiple
              ? "regexpLineIdList"
              : "regexpLineId",
          type: "base",
          multiple:
            this.config.markets && this.config.markets.multiple
              ? this.config.markets.multiple
              : false
        },
        {
          formType: "channel",
          placeholder: "请选择渠道",
          multiple: true,
          key: "channelCodeList",
          type: "base"
        }
      ];
    },
    classifyFilter() {
      if (typeof this.classify === "string") {
        return this.classify.toLocaleUpperCase();
      } else if (Array.isArray(this.classify)) {
        return this.classify.map(item => item.toLocaleUpperCase());
      }
      return "";
    }
  },
  watch: {
    selectList() {
      this.initSelected();
    }
  },
  methods: {
    ...mapActions({
      loadUcDic: "ucenterDic/actionLoadDic"
    }),
    // 去掉线别中空的children
    deleteChildren(arr) {
      let childs = arr;
      for (let i = childs.length; i--; i > 0) {
        if (childs[i].children) {
          if (childs[i].children.length) {
            this.deleteChildren(childs[i].children);
          } else {
            delete childs[i].children;
          }
        }
      }
      return arr;
    },
    // 统一监听SearchParams组件的下拉选择事件，用于获取线别列表
    paramsSelectChange({ val, key }) {
      if (key === "orgBelongMarketClassify") {
        uc.getMarketAllLineConfigureListByCon({
          orgBelongMarketClassify: val
        }).then(res => {
          this.marketLineList = [];
          this.params.regexpLineIdList
            ? (this.params.regexpLineIdList = [])
            : (this.params.regexpLineId = "");
          if (res) {
            this.marketLineList = this.deleteChildren(res[0].children);
          }
        });
      }
    },
    // 列表选中逻辑
    selectChange(val) {
      const selectedList = [];
      const unSelectedList = [];
      const maxLength = Math.max(val.length, this.currentSelectList.length);
      if (maxLength === 0) return;
      for (let i = 0; i < maxLength; i++) {
        if (
          val[i] &&
          !this.currentSelectList.some(c => c.orgId === val[i].orgId)
        ) {
          selectedList.push(val[i]);
        }
        if (
          this.currentSelectList[i] &&
          !val.some(v => v.orgId === this.currentSelectList[i].orgId)
        ) {
          unSelectedList.push(this.currentSelectList[i]);
        }
      }
      this.currentSelectList = [...val];
      const _selectList = this.selectList
        .filter(x => !unSelectedList.some(i => i.orgId === x.orgId))
        .concat(selectedList);
      this.$emit("update:selectList", _selectList);
    },
    async mutipleSearch(params, cb) {
      // 容错半角逗号，圆角逗号，空格，换行符
      const str = params.replace(/[,，\s]/g, ",");
      // 过滤如果有人手贱输入多个逗号、空格符或者换行符产生的空值
      const list = str.split(",").filter(x => !!x);
      if (list.length > 500) {
        this.$message.error("商场搜索数量不能超过500个");
        return;
      }
      cb();
      await this.getMarketData({
        orgNoList: list,
        pageSize: 500
      });

      // 过滤出未能成功搜索的商场编码
      const unSearchOrgNoList = [];
      const resultOrgNoList = this.tableData.map(item =>
        item.orgNo.toLocaleUpperCase()
      );
      list.forEach(no => {
        if (!resultOrgNoList.includes(no.toLocaleUpperCase())) {
          unSearchOrgNoList.push(no);
        }
      });
      if (unSearchOrgNoList.length > 0) {
        this.$confirm(
          `${unSearchOrgNoList.join(",")}无结果返回！`,
          "系统提示",
          {
            closeOnClickModal: false
          }
        );
      }
    },
    handleSearch(params) {
      this.pagination.pageNum = 1;
      this.getMarketData(params);
    },
    async getMarketData(params) {
      if (this.outList.length > 0) {
        return this.outList;
      }
      if (params) {
        this.params = params;
      }
      const _params = Object.assign(
        {
          leaved: 0,
          delFlag: 0,
          pageNo: this.pagination.pageNum,
          pageSize: this.pagination.pageSize
        },
        this.params
      );
      this.loading = true;
      this.currentSelectList = [];
      let res;
      res = await uc.getMarketPageListByCon(_params);
      if (res) {
        this.tableData = res.records;
        this.pagination.total = res.total;
      }
      this.initSelected();
      this.loading = false;
    },
    // 初始化选中列表
    initSelected() {
      this.$refs.multipleTable.clearSelection();
      this.currentSelectList = [];
      for (let item of this.tableData) {
        if (this.selectList.some(x => x.orgId === item.orgId)) {
          this.$nextTick(() => {
            this.$refs.multipleTable.toggleRowSelection(item, true);
            this.currentSelectList.push(item);
          });
        }
      }
    }
  },
  created() {
    this.loadUcDic().then(() => {
      this.classifyList = this.ucDic.ROOT_market_classify.map(item => {
        return {
          label: item.label,
          value: item.value
        };
      }).filter(x => {
        if (!this.classifyFilter || this.classifyFilter.length === 0) {
          return x;
        } else {
          if (Array.isArray(this.classifyFilter)) {
            return this.classifyFilter.includes(x.value.toLocaleUpperCase());
          } else {
            return x.value.toLocaleUpperCase() === this.classifyFilter;
          }
        }
      });
      // 默认选中第一个，并且触发线别筛选
      if (this.classifyList.length > 0) {
        this.params.orgBelongMarketClassify = this.classifyList[0].value;
        this.paramsSelectChange({
          val: this.classifyList[0].value,
          key: "orgBelongMarketClassify"
        });
      }

      this.marketRankList = this.ucDic.ROOT_MARKETLEVEL.map(item => {
        return {
          label: item.label,
          value: item.value
        };
      });
    });
  }
};
</script>
<style lang="scss" scoped>
.market-select {
  ::v-deep .table-header {
    line-height: 20px;
  }
  .pagination {
    float: right;
  }
}
</style>
