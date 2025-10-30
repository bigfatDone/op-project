<template>
  <van-popup
    v-model="show"
    position="bottom"
    safe-area-inset-bottom
    :style="{ zIndex: 2003 }"
  >
    <div class="popup-content">
      <el-select
        v-if="params.otherCategory === 'WYBZP'"
        class="classifySelect"
        v-model="params.classify1"
        placeholder="一级目录"
        @change="keywordSearch"
        popper-class="classifySelect"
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
      <el-select
        v-if="params.otherCategory === 'ZNMT'"
        class="classifySelect"
        v-model="classify4"
        placeholder="四级目录"
        @change="keywordSearch"
        popper-class="classifySelect"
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

      <el-input
        class="keywordBox"
        placeholder="产品型号关键字模糊查询"
        v-model="params.keyword"
      >
        <el-button
          slot="append"
          icon="el-icon-search"
          @click="keywordSearch"
        ></el-button>
      </el-input>
      <el-table ref="tableData" :data="tableData" border height="calc(70vh)">
        <el-table-column type="index" label="序号" width="50">
        </el-table-column>
        <el-table-column
          v-for="(item, index) in tableKeyList"
          :fixed="item.fixed"
          :key="index"
          :type="item.type"
          :prop="item.prop"
          :label="item.label"
          :width="item.width"
        >
          <template slot-scope="scope">
            <div v-if="item.type === 'operate'">
              <div>
                <el-button
                  type="text"
                  size="small"
                  @click="selectProductModel(scope.row)"
                  >选择</el-button
                >
              </div>
            </div>
            <div v-else>{{ scope.row[item.prop] }}</div>
          </template>
        </el-table-column>
      </el-table>
      <!--      @size-change="tabSizeChange"-->

      <el-pagination
        class="tablePagination"
        :current-page="params.pageNo"
        @current-change="tabCurrentChange"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size="params.pageSize"
        layout="total, prev, next"
        :total="total"
      >
      </el-pagination>
    </div>
  </van-popup>
</template>

<script>
import req from "@/request";

export default {
  name: "ProductModelList",
  data() {
    return {
      show: false,
      params: {
        pageNo: 1,
        pageSize: 20,
        otherCategory: "",
        keyword: "",
        classify1: "OEM（标准品）"
      },
      classify4: "智能坐便器",
      tableData: [],
      total: 0,
      tableKeyList: [
        { prop: "productModel", label: "产品型号" },
        { prop: "productName", label: "产品名称" },
        { prop: "", label: "操作", type: "operate", width: 80 }
      ]
    };
  },
  methods: {
    showPopup(detail) {
      this.show = true;
      this.params.otherCategory = detail.otherCategory;
      this.getListData();
    },
    async getListData() {
      const ajaxParams = Object.assign({}, this.params);
      if (ajaxParams.otherCategory !== "WYBZP") {
        delete ajaxParams.classify1;
      }
      if (ajaxParams.otherCategory === "ZNMT") {
        ajaxParams.classify4 = this.classify4;
      } else {
        delete ajaxParams.classify4;
      }
      const { status, data } = await req.post(
        window.apiageway + `/consumerservice/product/productModelAllPage`,
        ajaxParams
      );
      if (status) {
        if (
          ajaxParams.otherCategory === "CDBH" &&
          data.data.records &&
          data.data.records.length
        ) {
          data.data.records.forEach(item => {
            item.productName = `${item.brandSecondName}/${
              item.brandThirdName
            }/${item.productName || item.productModel}`;
          });
        }
        this.tableData = data.data.records;
        this.total = data.data.total;
      }
    },
    tabCurrentChange(val) {
      this.params.pageNo = val;
      this.getListData();
    },
    keywordSearch() {
      this.params.pageNo = 1;
      this.getListData();
    },
    selectProductModel(val) {
      this.show = false;
      this.$emit("updataProductModel", val);
    }
  }
};
</script>

<style lang="scss" scoped>
.popup-content {
  background-color: #fff;
}
.classifySelect {
  display: inline-block;
  width: 130px;
}
.keywordBox {
  padding: 5px 0;
  width: calc(100% - 130px);
}
.tablePagination {
  text-align: right;
}
</style>
<style>
.classifySelect {
  z-index: 2005 !important;
}
.van-overlay {
  z-index: 2001 !important;
}
</style>
