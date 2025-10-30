<template>
  <div class="acticity-list">
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="search"
        :showSearchBtn="true"
        @update:params="update"
        ref="searchArea"
      >
      </search-area>
    </div>
    <div class="activeTable">
      <el-table
        v-loading="loading"
        :data="tableData"
        height="70vh"
        border
        style="width: 100%"
        class="tableSeciton"
        ref="multipleTable"
      >
        <template v-for="(list, index) in tableHeader">
          <el-table-column
            v-if="list.type === 'index'"
            :label="list.label"
            :key="index"
            type="index"
            :width="list.width || 55"
          ></el-table-column>
          <el-table-column
            v-else
            :label="list.label"
            :width="list.width"
            :prop="list.prop"
            :type="list.type"
            :key="index"
          >
            <template slot-scope="scope">
              <span v-if="list.label === '是否废除'">
                <span :key="index">
                  {{ !scope.row[list.prop] ? "是" : "否" }}
                </span>
              </span>
              <div v-else-if="list.label.includes('操作')">
                <el-button
                  type="text"
                  size="small"
                  @click="exportData(scope.row, 1)"
                  >签收明细</el-button
                >
                <el-button
                  type="text"
                  size="small"
                  @click="exportData(scope.row, 0)"
                  >未签收明细</el-button
                >
              </div>
              <span v-else>{{ scope.row[list.prop] }}</span>
            </template>
          </el-table-column>
        </template>
      </el-table>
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
    </div>
  </div>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect";
import SearchArea from "@/components/list/SearchArea.vue";
import uc from "@/api/uc";

