<template>
  <div class="market-select" v-loading="loading">
    <search-area
      :paramsConfig="paramsConfig"
      @handle-search="getMarketData"
      @handle-select="paramsSelectChange"
      :params.sync="params"
      showSearchBtn="查询"
    ></search-area>
    <el-table
      ref="multipleTable"
      :data="tableData"
      style="width: 100%"
      height="49vh"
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
      :page-sizes="[10, 20, 100, 300, 1000]"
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
import { mapActions, mapState } from "vuex";
import uc from "@/api/uc";
export default {
  components: {
    SearchArea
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
          key: "marketRank",
          type: "base"
        },
        {
          formType: "select",
          placeholder: "请选择事业部",
          options: this.classifyList,
          key: "marketClassify",
          type: "base",
          disabled: this.classifyList.length === 1,
          defVal: this.classifyList[0] ? this.classifyList[0].value : ""
        },
        {
          formType: "select",
          placeholder: "请选择线别",
          options: this.marketLineList,
          key: "lineId",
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
    // 统一监听SearchParams组件的下拉选择事件，用于获取线别列表
    paramsSelectChange({ val, key }) {
      if (key === "marketClassify") {
        uc.getMarketAllLineConfigureListByCon({
          orgBelongMarketClassify: val
        }).then(res => {
          this.marketLineList = [];
          this.params.lineId = "";
          if (res) {
            this.marketLineList = getLineTreeToList(res[0].children);
          }
          function getLineTreeToList(data) {
            let list = [];
            if (Array.isArray(data)) {
              data.forEach(item => {
                if (item.children && Array.isArray(item.children)) {
                  let parentName = item.name;
                  item.children.forEach(child => {
                    list.push({
                      label: child.name + `(${parentName})`,
                      value: child.id
                    });
                  });
                }
              });
            }
            return list;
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
        this.params.marketClassify = this.classifyList[0].value;
        this.paramsSelectChange({
          val: this.classifyList[0].value,
          key: "marketClassify"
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
