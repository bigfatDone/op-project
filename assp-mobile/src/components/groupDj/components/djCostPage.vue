<template>
  <el-container>
    <el-main>
      <div class="costBox">
        <span class="redCost">已发起金额：{{ pagination.applyCost }}</span>
        <span class="greenCost">已结算金额：{{ pagination.acountCost }}</span>
      </div>
      <costList :tableData="tableData" @updataList="search"></costList>
      <!--      <el-footer height="45px">-->
      <!--        <el-row type="flex" justify="end">-->
      <!--          <el-pagination-->
      <!--            @size-change="handleSizeChange"-->
      <!--            @current-change="handleCurrentChange"-->
      <!--            :current-page="pagination.page"-->
      <!--            :page-sizes="[10, 20, 30, 40]"-->
      <!--            :page-size="pagination.pageSize"-->
      <!--            layout="total, sizes, prev, pager, next, jumper"-->
      <!--            :total="pagination.total"-->
      <!--          >-->
      <!--          </el-pagination>-->
      <!--        </el-row>-->
      <!--      </el-footer>-->
    </el-main>
  </el-container>
</template>

<script>
import costList from "@/components/groupDj/components/costList";
export default {
  name: "djBPMList",
  components: {
    costList
  },
  props: {
    instId: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      formContentHeight: 300,
      pagination: {
        page: 1,
        pageSize: 100,
        total: 0,
        applyCost: null,
        acountCost: null
      },
      fullscreenLoading: false,
      tableData: []
    };
  },
  computed: {
    isLastDayOfMonth() {
      let date = new Date();
      let nextDate = new Date(date.getTime() + 24 * 3600000).getDate();
      return nextDate != 1;
    }
  },
  mounted() {
    if (window.innerHeight) {
      this.formContentHeight = window.innerHeight;
    } else if (document.body && document.body.clientHeight) {
      this.formContentHeight = document.body.clientHeight;
    }
    if (window == top) this.formContentHeight = this.formContentHeight - 300;
    this.search(true);
  },
  methods: {
    handleSizeChange: function(size) {
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      this.pagination.page = currentPage;
      this.search();
    },
    search(resetPage) {
      if (resetPage) this.pagination.page = 1;
      this.fullscreenLoading = true;
      let queryFilter = {
        pageBean: this.pagination,
        querys: [
          {
            group: "searchKey",
            operation: "EQUAL",
            property: "basic.inst_Id",
            relation: "OR",
            value: this.instId
          }
        ]
      };
      this.$http
        .post("${portal}/assp/djBpmAdjust/v1/listJsonV2", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            this.tableData = res.data.data.rows || [];
            this.pagination.page = res.data.data.page || 1;
            this.pagination.total = res.data.data.total || 0;
            this.pagination.applyCost = res.data.data.rows.reduce(
              (prev, cur) => {
                return prev + Number(cur.totalAmount);
              },
              0
            );
            this.pagination.acountCost = res.data.data.rows.reduce(
              (prev, cur) => {
                if (cur.status === "2") {
                  return prev + Number(cur.totalAmount);
                }
                return prev;
              },
              0
            );
            this.pagination.applyCost = this.pagination.applyCost.toFixed(2);
            this.pagination.acountCost = this.pagination.acountCost.toFixed(2);
          } else {
            this.tableData = [];
            this.pagination.page = 1;
            this.pagination.total = 0;
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    }
  }
};
</script>

<style lang="scss">
.costBox {
  padding: 10px;
}
.redCost {
  color: red;
}
.greenCost {
  padding-left: 50px;
  color: green;
}
</style>
