import useUserInfo from "@/hooks/useUserInfo";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

export default {
  methods: {
    getBelongClassifyList() {
      const currentUserInfo = this.$currentUser.currentUser();
      if (currentUserInfo && currentUserInfo.authorities) {
        this.isInvestmentAdmin = currentUserInfo.authorities.some(item =>
          this.adminList.includes(item.authority)
        );
      }
      const allBelongClassify = currentUserInfo.allBelongClassify || [];
      let { ROOT_market_classify, getTreeDictData } = useDictData([
        "ROOT_market_classify"
      ]);
      getTreeDictData("ROOT_market_classify").then(res => {
        const classifyList = ROOT_market_classify.value;
        if (this.isInvestmentAdmin) {
          this.belongClassifyList = classifyList;
        } else {
          this.belongClassifyList = classifyList.filter(x => {
            return allBelongClassify.includes(x.value);
          });
          if (this.belongClassifyList[0]) {
            this.searchForm.belongMarketClassify = this.belongClassifyList[0].value;
          }
        }
        this.search();
      });
    },
    resetParams() {
      for (let key in this.searchForm) {
        if (this.isInvestmentAdmin || key !== "belongMarketClassify")
          this.searchForm[key] = "";
      }
      this.search();
    },
    formatSearchData(list) {
      list.forEach(item => {
        item.productInfo = JSON.parse(item.productInfo);
        item.surveyData = JSON.parse(item.surveyData);
      });
      return list;
    },
    getQuery(getPage) {
      if (!this.isInvestmentAdmin && this.belongClassifyList.length == 0) {
        this.$message.warning("没有数据权限，请联系管理员！");
        return;
      }
      let params = {};
      [
        "category",
        "belongMarketClassify",
        "customerName",
        "orgName",
        "orgNo",
        "mainContractNo"
      ].forEach(key => {
        if (this.searchForm[key]) {
          params[key] = this.searchForm[key];
        }
      });
      if (this.searchForm.month && this.searchForm.month.length) {
        params.statYearMouthStart = this.searchForm.month[0];
        params.statYearMouthEnd = this.searchForm.month[1];
      }
      if (getPage) {
        params.pageNo = this.pagination.page;
        params.pageSize = this.pagination.pageSize;
      }
      return params;
    },
    handleSizeChange: function(size) {
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      this.pagination.page = currentPage;
      this.search(1);
    },
    handleData(row, type) {
      if (type == "message") {
        this.$refs.productData.openDialog(row.productInfo, "产品信息");
      } else {
        this.$refs.productData.openDialog(row.surveyData, "调查数据");
      }
    }
  },
  mounted() {
    this.getBelongClassifyList();
  }
};
