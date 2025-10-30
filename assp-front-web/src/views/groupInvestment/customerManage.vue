<template>
  <div>
    <el-row
      :gutter="20"
      type="flex"
      style="margin-top: 10px;flex-wrap: wrap;margin-left: 10px;"
    >
      <el-col :span="4">
        <el-select
          style="width:100%;"
          :clearable="hasGroupInvestmentAdmin()"
          placeholder="所属事业部"
          filterable
          v-model="searchParams.belongMarketClassify"
        >
          <el-option
            v-for="item of belongClassifyList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select
          style="width:100%;"
          clearable
          placeholder="招商渠道"
          v-model="searchParams.channel"
        >
          <el-option
            v-for="item of investmentChannels"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
      <el-col :span="6" style="margin-bottom: 0px;">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-select
              style="width: 100%;"
              v-model="searchParams.provinceCode"
              placeholder="所属省份"
              @change="val => regoinChange(val, 'province')"
              clearable
              filterable
            >
              <el-option
                v-for="item in optionsList.province"
                :key="item.id"
                :label="item.name"
                :value="item.code"
              >
              </el-option>
            </el-select>
          </el-col>
          <el-col :span="8">
            <el-select
              style="width: 100%;"
              v-model="searchParams.cityCode"
              placeholder="所属地级市"
              @change="val => regoinChange(val, 'town')"
              clearable
              filterable
            >
              <el-option
                v-for="item in optionsList.town"
                :key="item.id"
                :label="item.name"
                :value="item.code"
              >
              </el-option>
            </el-select>
          </el-col>
          <el-col :span="8">
            <el-select
              style="width: 100%;"
              v-model="searchParams.countyCode"
              placeholder="所属县级"
              @change="val => regoinChange(val, 'district')"
              clearable
              filterable
            >
              <el-option
                v-for="item in optionsList.district"
                :key="item.id"
                :label="item.name"
                :value="item.code"
              >
              </el-option>
            </el-select>
          </el-col>
        </el-row>
      </el-col>
      <el-col :span="5">
        <el-date-picker
          style="width: 100%;"
          v-model="searchParams.time"
          type="daterange"
          value-format="timestamp"
          range-separator="至"
          start-placeholder="加盟时间开始日期"
          end-placeholder="加盟时间结束日期"
        >
        </el-date-picker>
      </el-col>
      <el-col :span="5">
        <el-input
          style="width: 100%;"
          size="small"
          clearable
          placeholder="输入客户姓名/招商专员姓名/客户手机号码搜索"
          v-model="searchParams.searchKeyWord"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-input
          style="width: 100%;"
          size="small"
          clearable
          placeholder="输入客户编码搜索"
          v-model="searchParams.id"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-input
          style="width: 100%;"
          size="small"
          clearable
          placeholder="输入品牌-品类名称关键词搜索"
          v-model="searchParams.brandCategoryName"
        ></el-input>
      </el-col>
      <el-col :span="5">
        <el-button
          size="small"
          icon="el-icon-search"
          type="primary"
          @click="search(true)"
          >搜索
        </el-button>
        <el-button
          style="margin-left: 20px;"
          size="small"
          type="primary"
          v-if="hasPermission('customerManage_export')"
          @click="handleExport()"
          >导出
        </el-button>
      </el-col>
    </el-row>
    <div>
      <op-table :data="tableData" :maxHeight="700" v-loading="loading">
        <op-column
          v-for="column in tableHeader"
          :key="column.prop"
          :type="column.type"
          :width="column.width"
          :label="column.label"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :prop="column.prop"
          :fixed="column.fixed"
          :show-tooltip="column.showTooltip"
          :nested="column.nested"
        ></op-column>
        <op-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              v-if="hasPermission('customerManage_initiate_expenses')"
              @click="handleClick('initiate_expenses', scope.row)"
              >发起费用</el-button
            >
            <el-button
              type="text"
              size="small"
              v-if="hasPermission('intentionCustomerManage_edit')"
              @click="handleClick('edit_completed', scope.row)"
              >编辑</el-button
            >
            <el-button
              type="text"
              size="small"
              style="margin-left:10px;"
              v-if="hasPermission('customerManage_view')"
              @click="handleClick('view', scope.row)"
              >查看</el-button
            >
            <el-button
              type="text"
              style="margin-left:10px;"
              size="small"
              v-if="
                hasPermission('customerManage_start') &&
                  scope.row.createStatus == 'FINISH'
              "
              @click="handleClick('start', scope.row)"
              >发起合同</el-button
            >
            <el-button
              type="text"
              style="margin-left:10px;"
              size="small"
              v-if="
                hasPermission('customerManage_create') &&
                  scope.row.createStatus == 'PROCESSING'
              "
              @click="handleClick('create', scope.row)"
              >创建商场</el-button
            >
          </template>
        </op-column>
      </op-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        style="text-align: right;"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <InitiateFeeDialog
      ref="initiateFeeDialog"
      :scopeRow="scopeRow"
    ></InitiateFeeDialog>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import { SUBSIDY_TYPE_LIST } from "@/helper/constant";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";
