<template>
  <el-dialog
    title="选择门店"
    :visible.sync="dialogVisible"
    width="60%"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-container>
      <el-main>
        <selector
          ref="selector"
          @load="getShopList"
          :data="data"
          :pagination="pagination"
          :table-columns="tableColumns"
          :select-label="selectLabel"
          :quick-search-props="quickSearchProps"
          :single="single"
          search-placeholder="请输入门店名称"
          v-model="selectors"
        />
      </el-main>
    </el-container>
    <div slot="footer">
      <el-button @click="dialogVisible = false" size="small">取 消</el-button>
      <el-button type="primary" size="small" @click="handleSubmit"
        >确 定</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import ucApi from "@/api/uc";
export default {
  props: ["shopBelongMarketClassify"],
  data() {
    return {
      dialogVisible: true,
      fieldString: "",
      data: [],
      single: true,
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      tableColumns: [
        { prop: "shopName", label: "门店名称" },
        { prop: "shopNo", label: "门店编码" },
        { prop: "shopLocationAddress", label: "门店地址" }
      ],
      selectors: [],
      selectLabel: "shopName",
      quickSearchProps: "shopName"
    };
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    handleSubmit() {
      let selects = this.$refs.selector.selects;
      if (Array.isArray(selects) && selects.length > 0) {
        this.$emit("returnValue", selects[0]);
        this.handleClose();
      } else {
        this.$message.error("请选择门店");
      }
    },
    getShopList(param, cb) {
      let searchStr = "";
      if (param.querys && param.querys.length > 0) {
        searchStr = param.querys[0].value;
      }
      if (param.pageBean) {
        this.pagination.page = param.pageBean.page;
        this.pagination.pageSize = param.pageBean.pageSize;
      }
      let params = {
        searchStr: searchStr,
        shopBelongMarketClassify: this.shopBelongMarketClassify,
        shopIsPhysical: 1,
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize
      };
      ucApi
        .getShopList(params)
        .then(res => {
          this.data = res.records;
          this.pagination.page = res.current;
          this.pagination.pageSize = res.size;
          this.pagination.total = res.total;
          this.data.map(item => {
            item.id = item.shopId;
          });
        })
        .finally(() => {
          cb && cb();
        });
    }
  },
  created() {}
};
</script>
