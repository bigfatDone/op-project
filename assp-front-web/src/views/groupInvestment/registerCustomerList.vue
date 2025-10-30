<template>
  <div v-loading="loading">
    <el-row
      :gutter="20"
      type="flex"
      style="margin-top: 10px;flex-wrap: wrap;margin-left: 10px;"
    >
      <el-col :span="5">
        <el-select
          style="width:100%;"
          v-model="searchParams.intendedBrandCategoryCode"
          placeholder="预投资品牌-品类"
          clearable
        >
          <el-option
            v-for="item in optionsList.brandCategories"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="5">
        <el-select
          style="width:100%;"
          v-model="searchParams.assignType"
          placeholder="分配状态"
          clearable
        >
          <el-option
            v-for="item in optionsList.assignTypes"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="7">
        <el-date-picker
          v-model="searchParams.time"
          type="daterange"
          style="width: 100%;"
          value-format="timestamp"
          range-separator="至"
          start-placeholder="创建时间开始日期"
          end-placeholder="创建时间结束日期"
        >
        </el-date-picker>
      </el-col>
      <el-col :span="6">
        <el-input
          size="small"
          clearable
          placeholder="输入客户姓名/客户手机号码"
          v-model="searchParams.searchKeyWord"
        ></el-input>
      </el-col>
      <el-col :span="10">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-select
              style="width: 100%;"
              v-model="searchParams.intendedProvinceCode"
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
              v-model="searchParams.intendedCityCode"
              placeholder="欲投资地级市"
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
              v-model="searchParams.intendedCountyCode"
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
      <el-col :span="12">
        <el-button
          size="small"
          icon="el-icon-search"
          type="primary"
          @click="search(true)"
          >搜索
        </el-button>
        <el-button
          style="margin-left: 20px"
          size="small"
          icon="el-icon-plus"
          type="primary"
          v-if="hasPermission('registerCustomerList_add')"
          @click="handleAdd()"
          >新增
        </el-button>
        <el-dropdown
          style="margin-left: 20px"
          trigger="click"
          size="small"
          @command="handleCommand"
        >
          <el-button size="small" icon="el-icon-more" type="primary"
            >更多</el-button
          >
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item
              command="template"
              v-if="hasPermission('registerCustomerList_template')"
              >下载导入模板</el-dropdown-item
            >
            <el-dropdown-item
              command="export"
              v-if="hasPermission('registerCustomerList_export')"
              >导出</el-dropdown-item
            >
            <el-dropdown-item
              command="import"
              v-if="hasPermission('registerCustomerList_import')"
              >导入</el-dropdown-item
            >
          </el-dropdown-menu>
        </el-dropdown>
        <el-button
          style="margin-left: 20px"
          size="small"
          type="primary"
          v-if="hasPermission('registerCustomerList_refresh')"
          @click="handleRefresh()"
          >分配刷新
        </el-button>
        <input
          type="file"
          accept="xlsx/xls"
          name="file"
          v-show="false"
          ref="fileToUpload"
          @change="fileSelected"
        />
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
              @click="handleClick('view', scope.row)"
              v-if="hasPermission('registerCustomerList_view')"
              >查看</el-button
            >
            <el-button
              type="text"
              size="small"
              v-if="hasPermission('registerCustomerList_delete')"
              @click="handleClick('delete', scope.row)"
              >删除</el-button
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
import {
  assignTypes,
  sourceChannels,
  investmentChannels,
  brandCategories
} from "./constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";
import { downloadFile } from "@/helper/tool";
import { saveAs } from "file-saver";

import { defineComponent, ref, onMounted, watch } from "vue-demi";
import investment from "@/api/investment";
import uc from "@/api/uc";
import moment from "moment"; //日期格式化插件
import Permission from "@/mixins/permission.js";

