<template>
  <div>
    <el-header height="80px;">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="getLists(true)"
        :showSearchBtn="true"
        :showLabel="true"
        @update:params="update"
        ref="searchArea"
      >
        <div slot="button">
          <el-button
            v-if="hasPermission('djReportExport')"
            type="primary"
            size="small"
            @click="exportExcel"
            >导出</el-button
          >
        </div>
      </search-area>
    </el-header>
    <el-container>
      <el-table
        v-loading="loading"
        :data="tableData"
        height="70vh"
        border
        style="width: 100%"
        class="tableSeciton"
        ref="multipleTable"
      >
        <el-table-column label="序号" type="index" width="55"></el-table-column>
        <template v-for="(item, index) in tableHeader">
          <el-table-column
            :label="item.label"
            :width="item.width"
            :type="item.type"
            :key="index"
          >
            <template slot-scope="scope">
              <div v-if="item.render">
                <expand-dom :row="scope.row" :render="item.render"></expand-dom>
              </div>
              <div v-else-if="item.format">
                {{ item.format(scope.row[item.key]) }}
              </div>
              <div v-else>{{ scope.row[item.key] }}</div>
            </template>
          </el-table-column>
        </template>
      </el-table>
    </el-container>
    <el-footer>
      <el-pagination
        @size-change="getLists()"
        @current-change="getLists()"
        :current-page.sync="params.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="params.pageSize"
        :total="params.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </el-footer>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import uc from "@/api/uc";
import { getAsspApiParams } from "@/helper";
import elementDate from "element-ui/lib/utils/date";
import exportExcelMixins from "@/mixins/exportExcel.js";
import Permission from "@/mixins/permission.js";

