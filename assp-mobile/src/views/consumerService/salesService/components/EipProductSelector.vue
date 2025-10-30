<template>
  <el-dialog
    title="选择产品"
    :visible.sync="dialogVisible"
    :fullscreen="true"
    :modal="false"
    :before-close="handleClose"
    :close-on-click-modal="false"
    :append-to-body="appendToBody"
  >
    <div class="productSelectorTips">
      <div>1.AS-开头的整装专供产品，可通过产品本身或外包装标贴进行识别，<span class="orangeText" @click="openTipsImg">点击查看实例图片</span></div>
      <div>2.若需下AS-开头的安维产品，在产品型号搜索框输入AS-系统可自动筛选安维产品型号进行下单</div>
    </div>
    <el-tabs v-model="activeName">
      <el-tab-pane 
        label="客户安装过的产品" 
        name="first" 
        v-if="showInstallProduct">
        <template>
          <selectorDialog
            ref="selectorInstall"
            @load="loadInstall"
            @reset="reset"
            :data="installData"
            :pagination="installPagination"
            :table-columns="installTableColumns"
            :select-label="selectLabel"
            :quick-search-props="quickSearchProps"
            :single="single"
            :class="{
              'no-move-btn': single,
              'other-search-attr': ['CDBH', 'WYBZP'].includes(otherCategory)
            }"
            search-placeholder="产品型号关键字模糊查询"
            :show-search-box="false"
            checked-status-key="id"
            :show-pagination="false"
            v-model="installSelectors"
          />
        </template>
      </el-tab-pane>
      <el-tab-pane label="欧派电器产品库" name="second">
        <div class="classifySelect" v-if="otherCategory == 'CDBH'">
          <el-cascader
            ref="labelsCascader"
            v-model="brandThirdId"
            @change="handleChangelabel"
            :options="prodTypeTree"
            :props="{
              value: 'brandThirdId',
              label: 'name'
            }"
          ></el-cascader>
        </div>
        <div class="classifySelect" v-if="otherCategory == 'WYBZP'">
          <el-select
            v-model="classify1"
            style="width:100%;"
            placeholder="一级目录"
            @change="changeClassify1"
          >
            <el-option label="OEM（标准品）" value="OEM（标准品）"></el-option>
            <el-option
              label="浴室柜（标准品）"
              value="浴室柜（标准品）"
            ></el-option>
            <el-option
              label="淋浴房（标准品）"
              value="淋浴房（标准品）"
            ></el-option>
          </el-select>
        </div>
        <selectorDialog
          v-if="dialogVisible"
          ref="selector"
          @load="load"
          :data="data"
          :pagination="pagination"
          :table-columns="tableColumns"
          :select-label="selectLabel"
          :quick-search-props="quickSearchProps"
          :single="single"
          :class="{
            'no-move-btn': single,
            'other-search-attr': ['CDBH', 'WYBZP'].includes(otherCategory)
          }"
          search-placeholder="产品型号/名称关键字模糊查询"
          checked-status-key="id"
          v-model="selectors"
        />
      </el-tab-pane>
    </el-tabs>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" size="small" @click="handleDialogSure"
        >确 定</el-button
      >
      <el-button size="small" @click="handleDialogCancel">取 消</el-button>
    </span>
    <fullViewPdf
      ref="fullViewPdfRef"
      :pdfUrl="pdfUrl"
      dialogTitle="预览"
    ></fullViewPdf>
  </el-dialog>
</template>
<script>
import consumerSalesService from "@/api/consumerSalesService";
import fullViewPdf from "@/views/eleSignature/components/fullViewPdf.vue";
import selectorDialog from "./selectorDialog.vue";
import { feeBearingOptions } from "../composables/dictionary";
import Vue from "vue";
import { ImagePreview } from "vant";

