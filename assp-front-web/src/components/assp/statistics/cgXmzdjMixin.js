import req from "@/request.js";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
export default {
  data() {
    return {
      fullscreenLoading: false,
      inst_title: "",
      inst_id: "",
      tableData: [],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0,
        showTotal: true
      }
    };
  },
  mounted() {
    this.search(1);
  },
  methods: {
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search(1);
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
    },
    getQuerys() {
      let querys = [];
      this.keyList.forEach((item, index) => {
        if (this[item]) {
          querys.push({
            property: `temp.${item}`,
            value: this[item],
            operation: this.operation[index],
            relation: "AND"
          });
        }
      });
      return querys;
    },
    search(resetPage) {
      if (resetPage) {
        this.pagination.page = 1;
      }
      this.fullscreenLoading = true;
      req
        .post(this.searchUrl, {
          pageBean: this.pagination,
          querys: this.getQuerys(),
          sorter: this.sorter
        })
        .then(response => {
          if (response.data && response.data.data) {
            this.tableData = response.data.data.rows || [];
            this.pagination.page = response.data.data.page;
            this.pagination.total = response.data.data.total;
          } else {
            this.tableData = [];
            this.pagination.page = 1;
            this.pagination.total = 0;
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    }, // 导出
    exportExcel() {
      const loading = this.$loading({
        lock: true,
        text: "正在导出报表请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let pageBean = {
        pageBean: null,
        sorter: this.sorter,
        querys: this.getQuerys()
      };
      this.$http
        .post(this.searchUrl, pageBean)
        .then(res => {
          if (res.data && res.data.data) {
            this.handleExportExcel(res.data.data.rows);
          } else {
            this.$message.warning("暂无数据,无法导出!");
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    handleExportExcel(allData) {
      const tHeader = this.filterVal.map(item => {
        return item.label;
      });
      const data = this.formatJson(this.filterVal, allData);
      export_json_to_excel(tHeader, data, this.exportTitle);
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.format) {
            return j.format(v[j.key.trim()], v);
          } else {
            return v[j.key.trim()];
          }
        })
      );
    },
    handleRowClick(row) {
      this.$router.push("/inst/" + row.instId + "/request");
    }
  }
};
