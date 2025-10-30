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
          filterable
          placeholder="所属事业部"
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
      <el-col :span="7">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-select
              style="width: 100%;"
              v-model="searchParams.provinceCode"
              placeholder="欲投资省份"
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
              placeholder="欲投资地级市"
              @change="val => regoinChange(val, 'town')"
              clearable
              filterable
            >
              <el-option
                v-for="item in optionsList.countyCode"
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
              v-model="searchParams.district"
              placeholder="欲投资县级"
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
        <el-input
          size="small"
          clearable
          placeholder="输入客户姓名/招商专员姓名/客户手机号码搜索"
          v-model="searchParams.customerKeyword"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-button
          size="small"
          icon="el-icon-search"
          type="primary"
          @click="search(true)"
          >搜索
        </el-button>
        <el-button
          size="small"
          type="primary"
          v-if="hasPermission('customerFollowList_export')"
          @click="handleExport()"
          >导出
        </el-button>
      </el-col>
    </el-row>
    <div>
      <op-table :data="tableData" v-loading="loading">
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
              v-if="hasPermission('customerFollowList_view')"
              @click="handleClick('view', scope.row)"
              >查看客户信息</el-button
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
  positionStatus,
  followStatus,
  followType,
  sourceChannels
} from "./constract/dic";

import { defineComponent, ref, onMounted, watch } from "vue-demi";
import investment from "@/api/investment";
import uc from "@/api/uc";
import moment from "moment"; //日期格式化插件
import { downloadFile } from "@/helper/tool";
import Permission from "@/mixins/permission.js";

export default defineComponent({
  name: "customerFollowList",
  mixins: [Permission],
  components: {
    SearchArea,
    HtSelectDic
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    // 流程选择模块
    const { belongClassifyList, hasGroupInvestmentAdmin } = useClassify();
    const tableHeader = ref([
      {
        type: "index",
        label: "序号",
        width: 50
      },
      {
        prop: "customerName",
        label: "客户姓名",
        width: 150
      },
      {
        prop: "customerMobile",
        label: "客户手机号码",
        width: 150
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
        prop: "type",
        label: "跟进形式",
        width: 150,
        template: (h, props) => {
          const peek = followType.find(item => item.value == props.row.type);
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "followDt",
        label: "跟进日期",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.followDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "situationDesc",
        label: "跟进情况描述",
        width: 150
      },
      {
        prop: "nextStep",
        label: "下一步计划",
        width: 150
      },
      {
        prop: "nextStepRemindDt",
        label: "下一步跟进计划提醒",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            props.row.nextStepRemindDt &&
              moment(props.row.nextStepRemindDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "followPersonName",
        label: "跟进人",
        width: 150
      },
      {
        prop: "createDt",
        label: "登记跟进时间",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.createDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "belongMarketClassifyName",
        label: "所属事业部",
        width: 150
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
        label: "所属省份",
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
        prop: "sourceChannel",
        label: "来源渠道",
        width: 150,
        template: (h, props) => {
          const peek = sourceChannels.find(
            item => item.value == props.row.sourceChannel
          );
          return h("span", peek ? peek.label : "");
        }
      }
    ]);
    const loading = ref(false);
    const isIndeterminate = ref(false);
    const checkAll = ref(false);
    const tableData = ref([]);
    const searchParams = ref({
      belongMarketClassify: "",
      channel: "",
      provinceCode: "",
      cityCode: "",
      countyCode: "",
      customerKeyword: "",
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
      district: []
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
        exportFileName: "客户跟进记录",
        exportSheets: getExportSheets()
      };
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      investment.exportFollowRecord(params).then(res => {
        loadingInstance.close(); // 结束
        downloadFile(res, `客户跟进记录${moment().format("YYYY-MM-DD")}.xlsx`);
      });
    }
    function handleClick(type, row) {
      if (type == "view") {
        router.push({
          name: "groupInvestmentViewCustomerFollowList",
          query: {
            type: "view",
            id: row.potentialCustomerId,
            activeName: "Investment"
          }
        });
      }
    }
    function handleCheckAllChange(val) {
      searchParams.value.statusList = val
        ? followStatus.map(item => item.value)
        : [];
      isIndeterminate.value = false;
    }
    function handleCheckedChange(value) {
      let checkedCount = value.length;
      checkAll.value = checkedCount === followStatus.length;
      isIndeterminate.value =
        checkedCount > 0 && checkedCount < followStatus.length;
    }
    function goBack() {
      this.$router.back();
    }
    function search() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize
      };
      loading.value = true;
      investment
        .followRecordList(params)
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
          sheetName: "客户跟进记录",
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
              headerName: "招商专员姓名",
              field: "staffName"
            },
            {
              headerName: "招商专员工号",
              field: "staffNo"
            },
            {
              headerName: "跟进状态",
              field: "status",
              format: {
                type: "DICT",
                enumFormat: followStatus.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "跟进形式",
              field: "type",
              format: {
                type: "DICT",
                enumFormat: followType.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "跟进日期",
              field: "followDt",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            },
            {
              headerName: "跟进情况描述",
              field: "situationDesc"
            },
            {
              headerName: "下一步计划",
              field: "nextStep"
            },
            {
              headerName: "下一步跟进计划提醒",
              field: "nextStepRemindDt",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            },
            {
              headerName: "跟进人",
              field: "followPersonName"
            },
            {
              headerName: "登记跟进时间",
              field: "createDt",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            },
            {
              headerName: "所属事业部",
              field: "belongMarketClassifyName"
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
              headerName: "所属省份",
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
              headerName: "来源渠道",
              field: "sourceChannel",
              format: {
                type: "DICT",
                enumFormat: sourceChannels.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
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
      positionStatus,
      followStatus,
      isIndeterminate,
      checkAll,
      hasGroupInvestmentAdmin,
      search,
      regoinChange,
      handleClick,
      handleCheckAllChange,
      handleCheckedChange,
      handleExport,
      goBack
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
