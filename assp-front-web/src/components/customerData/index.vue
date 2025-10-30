<template>
  <el-container>
    <el-header ref="searchPanel" height="60px;">
      <el-form
        class="search-panel"
        :inline="true"
        label-position="right"
        size="small"
      >
        <el-form-item>
          <ht-select
            v-model="searchForm.category"
            :options="categoryList"
            @change="search()"
            placeholder="请选择品类"
            filterable
            clearable
          />
        </el-form-item>
        <el-form-item>
          <el-select
            style="width:200px"
            :clearable="isInvestmentAdmin"
            v-model="searchForm.belongMarketClassify"
            placeholder="请选择所属事业部"
            @change="search()"
          >
            <el-option
              v-for="item of belongClassifyList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-date-picker
            v-model="searchForm.month"
            type="monthrange"
            range-separator="至"
            start-placeholder="统计开始月份"
            end-placeholder="统计结束月份"
            value-format="yyyyMM"
            :picker-options="pickerOptions"
            @change="search()"
            clearable
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-input
            placeholder="请输入客户姓名"
            v-model="searchForm.customerName"
            style="width: 250px"
            clearable
          >
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            placeholder="请输入商场名称"
            v-model="searchForm.orgName"
            style="width: 250px"
            clearable
          >
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            placeholder="请输入组织编码"
            v-model="searchForm.orgNo"
            style="width: 250px"
            clearable
          >
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-input
            placeholder="请输入主合同号"
            v-model="searchForm.mainContractNo"
            style="width: 250px"
            clearable
          >
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button
            icon="el-icon-search"
            size="small"
            type="primary"
            @click="search()"
            >搜索
          </el-button>
          <el-button
            icon="el-icon-refresh-right"
            size="small"
            @click="resetParams"
            >重置
          </el-button>
        </el-form-item>
      </el-form>
      <div style="margin-top: 9px;">
        <el-button
          icon="el-icon-upload2"
          size="small"
          type="primary"
          @click="importExcel"
          >导入
        </el-button>
        <el-button
          icon="el-icon-document"
          size="small"
          type="primary"
          @click="importFiles"
          >导入文件列表
        </el-button>
        <el-button
          icon="el-icon-download"
          size="small"
          type="primary"
          @click="exportExcel"
          >导出
        </el-button>
      </div>
    </el-header>
    <el-main>
      <el-table
        :data="dataList"
        stripe
        v-el-height-adaptive-table="{ bottomOffset: 100 }"
        height="400"
        border
        style="width: 100%"
        v-loading.fullscreen.lock="loading"
      >
        <el-table-column
          type="index"
          sortable
          width="50"
          label="序号"
          align="center"
        ></el-table-column>
        <af-table-column
          v-for="(item, index) in tableData"
          :key="index"
          :prop="item.prop"
          :label="item.label"
          :width="item.width"
          align="center"
        ></af-table-column>
        <af-table-column
          label="操作"
          fixed="right"
          width="200px"
          align="center"
        >
          <template v-slot="{ row }">
            <el-button type="text" @click="handleData(row, 'message')"
              >产品信息</el-button
            >
            <el-button type="text" @click="handleData(row, 'data')"
              >调查数据</el-button
            >
            <el-button type="text" @click="handleDelete(row)">删除</el-button>
          </template>
        </af-table-column>
      </el-table>
    </el-main>
    <el-footer height="45px">
      <el-row type="flex" justify="end">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[10, 20, 30, 40]"
          :page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        >
        </el-pagination>
      </el-row>
    </el-footer>
    <ImportFile ref="importFile" @refresh="search()" />
    <ProductData ref="productData" />
    <ImportManage ref="importManage" />
  </el-container>
</template>
<script>
import customerData from "@/api/customerData";
import { downloadFile } from "@/helper/tool";
import moment from "moment";
import ImportFile from "./component/importFile.vue";
import ProductData from "./component/productData.vue";
import ImportManage from "./component/importManege.vue";
import categoryList from "./composables/categoryList";
import indexMixins from "./composables/indexMixins";