export default {
  components: {
    SubsidySelect,
    SearchArea
  },
  filters: {},
  watch: {
    "searchParams.type"(val) {
      this.searchParams.classifySalesId = [];
      if (!val) return;
      // this.$set(this.searchParams, "classifySalesId", []);
      this.$http
        .get("${portal}/assp/institution/v1/getLineTreeList", {
          type: val
        })
        .then(res => {
          if (res.status) {
            this.paramsConfig[1].options = res.data.rows.reduce((prev, cur) => {
              cur.label = cur.name;
              cur.value = cur.belongMarketClassify;
              prev.push(cur);
              return prev;
            }, []);
          }
        })
        .catch(err => {
          console.log(err);
        });
    }
  },
  data() {
    return {
      tableData: [],
      params: {
        pageSize: 20, //类型：Number  必有字段  备注：页码大小
        page: 1,
        total: 0
      },
      selectedList: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "全部发布类型",
          key: "type",
          type: "base",
          defVal: "",
          isClearable: true,
          options: [
            {
              label: "集团通用发布",
              value: "集团通用发布"
            },
            {
              label: "事业部发布",
              value: "事业部发布"
            }
          ]
        },
        {
          formType: "select",
          placeholder: "全部事业部",
          key: "classifySalesId",
          type: "base",
          multiple: true,
          collapseTags: true,
          options: []
        },
        {
          formType: "selectorOrgTree",
          placeholder: "全部发布部门",
          key: "authDeptCodeList",
          type: "base",
          isClearable: true,
          options: []
        },
        {
          formType: "select",
          placeholder: "全部发布年份",
          key: "year",
          type: "base",
          options: []
        },
        {
          formType: "userSelect",
          placeholder: "发布人",
          key: "publisher",
          type: "base",
          isClearable: true,
          options: []
        },
        {
          formType: "input",
          placeholder: "请输入制度标题关键字",
          type: "base",
          key: "title",
          isClearable: true
        }
      ],
      searchParams: {
        publisher: "",
        authDeptCodeList: [],
        classifySalesId: []
      },
      detailId: "",
      tableHeader: [
        {
          label: "序号",
          type: "index"
        },
        {
          label: "制度名称",
          prop: "title",
          width: 200
        },
        {
          label: "签收商场数",
          prop: "signMarketCount"
        },
        {
          label: "查看商场数",
          prop: "readMarketCount"
        },
        {
          label: "查看总次数",
          prop: "readCount"
        },
        {
          label: "是否废除",
          prop: "contentStatus"
        },
        {
          label: "发布类型",
          prop: "type"
        },
        {
          label: "所属营销线",
          prop: "classifySalesName",
          width: 120
        },
        // {
        //   label: "发布部门",
        //   prop: "authDeptName"
        // },
        {
          label: "发布年份",
          prop: "year"
        },
        {
          label: "发布人",
          prop: "publisher"
        },
        {
          label: "操作-导出",
          prop: ""
        }
      ],
      loading: false
    };
  },
  methods: {
    handleSelectionChange(lists) {
      this.selectedList = lists.map(item => {
        return item.taskId;
      });
    },
    search() {
      this.getLists();
    },
    getLists() {
      this.loading = true;
      const { title, type, classifySalesId } = this.searchParams;
      const authDeptCodeList = this.searchParams.authDeptCodeList.reduce(
        (prev, cur) => {
          prev.push(cur.id);
          return prev;
        },
        []
      );
      const params = {
        pageBean: {
          page: this.params.page,
          pageSize: this.params.pageSize,
          showTotal: true
        },
        classifySalesIdList: classifySalesId,
        title,
        type,
        authDeptCodeList
      };
      this.$http
        .post("${portal}/assp/institution/v1/reportList", params)
        .then(res => {
          console.log(
            "🚀 ~ file: StoreReceiveList.vue ~ line 204 ~ getLists ~ res",
            res
          );
          this.loading = false;
          if (res.status) {
            this.tableData = res.data.data.rows;
            this.params.total = res.data.data.total;
          } else {
            this.tableData = [];
            this.params.total = 0;
          }
          // this.$nextTick(() => {
          //   this.$refs.multipleTable.doLayout();
          //   // el-table加ref="multipleTable"
          // });
        });
    },
    // // 获取全部事业部
    // getClassify() {
    //   uc.getLineTreeList().then(res => {
    //     if (res) {
    //       this.paramsConfig[0].options = res.map(item => {
    //         return {
    //           label: item.belongDepartmentName,
    //           value: item.belongMarketClassify
    //         };
    //       });
    //     }
    //   });
    // },
    // 导出
    exportData(row, isSign) {
      let excelName = row.title + (isSign ? "-已签收" : "-未签收");
      let path = isSign ? "regulation/signReport" : "regulation/notSignReport";
      let exportParam = {
        id: row.id
      };
      this.$store
        .dispatch(path, exportParam)
        .then(res => {
          if (res.status === 200) {
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, excelName + ".xlsx");
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = excelName + ".xlsx";
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
            this.loading = false;
          }
        })
        .catch(error => {
          console.error(error);
        });
    },
    update(val) {
      this.searchParams = val;
    },
    materialList(material) {
      let list = null;
      if (material !== "") {
        list = eval(material);
      } else {
        list = [];
      }
      return list;
    },
    setYearOptions() {
      this.paramsConfig = this.paramsConfig.reduce((prev, cur) => {
        if (cur.key === "year") {
          for (let i = 2021; i >= 2000; i--) {
            cur.options.push({
              label: i + "",
              value: i + ""
            });
          }
        }
        prev.push(cur);
        return prev;
      }, []);
    }
  },
  created() {
    this.setYearOptions();
    this.getLists();
  }
};
</script>
<style lang="scss" scoped>
.tableSeciton {
  margin-top: 10px;
  margin-bottom: 30px;
}
.buttonSection {
  margin-top: 10px;
}
.isAll {
  color: #606266;
}
::v-deep {
  .activeTable .el-table .cell > span {
    display: block;
    max-height: 70px;
    overflow-y: auto;
  }
  .el-pagination {
    text-align: right;
  }
}
</style>
