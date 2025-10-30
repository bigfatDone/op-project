<template>
  <div class="acticity-list" v-loading="loading">
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="normalSearch"
        @handle-select="handleSelect"
        :showSearchBtn="true"
        @update:params="update"
        ref="searchArea"
      >
        <template #button>
          <div>
            <el-button type="primary" size="small" @click="highSearch"
              >更多搜索</el-button
            >
          </div>
          <div class="btn">
            <el-button type="primary" size="small" @click="addShop"
              >添加</el-button
            >
          </div>
          <div class="btn">
            <el-button type="primary" size="small" @click="exportInfoList"
              >导出</el-button
            >
          </div>
          <div class="btn">
            <el-button type="primary" size="small" @click="downloadExcel"
              >下载导入模板</el-button
            >
          </div>
          <div class="btn">
            <el-button type="primary" size="small" @click="importExcel"
              >导入</el-button
            >
          </div>
        </template>
      </search-area>
    </div>
    <div>
      <el-table
        :data="tableData"
        border
        ref="multipleTable"
        height="70vh"
        style="width: 100%;"
        class="tableSeciton"
      >
        <el-table-column
          prop="belongMarketClassifyName"
          label="所属事业部"
          width="150"
        >
        </el-table-column>
        <el-table-column
          label="商场名称"
          prop="orgName"
          width="300"
        ></el-table-column>
        <el-table-column prop="orgNo" label="商场组织编码" width="150">
        </el-table-column>
        <el-table-column prop="shopName" label="门店名称" width="150">
        </el-table-column>
        <el-table-column prop="shopNo" label="门店编码" width="150">
        </el-table-column>
        <el-table-column prop="shopCode" label="门店自编号" width="150">
        </el-table-column>
        <el-table-column prop="marketType" label="卖场类型" width="150">
          <template slot-scope="scope">
            <div>{{ filterTypeName(scope.row.marketType, 3) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="shopDecorateType" label="整改类型" width="150">
          <template slot-scope="scope">
            <div>{{ filterTypeName(scope.row.shopDecorateType, 4) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="shopType" label="店面类型" width="150">
          <template slot-scope="scope">
            <div>{{ filterTypeName(scope.row.shopType, 5) }}</div>
          </template>
        </el-table-column>
        <el-table-column
          prop="shopStatus ? '关闭' : '正常'"
          label="门店状态"
          align="center"
          width="150"
        >
          <template slot-scope="scope">
            <div>
              {{ scope.row.shopStatus ? "关闭" : "正常" }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="shopPositionType" label="店面位置" width="150">
          <template slot-scope="scope">
            <div>
              {{
                filterTypeName(
                  scope.row.shopPositionType,
                  null,
                  shopLocationtList
                )
              }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="shopChannel" label="店面渠道" width="150">
          >
          <template slot-scope="scope">
            <div>{{ filterTypeName(scope.row.shopChannel, 6) }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="marketLayout" label="卖场布局" width="150">
          <template slot-scope="scope">
            <div>
              {{
                filterTypeName(scope.row.marketLayout, null, marketLayoutList)
              }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="customerProperty" label="客户性质" width="150">
          <template slot-scope="scope">
            <div>
              {{
                filterTypeName(
                  scope.row.customerProperty,
                  null,
                  customerPropertiesList
                )
              }}
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="shopTotalArea"
          label="店面总面积"
          width="150"
        ></el-table-column>
        <el-table-column
          prop="acceptanceArea"
          label="验收面积"
          width="150"
        ></el-table-column>
        <el-table-column
          prop="lastCompleteRenovationTime"
          label="上一次全新装修时间"
          width="150"
        ></el-table-column>
        <el-table-column
          prop="firstSampleDate"
          label="首套下样时间"
          width="150"
        ></el-table-column>
        <el-table-column
          prop="lastSampleDate"
          label="最后一套下样时间"
          width="150"
        ></el-table-column>
        <el-table-column
          prop="acceptanceTime"
          label="验收时间"
          width="150"
        ></el-table-column>
        <el-table-column
          prop="acceptanceResult"
          label="验收结果"
          width="150"
        ></el-table-column>
        <el-table-column
          prop="lastUpdator"
          label="更新人"
          width="150"
        ></el-table-column>
        <el-table-column
          prop="lastUpdateDt"
          label="更新时间"
          width="150"
          :formatter="formatterTime"
        ></el-table-column>
        <el-table-column label="操作" align="center" width="150" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="editShop(scope.row)"
              >编辑</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <el-dialog
      title="导入"
      :visible.sync="dialogVisible"
      width="30%"
      :before-close="handleClose"
    >
      <HtFileUpload
        :limit="1"
        accept="xlsx,xls"
        :noAction="true"
        name="点击上传"
        :multiple="false"
        v-model="fileList"
        :canShowList="true"
        :limitSize="10000"
        ref="HtFileUpload"
      >
      </HtFileUpload>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="handleClose">取 消</el-button>
        <el-button
          size="mini"
          type="primary"
          :loading="btnLoading"
          @click="subExcel"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <edit-entity-shop
      ref="EditEntityShop"
      :marketType="paramsConfig[3].options"
      :shopDecorateType="paramsConfig[4].options"
      :shopType="paramsConfig[5].options"
      :shopChannel="paramsConfig[6].options"
      :shopPositionType="shopLocationtList"
      :marketLayout="marketLayoutList"
      :customerProperty="customerPropertiesList"
      @success="search"
    ></edit-entity-shop>
    <high-entity-shop
      ref="highEntityShop"
      :fields="fields"
      @advancedSearch="advancedSearch"
    ></high-entity-shop>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import { downloadFile } from "@/helper/tool";
import HtFileUpload from "@/components/dialog/HtFileUpload.vue";
import subsidyMarketing from "@/api/subsidyMarketing";
import EditEntityShop from "./components/EditEntityShop/index.vue";
import ucApi from "@/api/uc";
import ShopSelect from "./components/ShopSelect";
import HighEntityShop from "./components/HighEntityShop";
import { fields } from "./components/HighEntityShop/config";
import moment from "moment"; //日期格式化插件
import { saveAs } from "file-saver";

export default {
  components: {
    SearchArea,
    HtFileUpload,
    EditEntityShop,
    HighEntityShop
  },
  filters: {},
  data() {
    return {
      fields: fields,
      loading: false,
      dialogVisible: false,
      btnLoading: false,
      fileList: [],
      tableData: [],
      pageParams: {
        pageSize: 20,
        page: 1,
        total: 0
      },
      paramsConfig: [
        {
          formType: "select",
          placeholder: "所属事业部",
          key: "belongMarketClassify",
          isClearable: false,
          type: "base",
          options: []
        },
        {
          formType: "input",
          placeholder: "店面名称关键字",
          key: "shopName",
          type: "base"
        },
        {
          formType: "input",
          placeholder: "商场名称关键字",
          key: "orgName",
          type: "base"
        },
        {
          formType: "select",
          placeholder: "卖场类型",
          key: "marketType",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "整改类型",
          key: "shopDecorateType",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "店面类型",
          key: "shopType",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "店面渠道",
          key: "shopChannel",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "验收结果",
          key: "acceptanceResult",
          type: "base",
          options: [
            {
              label: "验收通过",
              value: "验收通过"
            },
            {
              label: "验收不通过",
              value: "验收不通过"
            }
          ]
        },
        {
          formType: "datetimerange",
          placeholder: "验收时间",
          startPlaceholder: "验收开始时间",
          endPlaceholder: "验收结束时间",
          key: "acceptanceTime",
          type: "base"
        }
      ],
      shopLocationtList: [],
      marketLayoutList: [],
      customerPropertiesList: [],
      searchParams: {},
      searchType: "normal", // normal 普通查询   advance 高级查询
      advanceQuerys: []
    };
  },
  methods: {
    formatterTime(row) {
      return moment(row.lastUpdateDt).format("YYYY-MM-DD HH:mm:ss");
    },
    handleParams() {
      let params = {
        pageBean: this.pageParams,
        querys: [],
        sorter: [{ direction: "DESC", property: "id" }]
      };
      this.paramsConfig.forEach(item => {
        if (this.searchParams[item.key]) {
          if (
            item.key == "acceptanceTime" &&
            this.searchParams[item.key].length > 0
          ) {
            params.querys.push({
              property: item.key,
              value: [
                this.searchParams[item.key][0],
                this.searchParams[item.key][1]
              ],
              operation: "BETWEEN",
              relation: "AND"
            });
          } else {
            params.querys.push({
              property: item.key,
              value: this.searchParams[item.key],
              operation: ["orgName", "shopName"].some(name => name === item.key)
                ? "LIKE"
                : "EQUAL",
              relation: "AND"
            });
          }
        }
      });
      return params;
    },
    handleSelect(payload) {
      if (payload.key === "belongMarketClassify") {
        this.normalSearch();
      }
    },
    normalSearch() {
      this.searchType = "normal";
      this.search();
    },
    advancedSearch(querys) {
      this.searchType = "advanced";
      this.advanceQuerys = querys;
      this.pageParams.page = 1;
      this.search();
    },
    search() {
      const params = this.handleParams();
      if (this.searchType === "advanced") {
        params.querys = this.advanceQuerys;
      }
      this.loading = true;
      subsidyMarketing
        .shopInfoList(params)
        .then(res => {
          this.loading = false;
          this.tableData = res.data.data.rows;
          this.pageParams.total = res.data.data.total;
          // 修复af-column引起fixed-right-patch样式计算错误的问题
          setTimeout(() => {
            this.$refs.multipleTable.doLayout();
          }, 40);
        })
        .finally(() => {
          this.loading = false;
        });
    },
    highSearch() {
      this.$refs.highEntityShop.show();
    },
    // 批量导出
    exportInfoList() {
      const params = this.handleParams();
      subsidyMarketing.exportShopInfo(params).then(res => {
        downloadFile(res.data, "实体门店列表.xlsx");
      });
    },
    // 下载模板
    downloadExcel() {
      var sUrl = window.location.origin + "/excel/实体门店导入模板.xlsx";
      saveAs(sUrl, "实体门店导入模板.xlsx");
    },
    // 导入
    importExcel() {
      if (!this.searchParams.belongMarketClassify) {
        this.$message.warning("请选择所属事业部！");
        return;
      }
      this.dialogVisible = true;
    },
    handleClose() {
      this.dialogVisible = false;
      this.fileList = [];
      this.$refs.HtFileUpload.clearFiles();
    },
    // 提交导入
    subExcel() {
      if (this.fileList.length < 1) {
        this.$message.warning("请选择上传文件！");
        return;
      }
      this.btnLoading = true;
      let params = new FormData();
      params.append("file", this.fileList[0]);
      params.append("classifyCode", this.searchParams.belongMarketClassify);
      console.log(params);
      subsidyMarketing
        .importShopInfo(params)
        .then(res => {
          if (res.status) {
            this.$message({
              dangerouslyUseHTMLString: true,
              message: res.data.data
            });
          }
        })
        .finally(() => {
          this.btnLoading = false;
          this.handleClose();
          this.search();
        });
    },
    // 新增
    addShop() {
      ShopSelect({
        shopBelongMarketClassify: this.searchParams.belongMarketClassify
      }).then(res => {
        this.$refs.EditEntityShop.onShow(res, "add");
      });
    },
    // 编辑
    editShop(row) {
      this.$refs.EditEntityShop.onShow(row, "edit");
    },
    // 修改参数
    update(val) {
      this.searchParams = val;
    },
    // 获取维护关系
    maintainRelationship() {
      const postData = {
        groupRelation: "AND",
        params: {},
        querys: [
          {
            property: "TYPE",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ],
        sorter: [
          {
            direction: "ASC",
            property: "id"
          }
        ]
      };
      return new Promise((resolve, reject) => {
        this.$store
          .dispatch("subsidyMarketing/shopFlowSelectListJson2", postData)
          .then(res => {
            if (res.status === 200) {
              resolve(res.data.rows);
            }
          });
      });
    },
    // 获取关联事业部
    async getPermissionLineCo() {
      const relaRes = await this.maintainRelationship();
      let relationshipLine = new Set();
      relaRes.map(item => {
        relationshipLine.add(item.businessOnlineId);
      });
      const permissionLineRes = await subsidyMarketing.getPermissionLineCo();
      if (permissionLineRes.status) {
        this.paramsConfig[0].options = permissionLineRes.data
          .filter(item => {
            return relationshipLine.has(item.belongMarketClassify);
          })
          .map(item => {
            item = {
              value: item.belongMarketClassify,
              label: item.belongDepartmentName || item.name
            };
            return item;
          });
        // 默认选中第一个
        this.searchParams.belongMarketClassify = this.paramsConfig[0].options[0].value;
        this.fields[0].options = this.paramsConfig[0].options;
      }
    },
    // 获取uc字典
    getUcDic() {
      const dictTypeList = [
        "ROOT_ASSP_market_type",
        "ROOT_ASSP_reform_type",
        "ROOT_ASSP_shop_type",
        "ROOT_ASSP_shop_channel",
        "ROOT_ASSP_maket_arrangement",
        "ROOT_ASSP_customer_properties",
        "ROOT_ASSP_shop_location"
      ];
      ucApi.getUcDic(dictTypeList).then(res => {
        this.paramsConfig[3].options = this.filterDic(
          "ROOT_ASSP_market_type",
          res
        );
        this.paramsConfig[4].options = this.filterDic(
          "ROOT_ASSP_reform_type",
          res
        );
        this.paramsConfig[5].options = this.filterDic(
          "ROOT_ASSP_shop_type",
          res
        );
        this.paramsConfig[6].options = this.filterDic(
          "ROOT_ASSP_shop_channel",
          res
        );
        this.shopLocationtList = this.filterDic("ROOT_ASSP_shop_location", res);
        this.marketLayoutList = this.filterDic(
          "ROOT_ASSP_maket_arrangement",
          res
        );
        this.customerPropertiesList = this.filterDic(
          "ROOT_ASSP_customer_properties",
          res
        );
        this.fields.forEach(item => {
          if (item.dict) {
            item.options = this.filterDic(item.dict, res);
          }
        });
      });
    },
    filterDic(type, source) {
      return source.filter(item => item.type === type);
    },
    filterTypeName(val, idx, option) {
      let name = val;
      let options = option ? option : this.paramsConfig[idx].options;
      for (const item of options) {
        if (item.value === val) {
          name = item.label;
        }
      }
      return name;
    }
  },
  created() {
    this.loading = true;
    this.getPermissionLineCo().then(() => {
      this.search();
    });
    this.getUcDic();
  }
};
</script>
<style lang="scss" scoped>
.tableSeciton {
  margin-top: 10px;
  margin-bottom: 30px;
}
.buttonSection {
  margin-top: 10px;
  .btn {
    margin-left: 13px;
  }
}
::v-deep {
  .el-pagination {
    text-align: right;
  }
}
</style>
