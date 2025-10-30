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
            <el-option label="维修服务" :value="3"></el-option>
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
        <el-col :lg="8" :xl="6">
          <span class="timeLabel">时间范围：</span>
          <el-date-picker
            class="datePick"
            v-model="marketParams.goodsTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            :clearable="false"
          >
          </el-date-picker>
        </el-col>
        <el-col :span="5">
          <el-button type="primary" @click="search()">查询</el-button>
          <span style="padding-left: 10px;color:red"
            >服务类型、时间范围必填</span
          >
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
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="marketParams.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size.sync="marketParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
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
import { useRoute, useRouter } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import { useLinkToIframe } from "../../../hooks/useLinkToIframe.js";
import goodsDialog from "./goodsDialog";
import { useClipboard } from "@vueuse/core";
import { Message } from "element-ui";

export default defineComponent({
  name: "goodsSearch",
  components: {
    goodsDialog
  },
  setup(props) {
    const route = useRoute();
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1,
      beginTime: null,
      endTime: null,
      skuCode: "",
      serviceType: 3,
      goodsTimes: [],
      serviceCode: "JDD"
    });
    const total = ref(0);
    const tableData = ref([]);
    const { copy } = useClipboard();
    const faultTableHeader = [
      {
        name: "产品名称",
        key: "skuCode"
      },
      {
        name: "故障编码",
        key: "gzCode",
        template: (h, props) => {
          return h("div", [
            h("span", { style: { paddingRight: "10px" } }, props.row.gzCode),
            h(
              "el-link",
              {
                props: {
                  type: "primary"
                },
                on: {
                  click: () => {
                    copy(props.row.gzCode);
                    Message.success("复制故障编码成功");
                  }
                }
              },
              "复制"
            )
          ]);
        }
      },
      {
        name: "故障大类 id",
        key: "faultId"
      },
      { name: "故障大类名称", key: "faultName" },
      {
        name: "故障小类 id",
        key: "smallFaultId"
      },
      {
        name: "故障小类名称",
        key: "smallFaultName"
      },
      { name: "服务措施 id", key: "measureId" },
      {
        name: "服务措施名称",
        key: "measureName"
      },
      {
        name: "操作类型",
        width: 160,
        key: "operateType",
        template: (h, props) => {
          return translateOperateType(props.row.operateType);
        }
      },
      {
        name: "操作时间",
        key: "operateTime"
      }
    ];
    const tableHeader = computed(() => {
      return faultTableHeader;
    });
    const loading = ref(false);
    const goodsDialog = ref(null);
    const search = () => {
      loading.value = true;
      let ajaxParams = JSON.parse(JSON.stringify(marketParams.value));
      if (ajaxParams.goodsTimes && ajaxParams.goodsTimes[1]) {
        ajaxParams.beginTime = ajaxParams.goodsTimes[0];
        ajaxParams.endTime = ajaxParams.goodsTimes[1] + 24 * 60 * 60 * 1000 - 1;
      }
      delete ajaxParams.goodsTimes;
      consumerSalesService
        .supplierServiceFaultList(ajaxParams)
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
    const handleGoodsDialog = () => {
      goodsDialog.value.openDialog();
    };
    const setDefaultGoodsTimes = () => {
      const now = new Date();
      const year = now.getFullYear();
      const firstDay = new Date(year, 0, 1).getTime();
      const lastDay = new Date(year, 11, 29).getTime();
      marketParams.value.goodsTimes = [firstDay, lastDay];
    };
    const translateOperateType = val => {
      let text = "";
      switch (val) {
        case "1":
          text = "新增";
          break;
        case "2":
          text = "修改";
          break;
        case "3":
          text = "删除";
          break;
      }
      return text;
    };
    onMounted(() => {
      setDefaultGoodsTimes();
      if (route.name === "faultSearch") {
        const serviceTypeObj = {
          MAINTENANCE_SERVICE: 3,
          CHECK_SERVICE: 5,
          OVERHAUL_SERVICE: 6
        };
        marketParams.value.serviceType =
          serviceTypeObj[route.query.serviceType];
        marketParams.value.skuCode = route.query.productModel;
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