export default {
  name: "zdyxMouthlyList",
  components: {
    SearchArea,
    expandDom: {
      functional: true,
      props: {
        row: Object,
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
          index: ctx.props.index
        };
        if (ctx.props.column) params.column = ctx.props.column;
        return ctx.props.render(h, params);
      }
    }
  },
  mixins: [exportExcelMixins, Permission],
  filters: {},
  computed: {
    paramsConfig() {
      return [
        {
          formType: "select",
          name: "所属经销部",
          placeholder: "全部所属经销部",
          key: "djs_belong_classify_id",
          type: "base",
          defVal: "",
          isClearable: true,
          options: this.classifySales
        },
        {
          formType: "datetimerange",
          name: "评价时间",
          startPlaceholder: "评价开始时间",
          endPlaceholder: "评价结束时间",
          key: "comments_create_time",
          type: "base",
          defVal: [
            new Date(`${new Date().getFullYear()}-01-01 00:00:00`),
            new Date(`${new Date().getFullYear()}-12-31 23:59:59`)
          ],
          multiple: true,
          collapseTags: true,
          options: []
        },
        {
          formType: "select",
          name: "点将师类型",
          placeholder: "全部点将师类型",
          key: "djs_types",
          type: "base",
          options: [
            {
              label: "商场点将师",
              value: 2
            },
            {
              label: "外部点将师",
              value: 1
            },
            {
              label: "内部点将师",
              value: 0
            }
          ]
        },
        {
          formType: "input",
          placeholder: "请输入点将师姓名/工号关键词进行搜索",
          type: "base",
          key: "keyWord",
          keyList: ["DJS_NAME_", "JOB_NUMBER_"],
          isClearable: true
        }
      ];
    }
  },
  props: ["businessLineId", "djType"],
  watch: {
    djType: function(nval) {
      this.search(true);
    }
  },
  data() {
    return {
      tableData: [],
      tableDataAll: [],
      params: {
        pageSize: 20, //类型：Number  必有字段  备注：页码大小
        page: 1,
        total: 0
      },
      isExporting: false,
      classifySales: [],
      searchParams: {
        comments_create_time: []
      },
      query: {
        business_online_id_: "",
        DJS_TYPE_: ""
      },
      tableHeader: [
        {
          label: "所属经销部",
          key: "djsBelongClassifyName"
        },
        {
          label: "点将师类型",
          key: "djsTypesName"
        },
        {
          label: "点将师工号",
          key: "jobNumber"
        },
        {
          label: "点将师姓名",
          key: "djsName"
        },
        {
          label: "非常优秀",
          key: "evaluate5"
        },
        {
          label: "优秀",
          key: "evaluate4"
        },
        {
          label: "良好",
          key: "evaluate3"
        },
        {
          label: "一般",
          key: "evaluate2"
        },
        {
          label: "较差",
          key: "evaluate1"
        },
        {
          label: "很差",
          key: "evaluate0"
        },
        {
          label: "月度服务支持满意",
          key: "monthlySatisfaction",
          width: 180
        },
        {
          label: "排名",
          key: "ranking"
        }
      ],
      loading: false
    };
  },
  methods: {
    getClassifySales() {
      let params = {
        querys: []
      };
      // key, value, group, operation, relation
      Object.keys(this.query).map(key => {
        params.querys.push(
          getAsspApiParams(key, this.query[key], "main", "EQUAL", "AND")
        );
      });
      this.$http
        .post("${portal}/assp/djApplyBase/v1/getClassifySales", params)
        .then(res => {
          if (res.status) {
            this.classifySales = res.data.data.reduce((prev, cur) => {
              prev.push({
                label: cur.djsBelongClassifyName,
                value: cur.djsBelongClassifyId
              });
              return prev;
            }, []);
          } else {
            this.classifySales = [];
          }
        });
    },
    getLists(reset) {
      if (
        !this.searchParams.comments_create_time ||
        !this.searchParams.comments_create_time.length
      ) {
        this.$message.warning("请填写评价时间");
        return;
      }
      if (reset) this.params.page = 1;
      let searchParams = JSON.parse(JSON.stringify(this.searchParams));
      searchParams.comments_create_time = searchParams.comments_create_time.reduce(
        (date, cur) => {
          date.push(elementDate.format(new Date(cur), "yyyy-MM-dd HH:mm:ss"));
          return date;
        },
        []
      );
      this.loading = true;
      let params = {
        pageBean: {
          page: this.params.page,
          pageSize: this.params.pageSize,
          showTotal: true
        },
        querys: []
      };
      if (this.isExporting) {
        params.pageBean = null;
      }
      Object.keys(this.query).map(key => {
        params.querys.push(
          getAsspApiParams(key, this.query[key], "main", "EQUAL", "AND")
        );
      });
      Object.keys(searchParams).map(key => {
        if (searchParams[key] || searchParams[key] === 0) {
          if (key === "keyWord") {
            const item = this.paramsConfig.find(_ => {
              return _.key === key;
            });
            item &&
              item.keyList.map(word => {
                params.querys.push(
                  getAsspApiParams(
                    word,
                    searchParams[key],
                    "query",
                    "LIKE",
                    "OR"
                  )
                );
              });
          } else {
            params.querys.push(
              getAsspApiParams(
                key,
                searchParams[key],
                "main",
                key === "comments_create_time" ? "BETWEEN" : "EQUAL",
                "AND"
              )
            );
          }
        }
      });
      params.querys = this.formatData(params.querys);
      return new Promise((resolve, reject) => {
        this.$http
          .post("${portal}/assp/djApplyBase/v1/djApplyBaseList", params)
          .then(res => {
            this.loading = false;
            if (res.status) {
              if (this.isExporting) {
                this.tableDataAll = res.data.rows;
                resolve(true);
              } else {
                this.tableData = res.data.rows;
                this.params.total = res.data.total;
              }
            } else {
              this.tableData = [];
              this.params.total = 0;
            }
          });
      });
    },
    formatData(querys) {
      if (querys && querys.length) {
        querys.map(item => {
          if (item.property == "comments_create_time") {
            item.property = "com.create_time";
          } else if (item.property == "djs_types") {
            item.property = "djs_type";
          }
        });
      }
      return querys;
    },
    async exportExcel() {
      const loading = this.$loading({
        lock: true,
        text: "正在导出报表请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let pageBean = { pageBean: null };
      this.isExporting = true;
      let resData = await this.getLists();
      loading.close();
      this.isExporting = false;
      if (resData) {
        if (this.tableDataAll.length > 0) {
          this.export2Excel({
            tableHeader: this.tableHeader,
            tableDataAll: this.tableDataAll,
            title: "主动营销月度报表"
          });
        } else {
          this.$message.warning("该统计报表暂无数据,无法导出!");
        }
      }
    },
    update(val) {
      this.searchParams = val;
    }
  },
  created() {
    this.query.business_online_id_ = this.businessLineId;
    this.query.DJS_TYPE_ = this.djType;
    this.getClassifySales();
    setTimeout(() => {
      this.getLists();
    }, 200);
  }
};
</script>
<style lang="scss" scoped></style>
