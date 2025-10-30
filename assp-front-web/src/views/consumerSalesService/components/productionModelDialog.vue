<template>
  <div>
    <el-dialog
      :title="title"
      :visible.sync="dialogVisible"
      width="60%"
      @close="cloeseDialog"
    >
      <el-row>
        <el-col :span="18">
          <div class="market-list">
            <div class="search-container">
              <el-row :gutter="10">
                <el-col :span="8" v-if="props.otherCategory == 'CDBH'">
                  <el-cascader
                    ref="labelsCascader"
                    v-model="form.brandThirdId"
                    @change="handleChangelabel"
                    :options="prodTypeTree"
                    :props="{
                      value: 'brandThirdId',
                      label: 'name'
                    }"
                  ></el-cascader>
                </el-col>
                <el-col :span="8" v-if="props.otherCategory == 'WYBZP'">
                  <el-select
                    v-model="form.classify1"
                    style="width:100%;"
                    placeholder="一级目录"
                    @change="changeClassify1"
                  >
                    <el-option
                      label="OEM（标准品）"
                      value="OEM（标准品）"
                    ></el-option>
                    <el-option
                      label="浴室柜（标准品）"
                      value="浴室柜（标准品）"
                    ></el-option>
                    <el-option
                      label="淋浴房（标准品）"
                      value="淋浴房（标准品）"
                    ></el-option>
                  </el-select>
                </el-col>
                <el-col :span="8" v-if="props.otherCategory == 'ZNMT'">
                  <el-select
                    v-model="classify4"
                    style="width:100%;"
                    placeholder="四级目录"
                    @change="changeClassify4"
                  >
                    <el-option
                      label="智能坐便器"
                      value="智能坐便器"
                    ></el-option>
                    <el-option
                      label="轻智能坐便器"
                      value="轻智能坐便器"
                    ></el-option>
                  </el-select>
                </el-col>
                <el-col :span="8">
                  <el-input
                    clearable
                    v-model="form.keyword"
                    :placeholder="
                      props.otherCategory == 'CDBH'
                        ? '产品型号关键字模糊查询'
                        : '产品型号/名称关键字模糊查询'
                    "
                  ></el-input>
                </el-col>
                <!-- <el-col :span="8">
                  <el-input
                    clearable
                    v-model="form.productName"
                    placeholder="产品名称关键字模糊查询"
                  ></el-input>
                </el-col> -->
                <el-col :span="2">
                  <el-button type="primary" @click="search">搜索</el-button>
                </el-col>
              </el-row>
            </div>
            <div class="list-container">
              <el-table
                :data="tableData"
                :loading="loading"
                ref="table"
                border
                :header-cell-style="{ 'background-color': '#f5f7fa' }"
                @selection-change="handleSelectionChange"
              >
                <el-table-column type="selection" width="40" v-if="multSelect">
                </el-table-column>
                <el-table-column label="" width="35" v-else>
                  <template slot-scope="scope">
                    <el-radio
                      class="radio"
                      v-model="selected"
                      :label="
                        JSON.stringify({
                          productModel: scope.row.productModel,
                          productName: scope.row.productName,
                          supplierCode: scope.row.supplierCode
                        })
                      "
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
              </el-table>
              <el-link></el-link>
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
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="proSelected">
            <div class="title">已选：</div>
            <div class="selectedList" v-if="multSelect">
              <div
                class="selectedItem"
                v-for="(_, index) in selectedList"
                :key="index"
              >
                <i class="el-icon-close" @click="deleItem(index)" />&nbsp;{{
                  _.productName
                }}
              </div>
            </div>
            <div class="selectedItem" v-else>
              <span class="tag" v-if="JSON.parse(selected).productName"></span
              >{{ JSON.parse(selected).productName }}
            </div>
          </div>
        </el-col>
      </el-row>

      <span slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog">取 消</el-button>
        <el-button type="primary" @click="sendData">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import { defineComponent, ref, watch, onMounted } from "@vue/composition-api";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";