export default defineComponent({
  name: "registerCustomerList",
  mixins: [Permission],
  components: {
    SearchArea,
    HtSelectDic
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const fileToUpload = ref(null);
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
        prop: "intendedBrandCategoryName",
        label: "欲投资品牌-品类",
        width: 150
      },
      {
        prop: "intendedProvince",
        label: "欲投资省级",
        width: 150
      },
      {
        prop: "intendedCity",
        label: "欲投资地级市",
        width: 150
      },
      {
        prop: "intendedCounty",
        label: "欲投资县级",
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
        prop: "sourceChannel",
        label: "来源渠道",
        width: 150,
        template: (h, props) => {
          const peek = sourceChannels.find(
            item => item.value == props.row.sourceChannel
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "assignType",
        label: "分配状态",
        width: 150,
        template: (h, props) => {
          const peek = assignTypes.find(
            item => item.value == props.row.assignType
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "createDt",
        label: "创建时间",
        width: 180,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.createDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "remark",
        label: "备注说明",
        width: 150
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    const searchParams = ref({
      intendedProvinceCode: "",
      intendedCityCode: "",
      intendedCountyCode: "",
      intendedBrandCategoryCode: "",
      assignType: "",
      searchKeyWord: "",
      time: "",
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
      brandCategories: brandCategories,
      assignTypes: assignTypes
    });
    watch(
      () => searchParams.value.intendedProvinceCode,
      val => {
        searchParams.value.intendedCityCode = "";
        searchParams.value.intendedCountyCode = "";
        optionsList.value.town = [];
        optionsList.value.district = [];
      }
    );
    watch(
      () => searchParams.value.intendedCityCode,
      val => {
        searchParams.value.intendedCountyCode = "";
        optionsList.value.district = [];
      }
    );
    function handleAdd() {
      router.push({
        name: "groupInvestmentAddRegisterCustomer",
        query: {
          type: "add"
        }
      });
    }
    function handleCommand(type) {
      if (type == "export") {
        const params = {
          ...searchParams.value,
          pageNo: pageParams.value.pageNo,
          pageSize: pageParams.value.pageSize,
          exportFileName: "登记客户列表",
          exportSheets: getExportSheets()
        };
        let loadingInstance = Loading.service({ fullscreen: true }); //开始
        investment.exportRegisterCustomer(params).then(res => {
          loadingInstance.close(); // 结束
          downloadFile(
            res,
            `登记客户列表${moment().format("YYYY-MM-DD")}.xlsx`
          );
        });
      } else if (type == "template") {
        const sUrl =
          window.location.origin + "/excel/登记客户列表导入模板.xlsx";
        saveAs(sUrl, "登记客户列表导入模板.xlsx");
      } else {
        fileToUpload.value.value = "";
        fileToUpload.value.click();
      }
    }
    function handleClick(type, row) {
      if (type == "view") {
        router.push({
          name: "groupInvestmentViewRegisterCustomer",
          query: {
            type: "view",
            id: row.id
          }
        });
      } else if (type == "delete") {
        MessageBox.confirm("删除后不可恢复，请确认是否继续删除？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          loading.value = true;
          investment
            .registerCustomerDelete({ id: row.id })
            .then(res => {
              if (res.status) {
                Message.success("删除成功");
                search();
              }
            })
            .finally(() => {
              loading.value = false;
            });
        });
      }
    }
    function handleRefresh() {
      loading.value = true;
      investment
        .reAssign({})
        .then(res => {
          if (res.status) {
            Message.success("分配刷新成功");
            search();
          }
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function fileSelected() {
      let file = fileToUpload.value.files[0];
      let array = file.name.split(".");
      let ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        Message.error("请上传xlsx或xls文件");
        return;
      }
      const formData = new FormData();
      formData.append("file", file);
      loading.value = true;
      investment
        .importExcelRegisterCustomer(formData)
        .then(res => {
          if (res.status) {
            Message.success("导入成功");
            search();
          }
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function search() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize
      };
      if (searchParams.value.time && searchParams.value.time.length) {
        params.createDtStart = moment(searchParams.value.time[0]).format(
          "YYYY-MM-DD HH:mm:ss"
        );
        params.createDtEnd = moment(searchParams.value.time[1]).format(
          "YYYY-MM-DD HH:mm:ss"
        );
      }
      delete params.time;
      loading.value = true;
      investment
        .registerCustomerList(params)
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
          sheetName: "登记客户列表",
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
              headerName: "欲投资品牌-品类",
              field: "intendedBrandCategoryName"
            },
            {
              headerName: "欲投资省级",
              field: "intendedProvince"
            },
            {
              headerName: "欲投资地级市",
              field: "intendedCity"
            },
            {
              headerName: "欲投资县级",
              field: "intendedCounty"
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
            },
            {
              headerName: "分配状态",
              field: "assignType",
              format: {
                type: "DICT",
                enumFormat: assignTypes.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "创建时间",
              field: "createDt",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            },
            {
              headerName: "备注说明",
              field: "remark"
            }
          ]
        }
      ];
    }
    /**
     *  查看详情
     */
    function viewInfo(row, type) {
      router.push({
        name: "auditManageRuleList",
        query: {
          type,
          id: row.id,
          auditType: row.auditType
        }
      });
    }
    onMounted(async () => {
      search();
      optionsList.value.province = await getRegoin(1);
    });
    return {
      fileToUpload,
      searchParams,
      tableHeader,
      tableData,
      pageParams,
      loading,
      optionsList,

      handleAdd,
      handleRefresh,
      search,
      regoinChange,
      handleCommand,
      handleClick,
      fileSelected
    };
  }
});
</script>
<style lang="scss" scoped>
::v-deep .el-col {
  margin-bottom: 20px;
}
</style>