Vue.use(ImagePreview);
export default {
  components: {
    fullViewPdf,
    selectorDialog
  },
  props: {
    productionModelDialogVisible: {
      type: Boolean,
      default: false
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    single: {
      type: Boolean,
      default: false
    },
    otherCategory: {
      type: String,
      default: ""
    },
    product: {
      type: Array,
      default() {
        return [];
      }
    },
    showInstallProduct: {
      type: Boolean,
      default: false
    },
    customerPhone: {
      type: String,
      default: ""
    }
  },
  watch: {
    productionModelDialogVisible(nval, oval) {
      if (nval && this.otherCategory) {
        if (!this.showInstallProduct) {
          this.activeName = "second";
        }
        this.selectors = this.product.filter(item => item.type !== "install");
        this.installSelectors = this.product.filter(
          item => item.type === "install"
        );
        this.dialogVisible = true;
        setTimeout(() => {
          this.getProductData();
          this.getProdTypeTree();
        });
      }
    }
  },
  data() {
    return {
      activeName: "first",
      dialogVisible: false,
      data: [],
      installData: [],
      installPagination: {
        page: 1,
        pageSize: 50,
        total: 0,
        showTotal: true
      },
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
        showTotal: true
      },
      classify1: "OEM（标准品）",
      brandThirdId: "",
      prodTypeTree: [],
      tableColumns: [
        { prop: "productName", label: "产品名称" },
        { prop: "productModel", label: "产品型号" }
      ],
      installTableColumns: [
        { prop: "productName", label: "产品名称" },
        { prop: "productModel", label: "产品型号" },
        { prop: "prodK3Code", label: "产品编码" },
        { prop: "costResponsibilitySysName", label: "费用责任方(系统判定)" },
        { prop: "costResponsibilityUserName", label: "费用责任方(人为判定)" }
      ],
      selectLabel: "productName",
      quickSearchProps: "keyword",
      selectors: [],
      installSelectors: [],
      pdfUrl: ''
    };
  },
  methods: {
    getFeeBearingOptions(key) {
      if (!key) return '';
      return feeBearingOptions.find(item => item.key === key).value;
    },
    getProductData() {
      this.pagination.page = 1;
      setTimeout(() => {
        if (this.showInstallProduct) {
          this.$refs.selectorInstall.onShow(this.installSelectors);
        }
        this.$refs.selector.onShow(this.selectors);
      }, 100);
    },
    reset() {
      this.brandThirdId = "";
    },
    openTipsImg() {
      ImagePreview([`${window.context.oss}ASSP/Public/shoufutips.jpg`]);
    },
    handleClose(done) {
      this.$emit("onCancel", {});
      if (this.$refs.selector) this.$refs.selector.onHide();
      if (this.$refs.selectorInstall) this.$refs.selectorInstall.onHide();
      done && done();
    },
    changeClassify1() {
      this.pagination.page = 1;
      this.load({ pageBean: { page: 1, pageSize: 50 } });
    },
    handleChangelabel(data) {
      let nodesObj = this.$refs.labelsCascader.getCheckedNodes(true)[0];
      this.brandThirdId = nodesObj.value;
    },
    loadInstall(param, cb) {
      let pagination = param.pageBean || this.pagination; 
      if (!this.customerPhone) {
        this.activeName = "second";
        cb && cb();
        return;
      }
      let marketParams = {
        customerPhone: this.customerPhone,
        pageSize: pagination.pageSize,
        pageNo: pagination.page
      };
      consumerSalesService
        .getInstallProductList(marketParams)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            this.installData = this.formatData(res.data.data, true);
            if (!this.installData.length) {
              this.activeName = "second";
            }
          }
        })
        .finally(() => {
          cb && cb();
        });
    },
    load(param, cb) {
      if (!param) return;
      let pagination = param.pageBean || this.pagination;
      let marketParams = {
        otherCategory: this.otherCategory,
        pageSize: pagination.pageSize,
        pageNo: pagination.page
      };
      if (this.otherCategory === "WYBZP") {
        marketParams.classify1 = this.classify1;
      }
      if (this.otherCategory === "CDBH" && this.brandThirdId) {
        marketParams.brandThirdId = this.brandThirdId;
      }
      if (param.querys && param.querys.length) {
        marketParams.keyword = param.querys[0].value;
      }
      consumerSalesService
        .productModelPage(marketParams)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            this.data = this.formatData(res.data.data.records);
            this.pagination.total = res.data.data.total;
          }
        })
        .finally(() => {
          cb && cb();
        });
    },
    getProdTypeTree() {
      if (this.prodTypeTree.length || this.otherCategory !== "CDBH") return;
      consumerSalesService
        .prodTypeTree({ productBrandType: "GROUP" })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            let data = res.data.data;
            data = this.changePropertyName(data, "brandFirstName", "name");
            data = this.changePropertyName(data, "brandSecondName", "name");
            data = this.changePropertyName(data, "brandThirdName", "name");
            this.prodTypeTree = data;
          }
        });
    },
    changePropertyName(obj, oldName, newName) {
      if (typeof obj !== "object" || obj === null) {
        return obj;
      }
      for (let key in obj) {
        if (key === oldName) {
          obj[newName] = obj[oldName];
          delete obj[oldName];
        } else if (typeof obj[key] === "object") {
          this.changePropertyName(obj[key], oldName, newName);
        }
      }
      return obj;
    },
    formatData(data, isInstall = false) {
      if (data && data.length) {
        data.forEach(item => {
          item.productName = item.productName || item.productModel;
          item.id = item.productName || item.productModel;
          item.productQty = 1;
          if (isInstall) {
            item.costResponsibilitySysName = this.getFeeBearingOptions(item.costResponsibilitySys);
            item.costResponsibilityUserName = this.getFeeBearingOptions(item.costResponsibilityUser);
          }
        });
      }
      return data;
    },
    handleDialogSure() {
      this.dialogVisible = false;
      if (this.$refs.selector) this.$refs.selector.onHide(true);
      if (this.$refs.selectorInstall) this.$refs.selectorInstall.onHide(true);
      if (this.selectors.length) {
        this.selectors = this.selectors.map(item => {
          return {
            ...item,
            type: "product"
          };
        });
      }
      if (this.installSelectors.length) {
        this.installSelectors = this.installSelectors.map(item => {
          return {
            ...item,
            type: "install"
          };
        });
      }
      let finallySelectors = [];
      if (this.single) {
        if (this.activeName === "first") {
          finallySelectors = this.installSelectors;
        } else {
          finallySelectors = this.selectors;
        }
      } else {
        finallySelectors = this.selectors.concat(this.installSelectors);
      }
      this.$emit("onConfirm", finallySelectors);
    },
    handleDialogCancel() {
      this.dialogVisible = false;
      if (this.$refs.selector) this.$refs.selector.onHide();
      if (this.$refs.selectorInstall) this.$refs.selectorInstall.onHide();
      this.$emit("onCancel", {});
    }
  }
};
</script>
<style lang="scss" scoped>
.no-move-btn ::v-deep .right-aside .button-group button:nth-child(1),
.no-move-btn ::v-deep .right-aside .button-group button:nth-child(2) {
  display: none;
}
::v-deep .select-aside {
  width: 360px !important;
}
.classifySelect {
  width: 120px;
  position: absolute;
  top: 6px;
  left: 10px;
  z-index: 1000;
}
.other-search-attr ::v-deep .ht-header__search {
  padding-left: 130px;
}
.productSelectorTips {
  padding: 5px 10px;
  color: #606266;
  font-size: 13px;
  line-height: 1.4;
  .orangeText {
    color: var(--primary-color);
    text-decoration: underline;
    cursor: pointer;
  }
}
::v-deep {
  .el-aside  {
    display: none;
  }
  .el-dialog__body {
    padding: 0;
  }
  .ht-header__search {
    padding: 5px;
    button {
      margin: 0 !important;
    }
    button:last-child {
      display: none;
    }
    .el-input {
      width: calc(100% - 80px);
    }
  }
  .el-pagination__sizes, .el-pagination__jump {
    display: none !important;
  }
  .el-container {
    height: calc(100vh - 240px) !important;
  }
  .el-tabs__header {
    margin-bottom: 0 !important;
  }
}
</style>