import {
  investmentChannels,
  customerIntentions,
  franchiseChannels,
  jionType,
  createStatus,
  followStatus,
  investmentType,
  sourceChannels,
  currrentProgress
} from "./constract/dic";

import { defineComponent, ref, onMounted, watch } from "vue-demi";
import investment from "@/api/investment";
import uc from "@/api/uc";
import moment from "moment"; //日期格式化插件
import Permission from "@/mixins/permission.js";
import InitiateFeeDialog from "./components/InitiateFeeDialog.vue";
import { downloadFile } from "@/helper/tool";
import { saveAs } from "file-saver";

export default defineComponent({
  name: "customerManage",
  mixins: [Permission],
  components: {
    SearchArea,
    HtSelectDic,
    InitiateFeeDialog
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const fileToUpload = ref(null);
    const initiateFeeDialog = ref(null);
    const scopeRow = ref({});
    // 流程选择模块
    const { belongClassifyList, hasGroupInvestmentAdmin } = useClassify();
    const tableHeader = ref([
      {
        type: "index",
        label: "序号",
        fixed: "left",
        width: 50
      },
      {
        prop: "customerName",
        label: "客户姓名",
        fixed: "left",
        width: 150
      },
      {
        prop: "customerMobile",
        label: "客户手机号码",
        fixed: "left",
        width: 150
      },
      {
        prop: "belongMarketClassifyName",
        label: "所属事业部",
        width: 150
      },
      {
        prop: "name",
        label: "招商区域名称",
        width: 220
      },
      {
        prop: "channel",
        label: "招商渠道",
        width: 150,
        template: (h, props) => {
          const peek = investmentChannels.find(
            item => item.value == props.row.channel
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "brandCategoryName",
        label: "品牌-品类",
        width: 150
      },
      {
        prop: "province",
        label: "所属省级",
        width: 150
      },
      {
        prop: "city",
        label: "所属地级市",
        width: 150
      },
      {
        prop: "county",
        label: "所属县级",
        width: 150
      },
      {
        prop: "belongLineName",
        label: "所属线别",
        width: 150
      },
      {
        prop: "marketLevelName",
        label: "市场级别",
        width: 150
      },
      {
        prop: "franchiseChannel",
        label: "实际加盟渠道",
        width: 150,
        template: (h, props) => {
          const peek = franchiseChannels.find(
            item => item.value == props.row.franchiseChannel
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "franchiseType",
        label: "加盟类型",
        width: 150,
        template: (h, props) => {
          const peek = jionType.find(
            item => item.value == props.row.franchiseType
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "createStatus",
        label: "商场创建状态",
        width: 150,
        template: (h, props) => {
          const peek = createStatus.find(
            item => item.value == props.row.createStatus
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "staffName",
        label: "招商专员姓名",
        width: 150
      },
      {
        prop: "staffNo",
        label: "招商专员工号",
        width: 150
      },
      {
        prop: "joinDateTime",
        label: "加盟签批通过时间",
        width: 180,
        template: (h, props) => {
          return h(
            "span",
            props.row.joinDateTime &&
              moment(props.row.joinDateTime).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "id",
        label: "客户编码",
        width: 150
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    const searchParams = ref({
      belongMarketClassify: "",
      channel: "",
      provinceCode: "",
      cityCode: "",
      countyCode: "",
      time: "",
      searchKeyWord: "",
      brandCategoryName: "",
      id: "",
      orderDescs: [
        {
          col: "create_dt",
          desc: true
        }
      ]
    });
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    const optionsList = ref({
      province: [],
      town: [],
      district: [],
      category: []
    });
    watch(
      () => searchParams.value.provinceCode,
      val => {
        searchParams.value.cityCode = "";
        searchParams.value.countyCode = "";
        optionsList.value.town = [];
        optionsList.value.district = [];
      }
    );
    watch(
      () => searchParams.value.cityCode,
      val => {
        searchParams.value.countyCode = "";
        optionsList.value.district = [];
      }
    );
    watch(
      () => belongClassifyList.value,
      val => {
        if (belongClassifyList.value.length && !hasGroupInvestmentAdmin()) {
          searchParams.value.belongMarketClassify =
            belongClassifyList.value[0].value;
        }
        if (belongClassifyList.value.length) {
          search();
        }
      },
      {
        immediate: true
      }
    );

    function handleExport() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize,
        exportFileName: "客户管理",
        exportSheets: getExportSheets()
      };
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      investment.exportDealer(params).then(res => {
        loadingInstance.close(); // 结束
        downloadFile(res, `客户管理${moment().format("YYYY-MM-DD")}.xlsx`);
      });
    }

    function handleClick(type, row) {
      if (type == "view") {
        router.push({
          name: "groupInvestmentCustomerDetail",
          query: {
            type: "view",
            id: row.id,
            potentialCustomerId: row.potentialCustomerId
          }
        });
      } else if (type == "start") {
        router.push({
          name: "createEleDeliver",
          query: {
            customerId: row.id
          }
        });
      } else if (type == "create") {
        // 创建商场
        const url = `${process.env.VUE_APP_UC_URL}/main/market?id=${row.id}`;
        window.open(url);
      } else if (type == "edit_completed") {
        router.push({
          name: "groupInvestmentEditInvestmentCustomer",
          query: {
            type,
            id: row.potentialCustomerId,
            from: "customerManage"
          }
        });
      } else if (type === "initiate_expenses") {
        scopeRow.value = row;
        initiateFeeDialog.value.openDialog();
      }
    }

    function search() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize
      };
      if (searchParams.value.time && searchParams.value.time.length) {
        params.joinDateStart = moment(searchParams.value.time[0]).format(
          "YYYY-MM-DD HH:mm:ss"
        );
        params.joinDateEnd = moment(searchParams.value.time[1]).format(
          "YYYY-MM-DD HH:mm:ss"
        );
      }
      delete params.time;
      loading.value = true;
      investment
        .dealerPageFindByCriteria(params)
        .then(res => {
          tableData.value = res.data.records;
          pageParams.value.total = res.data.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }
    async function regoinChange(val, type) {
      if (val && ["province", "town"].includes(type)) {
        optionsList.value[
          type == "province" ? "town" : "district"
        ] = await getRegoin(val);
      }
    }
    async function getRegoin(val) {
      const res = await uc.getRegionListByPid({ regionPid: val });
      if (res.status) {
        return res.data;
      }
      return [];
    }
    function getExportSheets() {
      return [
        {
          sheetName: "客户管理",
          headers: [
            {
              headerName: "客户姓名",
              field: "customerName"
            },
            {
              headerName: "客户手机号码",
              field: "customerMobile"
            },
            {
              headerName: "所属事业部",
              field: "belongMarketClassifyName"
            },
            {
              headerName: "招商区域名称",
              field: "name"
            },
            {
              headerName: "招商渠道",
              field: "channel",
              format: {
                type: "DICT",
                enumFormat: investmentChannels.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "品牌-品类",
              field: "brandCategoryName"
            },
            {
              headerName: "所属省级",
              field: "province"
            },
            {
              headerName: "所属地级市",
              field: "city"
            },
            {
              headerName: "所属县级",
              field: "county"
            },
            {
              headerName: "所属线别",
              field: "belongLineName"
            },
            {
              headerName: "市场级别",
              field: "marketLevelName"
            },
            {
              headerName: "实际加盟渠道",
              field: "franchiseChannel",
              format: {
                type: "DICT",
                enumFormat: franchiseChannels.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "加盟类型",
              field: "franchiseType",
              format: {
                type: "DICT",
                enumFormat: jionType.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "商场创建状态",
              field: "createStatus",
              format: {
                type: "DICT",
                enumFormat: createStatus.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "招商专员姓名",
              field: "staffName"
            },
            {
              headerName: "招商专员工号",
              field: "staffNo"
            },
            {
              headerName: "加盟签批通过时间",
              field: "joinDateTime",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            },
            {
              headerName: "客户编码",
              field: "id"
            }
          ]
        }
      ];
    }
    onMounted(async () => {
      if (belongClassifyList.value.length) {
        search();
      }
      optionsList.value.province = await getRegoin(1);
    });
    return {
      searchParams,
      tableHeader,
      tableData,
      pageParams,
      loading,
      optionsList,
      belongClassifyList,
      investmentChannels,
      customerIntentions,
      jionType,
      franchiseChannels,
      followStatus,
      currrentProgress,
      fileToUpload,
      initiateFeeDialog,
      scopeRow,
      search,
      regoinChange,
      handleClick,
      handleExport,
      hasGroupInvestmentAdmin
    };
  }
});
</script>
<style lang="scss" scoped>
.searchBar {
  display: flex;
}
::v-deep .el-col {
  margin-bottom: 20px;
}
</style>
