<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10">
        <el-col :span="3">
          <el-select
            v-model="marketParams.serviceCode"
            style="width:100%;"
            placeholder="服务商"
          >
            <el-option label="匠多多" value="JDD"></el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select
            v-model="marketParams.serviceType"
            style="width:100%;"
            placeholder="服务类型"
          >
            <el-option label="安装服务" :value="1"></el-option>
            <el-option label="拆旧服务" :value="2"></el-option>
            <el-option label="维修服务" :value="3"></el-option>
            <el-option label="安装+拆旧" :value="4"></el-option>
            <el-option label="检测服务" :value="5"></el-option>
            <el-option label="检修服务" :value="6"></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input
            clearable
            v-model="marketParams.skuCode"
            placeholder="请输入产品名称精确查询"
          ></el-input>
        </el-col>
        <el-col :span="12">
          <el-button type="primary" @click="search()">查询</el-button>
          <el-button
            v-if="hasPermission('supplierServiceGoodsSync', 'ASSP_CS')"
            type="primary"
            @click="handleGoodsDialog"
            >+ 产品同步至外部服务商</el-button
          >
          <span style="padding-left: 10px;color:red">服务类型必填</span>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <div class="searchTips">
            此页面数据来源于外部服务商
          </div>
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
    </div>
    <goodsDialog ref="goodsDialog"></goodsDialog>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  onMounted,
  computed
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import { useLinkToIframe } from "../../../hooks/useLinkToIframe.js";
import goodsDialog from "./goodsDialog";
import { Message } from "element-ui";
import Permission from "@/mixins/permission";

export default defineComponent({
  name: "goodsSearch",
  mixins: [Permission],
  components: {
    goodsDialog
  },
  setup(props) {
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      skuCode: "",
      serviceType: 1,
      serviceCode: "JDD"
    });
    const total = ref(0);
    const tableData = ref([]);
    const goodsTableHeader = [
      {
        name: "产品名称",
        key: "skuCode"
      },
      { name: "商品价格(原价)", key: "shopPrice" },
      {
        name: "商品价格(折扣价)",
        key: "shopDiscountPrice"
      },
      {
        name: "服务类型",
        width: 160,
        key: "serviceType",
        template: (h, props) => {
          return h("span", {}, translateServiceType(props.row.serviceType));
        }
      },
      {
        name: "审核状态",
        key: "confirmStatus",
        template: (h, props) => {
          return h("span", {}, translateConfirmStatus(props.row.confirmStatus));
        }
      }
    ];
    const tableHeader = computed(() => {
      return goodsTableHeader;
    });
    const loading = ref(false);
    const goodsDialog = ref(null);
    const search = () => {
      if (!marketParams.value.skuCode) {
        Message("请输入产品名称精确查询");
        return;
      }
      loading.value = true;
      let ajaxParams = JSON.parse(JSON.stringify(marketParams.value));
      consumerSalesService
        .supplierServiceGoodsList(ajaxParams)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = [res.data.data];
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const translateServiceType = value => {
      let text = "";
      switch (value) {
        case 1:
          text = "安装服务";
          break;
        case 2:
          text = "拆旧服务";
          break;
        case 3:
          text = "维修服务";
          break;
        case 4:
          text = "安装+拆旧";
          break;
        default:
          break;
      }
      return text;
    };
    const translateConfirmStatus = value => {
      let text = "";
      switch (value) {
        case 0:
          text = "未审核";
          break;
        case 1:
          text = "审核通过";
          break;
        case 2:
          text = "审核拒绝";
          break;
        default:
          break;
      }
      return text;
    };
    const handleGoodsDialog = () => {
      goodsDialog.value.openDialog();
    };
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      handleGoodsDialog,
      goodsDialog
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
.searchTips {
  color: red;
}
</style>