export default {
  mixins: [indexMixins],
  name: "customerData",
  components: {
    ImportFile,
    ProductData,
    ImportManage
  },
  data() {
    return {
      loading: false,
      dataList: [],
      tableData: [
        { prop: "category", label: "品类" },
        { prop: "belongMarketClassify", label: "所属事业线" },
        { prop: "belongMarketClassifyName", label: "所属事业线名称" },
        { prop: "salesType", label: "零售/整装" },
        { prop: "channelCode", label: "招商渠道" },
        { prop: "channelName", label: "招商渠道名称" },
        { prop: "statYearMonth", label: "统计年月" },
        { prop: "followUpChannel", label: "回访渠道" },
        { prop: "followUpPoint", label: "回访节点" },
        { prop: "mscsOrderNo", label: "MSCS订单号" },
        { prop: "bathroomMscsOrderNo", label: "浴室柜MSCS订单号" },
        { prop: "showerMscsOrderNo", label: "淋浴房MSCS订单号" },
        { prop: "mainContractNo", label: "主合同号" },
        { prop: "bathroomMainContractNo", label: "浴室柜主合同号" },
        { prop: "showerMainContractNo", label: "淋浴房主合同号" },
        { prop: "brand", label: "品牌" },
        { prop: "province", label: "省" },
        { prop: "marketLevelCategory", label: "市场级别大类" },
        { prop: "marketLevel", label: "市场级别" },
        { prop: "belongClassifySalesName", label: "所属经销部" },
        { prop: "belongClassify", label: "线别" },
        { prop: "orgName", label: "商场名称" },
        { prop: "regionName", label: "区域名称" },
        { prop: "orgNo", label: "经销商编号" },
        { prop: "shopName", label: "门店" },
        { prop: "shopNo", label: "门店编码" },
        { prop: "mtdsOrderNo", label: "MTDS订单号" },
        { prop: "bathroomMtdsOrderNo", label: "浴室柜MTDS订单号" },
        { prop: "showerMtdsOrderNo", label: "淋浴房MTDS订单号" },
        { prop: "orderContractNo", label: "订单自编号" },
        { prop: "bathroomOrderContractNo", label: "浴室柜订单自编号" },
        { prop: "showerOrderContractNo", label: "淋浴房订单自编号" },
        {
          prop: "oemSmartToiletOrderContractNo",
          label: "OEM智能坐便器订单自编号"
        },
        {
          prop: "oemRegularToiletOrderContractNo",
          label: "OEM普通坐便器订单自编号"
        },
        { prop: "oemBasinOrderContractNo", label: "OEM台盆订单自编号" },
        { prop: "oemShowerHeadOrderContractNo", label: "OEM花洒订单自编号" },
        { prop: "customerName", label: "客户姓名" },
        { prop: "customerPhone", label: "客户电话" },
        { prop: "customerAddress", label: "客户地址" },
        { prop: "productChannel", label: "产品渠道" },
        { prop: "bathroomProductChannel", label: "浴室柜产品渠道" },
        { prop: "showerProductChannel", label: "淋浴房产品渠道" },
        { prop: "oemProductChannel", label: "OEM产品渠道" },
        { prop: "regionManager", label: "区域经理" },
        { prop: "areaLine", label: "片区线别" },
        { prop: "area", label: "区域" },
        { prop: "addressRegion", label: "客户地址行政区划名称" },
        { prop: "unifiedCode", label: "统一编码" },
        { prop: "designerName", label: "设计师" },
        { prop: "guideName", label: "导购" },
        { prop: "installerName", label: "安装" },
        { prop: "personInfoConsent", label: "个人信息授权意愿" }
      ],
      searchForm: {
        category: "",
        belongMarketClassify: "",
        month: "",
        statYearMouthStart: "",
        statYearMouthEnd: "",
        customerName: "",
        orgName: "",
        orgNo: "",
        mainContractNo: ""
      },
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      pickerOptions: {
        disabledDate: time => {
          const current = new Date();
          const currentYear = current.getFullYear();
          const currentMonth = current.getMonth() + 1; // 月份从1开始
          const date = new Date(time);
          const year = date.getFullYear();
          const month = date.getMonth() + 1;
          // 禁用所有超过当前时间的月份
          return (
            year > currentYear || (year === currentYear && month > currentMonth)
          );
        }
      },
      adminList: ["asspAdmin", "KQDCMXYW"],
      belongClassifyList: [],
      isInvestmentAdmin: false,
      categoryList: categoryList
    };
  },
  methods: {
    search(resetPage) {
      const query = this.getQuery(1);
      if (!query) return;
      if (!resetPage) this.pagination.page = 1;
      this.loading = true;
      customerData
        .pageFindByCriteria(query)
        .then(res => {
          if (res.status == 200 && res.data.status) {
            this.dataList = this.formatSearchData(res.data.data.records);
            this.pagination.total = res.data.data.total;
            this.pagination.page = res.data.data.current;
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    importFiles() {
      this.$refs.importManage.open();
    },
    importExcel() {
      this.$refs.importFile.openDialog();
    },
    exportExcel() {
      const query = this.getQuery();
      if (!query) return;
      if (!this.searchForm.category) {
        this.$message.error("品类不能为空");
        return;
      }
      const loading = this.$loading({
        lock: true,
        text: "正在导出客情调查数据",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      customerData
        .exportData(query)
        .then(res => {
          downloadFile(
            res.data,
            `客情调查数据${moment(new Date().getTime()).format(
              "YYYY-MM-DD HH:mm:ss"
            )}.xlsx`
          );
        })
        .finally(() => {
          loading.close();
        });
    },
    handleDelete(row) {
      this.$confirm("是否删除数据，删除后无法恢复！", "删除", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        customClass: "confirm-dialog",
        distinguishCancelAndClose: true
      }).then(() => {
        this.loading = true;
        customerData
          .deleteById(row.id)
          .then(res => {
            if (res.status == 200 && res.data.status) {
              this.$message.success("删除成功");
              this.search(1);
            }
          })
          .finally(() => {
            this.loading = false;
          });
      });
    }
  }
};
</script>
<style lang="scss" scoped>
.search-panel ::v-deep .el-form-item--small.el-form-item {
  margin-bottom: 0;
}
</style>
