<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="16">
        <el-col :span="3">
          <el-select
            v-model="marketParams.belongMarketClassify"
            style="width:100%;"
            placeholder="所属事业线"
          >
            <el-option
              :label="item.label"
              :value="item.value"
              v-for="(item, index) in ROOT_market_classify"
              :key="index"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.installOrderNo"
            placeholder="单号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.customerName"
            placeholder="客户姓名关键字模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.customerMobile"
            placeholder="客户联系电话精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.orgName"
            placeholder="商场名称关键字模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.productModel"
            placeholder="产品型号关键字模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.productName"
            placeholder="产品名称关键字模糊查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.installOrderId"
            placeholder="安装单ID精确查询"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="search()">搜索</el-button>
          <el-button type="primary" @click="exportData">导出</el-button>
        </el-col>
      </el-row>
    </div>
    <div class="list-container">
      <op-table :data="tableData" :loading="loading">
        <op-column
          v-for="(column, index) in tableHeader"
          :key="index"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :fixed="column.fixed"
        ></op-column>
      </op-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="marketParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="marketParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
      <fileViewDialog
        :fileUrlLists="fileUrlLists"
        :fileViewDialogVisible.sync="fileViewDialogVisible"
      ></fileViewDialog>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { useRoute } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import { useLinkToIframe } from "../../hooks/useLinkToIframe.js";
import fileViewDialog from "@/views/consumerSalesService/components/fileViewDialog";

export default defineComponent({
  name: "installProductDetails",
  components: { fileViewDialog },
  props: {
    id: {
      type: String,
      default: ""
    }
  },
  setup(props) {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      installOrderNo: "",
      belongMarketClassify: "",
      installOrderId: ""
    });
    const serverType = ref("");
    const total = ref(0);
    const route = useRoute();
    const tableData = ref([]);
    const tableHeader = [
      {
        name: "序号",
        type: "index"
      },
      {
        name: "安装单ID",
        width: 200,
        key: "installOrderId"
      },
      {
        name: "安装单号",
        width: 200,
        key: "installOrderNo"
      },
      { name: "客户姓名", width: 160, key: "customerName" },
      { name: "客户联系电话", width: 160, key: "customerMobile" },
      { name: "商场名称", width: 160, key: "orgName" },
      {
        name: "安装单状态",
        width: 160,
        key: "installOrderStatus",
        template: (h, props) => {
          return translateStatus(props.row.installOrderStatus);
        }
      },
      { name: "安装人", width: 160, key: "installer" },
      { name: "安装完成时间", width: 160, key: "installDt", type: "date" },
      {
        name: "其他品类",
        width: 160,
        key: "otherCategory",
        template: (h, props) => {
          return translateCategory(props.row.otherCategory);
        }
      },
      { name: "型号", width: 160, key: "productModel" },
      { name: "产品名称", width: 260, key: "productName" },
      { name: "条形码", width: 260, key: "serialNumber" },
      { name: "所属事业部", width: 120, key: "belongMarketClassifyName" }
    ];
    let loading = ref(false);
    let fileViewDialogVisible = ref(false);
    let fileUrlLists = ref([]);
    getTreeDictData;
    const { ROOT_market_classify, getTreeDictData, getDictData } = useDictData([
      "ROOT_market_classify"
    ]);
    const search = () => {
      loading.value = true;
      consumerSalesService
        .installOrderStandardDetail(marketParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const translateStatus = value => {
      let text = "";
      switch (value) {
        case "NOT_REPLY":
          text = "未回复";
          break;
        case "REPLIED":
          text = "已回复";
          break;
        case "BE_EVALUATED":
          text = "待评价";
          break;
        case "FINISHED":
          text = "已完结";
          break;
        case "TERMINATION":
          text = "终止";
          break;
        default:
          break;
      }
      return text;
    };

    const translateCategory = value => {
      let text = "";
      switch (value) {
        case "CDBH":
          text = "百货电器";
          break;
        case "ZNMT":
          text = "智能马桶";
          break;
        default:
          break;
      }
      return text;
    };
    const exportData = () => {
      var date = new Date();
      var year = String(date.getFullYear());
      var month = String(date.getMonth() + 1);
      var strDate = String(date.getDate());
      if (month < 10) {
        month = "0" + month;
      }
      if (strDate < 10) {
        strDate = "0" + strDate;
      }
      let time = year + month + strDate;
      loading.value = true;
      consumerSalesService
        .installOrderStandardExport(marketParams.value)
        .then(res => {
          if (res.status === 200) {
            const eleLink = document.createElement("a");
            eleLink.download = "安装产品明细导出" + time + ".xlsx";
            eleLink.style.display = "none";
            eleLink.href = URL.createObjectURL(res.data);
            document.body.appendChild(eleLink);
            eleLink.click();
            document.body.removeChild(eleLink);
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    // 判断是集团端/还是经销商端
    const judgementServerType = () => {
      user.attributes.departmentType === "oppein"
        ? (serverType.value = "group")
        : (serverType.value = "agent");
    };
    const getInstallOrderAttachment = (row, type) => {
      loading.value = true;
      consumerSalesService
        .installOrderAttachment({ id: row.id, data: { type: type } })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            fileUrlLists.value = res.data.data;
          }
        })
        .finally(() => {
          setTimeout(() => {
            loading.value = false;
            fileViewDialogVisible.value = true;
          }, 500);
        });
    };
    judgementServerType();
    getDictData();
    getTreeDictData("ROOT_market_classify");
    onMounted(() => {
      if (route.query.installOrderId !== undefined) {
        marketParams.value.installOrderId = route.query.installOrderId;
      }
      search();
    });
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      translateStatus,
      exportData,
      ROOT_market_classify,
      serverType,
      judgementServerType,
      fileUrlLists,
      fileViewDialogVisible,
      translateCategory
    };
  }
});
</script>
<style lang="scss" scoped>
.datePick {
  width: calc(100% - 68px);
}
.market-list {
  padding: 15px;
  .search-container {
    .el-row .el-col {
      margin-bottom: 15px;
    }
  }
  .pagination {
    text-align: right;
  }
}
.title {
  font-size: 14px;
}
.createTimelabel {
  display: inline-block;
  width: 68px;
}
</style>