export default defineComponent({
  name: "consumerSalesServiceList",
  components: {},
  props: {
    productionModelDialogVisible: {
      type: Boolean,
      default: false
    },
    hideSearch: {
      type: Boolean,
      default: false
    },
    otherCategory: {
      type: String,
      default: ""
    },
    product: {
      type: Object | Array,
      default: ""
    },
    multSelect: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "选择报修产品"
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.productionModelDialogVisible,
      (newVal, oldVal) => {
        dialogVisible.value = newVal;
        if (newVal && props.otherCategory) {
          search();
        }
        if (props.product) {
          if (props.multSelect) {
            selectedList.value = props.product;
          } else {
            selected.value = JSON.stringify(props.product);
          }
        }
      },
      {
        deep: true
      }
    );
    const { ROOT_category, ROOT_brand, getDictData } = useDictData([
      "ROOT_category",
      "ROOT_brand"
    ]);
    let labelsCascader = ref(null);
    let prodTypeTree = ref([]);
    getDictData();
    const table = ref(null);
    let selected = ref("{}");
    const selectedList = ref([]);
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    let form = ref({
      keyword: "",
      brand: "",
      brandThirdId: "",
      classify1: "OEM（标准品）"
    });
    const classify4 = ref("智能坐便器");
    const marketParams = ref({
      keyword: "",
      brand: "",
      otherCategory: "",
      pageSize: 20,
      pageNo: 1,
      brandThirdId: "",
      classify1: ""
    });
    const statusOption = [];
    const total = ref(0);
    const tableData = ref([]);
    const tableHeader = [
      { name: "产品型号", minWidth: 200, key: "productModel" },
      { name: "产品名称", width: 400, key: "productName" }
    ];
    const loading = ref(false);
    const dialogVisible = ref(false);
    const changeClassify1 = () => {
      marketParams.value.pageNo = 1;
      search();
    };
    const changeClassify4 = () => {
      marketParams.value.pageNo = 1;
      search();
    };
    const search = () => {
      loading.value = true;
      marketParams.value.otherCategory = props.otherCategory;
      marketParams.value.keyword = form.value.keyword;
      marketParams.value.productName = form.value.productName;
      if (props.otherCategory === "WYBZP") {
        marketParams.value.classify1 = form.value.classify1;
      } else {
        delete marketParams.value.classify1;
      }
      if (props.otherCategory === "ZNMT") {
        marketParams.value.classify4 = classify4.value;
      } else {
        delete marketParams.value.classify4;
      }
      consumerSalesService
        .productModelPage(marketParams.value)
        .then(res => {
          if (res.status === 200 && res.data.status) {
            if (
              res.data.data.records &&
              res.data.data.records.length
            ) {
              res.data.data.records.forEach(item => {
                item.productName = item.productName || item.productModel;
              });
            }
            tableData.value = res.data.data.records;
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const changePropertyName = (obj, oldName, newName) => {
      if (typeof obj !== "object" || obj === null) {
        return obj;
      }
      for (let key in obj) {
        if (key === oldName) {
          obj[newName] = obj[oldName];
          delete obj[oldName];
        } else if (typeof obj[key] === "object") {
          changePropertyName(obj[key], oldName, newName);
        }
      }
      return obj;
    };
    const getProdTypeTree = () => {
      consumerSalesService
        .prodTypeTree({ productBrandType: "GROUP" })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            let data = res.data.data;
            data = changePropertyName(data, "brandFirstName", "name");
            data = changePropertyName(data, "brandSecondName", "name");
            data = changePropertyName(data, "brandThirdName", "name");
            prodTypeTree.value = data;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const cloeseDialog = () => {
      emit("update:productionModelDialogVisible", false);
    };

    const sendData = () => {
      if (props.multSelect) {
        emit("sendProductionModelInfo", selectedList);
      } else {
        emit("sendProductionModelInfo", JSON.parse(selected.value));
      }
      cloeseDialog();
    };
    const handleSelectionChange = data => {
      selectedList.value = data;
    };
    const deleItem = index => {
      selectedList.value.splice(index, 1);
      table.value.toggleRowSelection(index, false);
    };
    const handleChangelabel = data => {
      let nodesObj = labelsCascader.value.getCheckedNodes(true)[0];
      marketParams.value.brandThirdId = nodesObj.value;
    };
    getDictData();
    getProdTypeTree();
    // onMounted(() => {
    //   setTimeout(() => {
    //     search();
    //   }, 2000);
    // });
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
      table,
      selectedList,
      handleSelectionChange,
      deleItem,
      sendData,
      dialogVisible,
      ROOT_category,
      ROOT_brand,
      prodTypeTree,
      labelsCascader,
      form,
      handleChangelabel,
      props,
      changeClassify1,
      classify4,
      changeClassify4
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
.proSelected {
  margin-left: 50px;
  padding: 15px 0 0 20px;
  border: 1px solid #ebeef5;
  height: 420px;
  .title {
    margin-bottom: 10px;
    font-weight: 500;
  }
  .selectedList {
    height: 390px;
    overflow: auto;
    .selectedItem {
      margin-bottom: 10px;
      .el-icon-close {
        color: white;
        background-color: red;
        border-radius: 50%;
        cursor: pointer;
      }
      .el-icon-close:hover {
        opacity: 0.7;
      }
    }
  }
  .selectedItem {
    .tag {
      display: inline-block;
      background-color: #facd91;
      width: 12px;
      height: 12px;
      border-radius: 100%;
      margin-right: 5px;
      position: relative;
      top: 1px;
    }
  }
}
</style>
