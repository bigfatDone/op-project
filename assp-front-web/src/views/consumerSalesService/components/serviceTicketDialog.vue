<template>
  <el-dialog
    title="选择工厂合同自编号"
    :visible.sync="dialogVisible"
    width="52%"
    @close="cloeseDialog"
  >
    <div class="market-list">
      <div class="search-container">
        <el-row :gutter="10">
          <el-col :span="15">
            <el-input
              clearable
              v-model="marketParams.customerTel"
              placeholder="请输客户电话精确查询"
            ></el-input>
          </el-col>
          <el-col :span="3">
            <el-select
              v-model="marketParams.brand"
              clearable
              style="width:100%;"
              placeholder="品牌"
            >
              <el-option
                :label="item.label"
                :value="item.value"
                v-for="item in ROOT_brand"
                :key="item.id"
              ></el-option>
            </el-select>
          </el-col>
          <el-col :span="3">
            <el-select
              v-model="marketParams.category"
              clearable
              style="width:100%;"
              placeholder="品类"
            >
              <el-option
                :label="item.label"
                :value="item.value"
                v-for="item in ROOT_category"
                :key="item.id"
              ></el-option>
            </el-select>
          </el-col>

          <el-col :span="2">
            <el-button type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-row>
      </div>
      <div class="list-container">
        <op-table :data="tableData" :loading="loading" :maxHeight="tableHeight">
          <el-table-column label="" width="35">
            <template slot-scope="scope">
              <el-radio class="radio" v-model="selected" :label="scope.row"
                >&nbsp;</el-radio
              >
            </template>
          </el-table-column>
          <el-table-column
            type="index"
            width="50"
            align="center"
          ></el-table-column>
          <op-column
            v-for="column in tableHeader"
            :key="column.key"
            :type="column.type"
            :width="column.width"
            :template="column.template"
            :min-width="column.minWidth"
            :label="column.name"
            :prop="column.key"
          ></op-column>
        </op-table>
        <el-link></el-link>
        <el-pagination
          @size-change="search()"
          @current-change="search()"
          :current-page.sync="marketParams.pageNo"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :page-size.sync="marketParams.pageSize"
          :total="total"
          class="pagination"
          layout="prev, slot, next"
          prev-text="上一页"
          next-text="下一页"
        ></el-pagination>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="cloeseDialog">取 消</el-button>
      <el-button type="primary" @click="available">确 定</el-button>
    </span>
  </el-dialog>
</template>
<script>
import {
  defineComponent,
  ref,
  watch,
  onMounted,
  computed,
  getCurrentInstance
} from "@vue/composition-api";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";
import { useRoute } from "@/hooks/useVueApi";

export default defineComponent({
  name: "consumerSalesServiceList",
  components: {},
  props: {
    serviceTicketDialogVisible: {
      type: Boolean,
      default: false
    },
    hideSearch: {
      type: Boolean,
      default: false
    },
    orgId: {
      type: String,
      default: ""
    },
    customerMobile: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.serviceTicketDialogVisible,
      (newVal, oldVal) => {
        dialogVisible.value = newVal;
      },
      {
        deep: true
      }
    );
    const { proxy } = getCurrentInstance();
    const { ROOT_category, ROOT_brand, getDictData } = useDictData([
      "ROOT_category",
      "ROOT_brand"
    ]);
    getDictData();
    const selected = ref("");
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const marketParams = ref({
      searchKeyword: "",
      brand: "",
      category: "",
      pageSize: 20,
      pageNo: 1,
      orgId:
        user.attributes.orgId === "1" ? props.orgId : user.attributes.orgId,
      customerTel: ""
    });
    const statusOption = [];
    const total = ref(0);
    const tableData = ref([]);
    const tableHeader = [
      { name: "工厂合同自编号", minWidth: 200, key: "productionOrderContractNo" },
      { name: "客户姓名", width: 100, key: "customerName" },
      { name: "联系电话", width: 150, key: "customerTel" },
      { name: "行政区划", minWidth: 200, key: "customerRegionName" },
      { name: "具体地址", width: 100, key: "receiveAddress" },
      { name: "空间产品", width: 150, key: "spaceProduct" },
      { name: "品牌", width: 100, key: "brandName" },
      { name: "品类", width: 100, key: "categoryName" },
      { name: "下单门店编码", width: 200, key: "shopNo" },
      { name: "下单门店名称", width: 200, key: "shopName" }
    ];
    const loading = ref(false);
    const dialogVisible = ref(false);
    const route = useRoute();
    const serverType = route.query.serverType;
    const startPageType = parseInt(route.query.pageType);
    const tableHeight = computed(() => {
      const windowHeight = window.innerHeight;
      return 0.6 * windowHeight - 110;
    });
    const search = () => {
      if (!marketParams.value.customerTel) {
        Message.warning("请输入客户电话");
        return;
      }
      loading.value = true;
      marketParams.value.orgId =
        user.attributes.orgId === "1" ? props.orgId : user.attributes.orgId;
      marketParams.value.searchKeyword =
        props.customerMobile || marketParams.value.searchKeyword;
      consumerSalesService
        .getProductionOrderList(marketParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            for (let i = 0; i < res.data.data.records.length; i++) {
              if (res.data.data.records[i].categoryName === "橱柜") {
                let newObj = {
                  ...res.data.data.records[i],
                  categoryName: "百货电器"
                };
                res.data.data.records.splice(i + 1, 0, newObj);
              }
            }
            for (let i = 0; i < res.data.data.records.length; i++) {
              if (res.data.data.records[i].categoryName === "卫浴") {
                let newObj = {
                  ...res.data.data.records[i],
                  categoryName: "智能马桶"
                };
                let newObj2 = {
                  ...res.data.data.records[i],
                  categoryName: "卫浴标准品"
                };
                res.data.data.records.splice(i + 1, 0, newObj, newObj2);
              }
            }
            if (marketParams.value.customerTel) {
              for (let i = 0; i < res.data.data.records.length; i++) {
                res.data.data.records[i].customerTel = marketParams.value.customerTel;
              }
            }
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const cloeseDialog = () => {
      emit("update:serviceTicketDialogVisible", false);
    };
    const getCustomerTel = async () => {
      return new Promise((resolve, reject) => {
        if (!selected.value.serviceOrderNo) {
          Message.warning("当前工厂订单未生成服务单，请联系关系员");
          reject(false);
          return;
        }
        if (selected.value.customerTel && !selected.value.customerTel.includes("*")) {
          resolve(selected.value.customerTel);
          return;
        }
        consumerSalesService
          .getServiceOrderPhone({ serviceNo: selected.value.serviceOrderNo })
          .then(res => {
            if (res.data.status) {
              selected.value.customerTel = res.data.data;
              resolve(res.data.data);
            } else {
              reject(false);
              Message.warning(res.data.message);
            }
          });
      });
    };
    const available = async () => {
      const customerTel = await getCustomerTel();
      const ajaxParams = {
        id: selected.value.serviceOrderId,
        otherCategory: "",
        customerTel: customerTel
      };
      const categoryNameObj = {
        智能马桶: "ZNMT",
        卫浴标准品: "WYBZP",
        百货电器: "CDBH",
        智能家居与照明: "ZNJJYZM"
      };
      if (
        ["智能马桶", "卫浴标准品", "百货电器", "智能家居与照明"].includes(
          selected.value.categoryName
        )
      ) {
        ajaxParams.otherCategory = categoryNameObj[selected.value.categoryName];
      }
      consumerSalesService
        .available(ajaxParams)
        .then(res => {
          if (
            res.status === 200 &&
            res.data.status &&
            res.data.data.available
          ) {
            sendData();
          } else if (
            serverType === "group" &&
            startPageType === 6 &&
            res.data.data.code === "220002"
          ) {
            proxy.$alert(
              "您选择的服务单，该商场已淘汰。①若是定制品，本页面暂不承接此业务，请您联系客服部处理。②若是标准品，请您在表单选择“标准品售后“并按无服务单发起。"
            );
          } else {
            Message.warning(res.data.data.message);
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const sendData = () => {
      // 暂时放开所有的事业线，防止以后再限制
      // if (selected.value.belongMarketClassify === "OP-YG0" || selected.value.belongMarketClassify === "OP-YG0" || selected.value.belongMarketClassify === "OP-YG0") {
      emit("sendInfo", selected.value);
      cloeseDialog();
      // } else {
      //   Message.warning("该单不可发起售服单。功能即将上线，敬请期待！");
      // }
    };
    getDictData();
    return {
      marketParams,
      loading,
      search,
      tableHeader,
      tableData,
      total,
      statusOption,
      cloeseDialog,
      selected,
      sendData,
      dialogVisible,
      ROOT_category,
      ROOT_brand,
      available,
      serverType,
      startPageType,
      tableHeight
    };
  }
});
</script>
<style lang="scss" scoped>
::v-deep {
  .el-dialog__body {
    max-height: 60vh !important;
    overflow: scroll;
  }
}
.market-list {
  .search-container {
    margin-bottom: 12px;
  }
  .pagination {
    text-align: right;
  }
}
</style>
