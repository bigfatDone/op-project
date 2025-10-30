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
          clearable
          filterable
          placeholder="招商年份"
          v-model="searchParams.year"
        >
          <el-option
            v-for="item of yearList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-col>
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
      <el-col :span="7" style="margin-bottom: 0px;">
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
          v-model="searchParams.time"
          type="daterange"
          style="width: 100%;"
          value-format="timestamp"
          range-separator="至"
          start-placeholder="招商日期开始日期"
          end-placeholder="招商日期结束日期"
        >
        </el-date-picker>
      </el-col>
      <el-col :span="4">
        <el-input
          size="small"
          clearable
          style="width: 100%;"
          placeholder="输入招商区域名称关键词搜索"
          v-model="searchParams.name"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-input
          size="small"
          clearable
          style="width: 100%;"
          placeholder="输入区域编号精准搜索"
          v-model="searchParams.id"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-input
          size="small"
          clearable
          style="width: 100%;"
          placeholder="输入欲投资品牌品类名称关键词搜索"
          v-model="searchParams.brandCategoryName"
        ></el-input>
      </el-col>
      <el-col :span="11">
        <el-button
          size="small"
          icon="el-icon-search"
          type="primary"
          @click="search(true)"
          >搜索
        </el-button>
        <el-button
          style="margin-left: 10px;"
          size="small"
          icon="el-icon-plus"
          type="primary"
          v-if="hasPermission('areaAssignManage_add')"
          @click="handleAdd()"
          >新增
        </el-button>
        <el-button
          style="margin-left: 10px;"
          size="small"
          type="primary"
          v-if="hasPermission('areaAssignManage_template')"
          @click="handleCommand('template')"
          >下载模板
        </el-button>
        <el-button
          style="margin-left: 10px;"
          size="small"
          type="primary"
          v-if="hasPermission('areaAssignManage_import')"
          @click="handleCommand('import')"
          >导入
        </el-button>
        <el-button
          style="margin-left: 10px;"
          size="small"
          type="primary"
          v-if="hasPermission('areaAssignManage_export')"
          @click="handleCommand('export')"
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
              v-if="hasPermission('areaAssignManage_view')"
              @click="handleClick('view', scope.row)"
              >查看</el-button
            >
            <el-button
              type="text"
              size="small"
              v-if="hasPermission('areaAssignManage_edit')"
              @click="handleClick('edit', scope.row)"
              >编辑</el-button
            >
            <el-button
              type="text"
              size="small"
              v-if="hasPermission('areaAssignManage_delete')"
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
    <upload-area
      ref="uploadArea"
      :uploadVisible.sync="uploadVisible"
      :belongClassifyList="belongClassifyList"
      @uploadSubmit="uploadSubmit"
    ></upload-area>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import UploadArea from "@/views/groupInvestment/components/UploadArea";
import { SUBSIDY_TYPE_LIST } from "@/helper/constant";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";
import {
  investmentChannels,
  customerIntentions,
  positionStatus,
  followStatus,
  currentInvestmentStatus,
  investmentType
} from "./constract/dic";

import { defineComponent, ref, onMounted, watch, computed } from "vue-demi";
import investment from "@/api/investment";
import uc from "@/api/uc";
import moment from "moment"; //日期格式化插件
import { downloadFile } from "@/helper/tool";
import { saveAs } from "file-saver";
import Permission from "@/mixins/permission.js";

export default defineComponent({
  name: "areaAssignManage",
  mixins: [Permission],
  components: {
    SearchArea,
    HtSelectDic,
    UploadArea
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const fileToUpload = ref(null);
    const uploadArea = ref(null);
    const uploadVisible = ref(false);
    // 流程选择模块
    const { belongClassifyList, hasGroupInvestmentAdmin } = useClassify();

    const tableHeader = ref([
      {
        type: "index",
        label: "序号",
        width: 50,
        fixed: "left"
      },
      {
        prop: "belongMarketClassifyName",
        label: "所属事业部",
        width: 150,
        fixed: "left"
      },
      {
        prop: "name",
        label: "招商区域名称",
        width: 200,
        fixed: "left"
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
        prop: "type",
        label: "招商类型",
        width: 150,
        template: (h, props) => {
          const peek = investmentType.find(
            item => item.value == props.row.type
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
        prop: "telephone",
        label: "招商座机",
        width: 150
      },
      {
        prop: "netStaffName",
        label: "网络招商专员姓名",
        width: 150
      },
      {
        prop: "netStaffNo",
        label: "网络招商专员工号",
        width: 150
      },
      {
        prop: "offlineStaffName",
        label: "线下招商专员姓名",
        width: 150
      },
      {
        prop: "offlineStaffNo",
        label: "线下招商专员工号",
        width: 150
      },
      {
        prop: "operationStaffName",
        label: "运营专员姓名",
        width: 150
      },
      {
        prop: "operationStaffNo",
        label: "运营专员工号",
        width: 150
      },
      {
        prop: "supervisorStaffName",
        label: "招商主管姓名",
        width: 150
      },
      {
        prop: "supervisorStaffNo",
        label: "招商主管工号",
        width: 150
      },
      {
        prop: "managerStaffName",
        label: "招商经理姓名",
        width: 150
      },
      {
        prop: "managerStaffNo",
        label: "招商经理工号",
        width: 150
      },
      {
        prop: "status",
        label: "当前招商情况",
        width: 150,
        template: (h, props) => {
          const peek = currentInvestmentStatus.find(
            item => item.value == props.row.status
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "startDt",
        label: "招商开始日期",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            props.row.startDt && moment(props.row.startDt).format("YYYY-MM-DD")
          );
        }
      },
      {
        prop: "endDt",
        label: "招商结束日期",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            props.row.endDt && moment(props.row.endDt).format("YYYY-MM-DD")
          );
        }
      },
      {
        prop: "year",
        label: "招商年份",
        width: 150
      },
      {
        prop: "creator",
        label: "创建人",
        width: 150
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
        prop: "lastUpdator",
        label: "更新人",
        width: 150
      },
      {
        prop: "lastUpdateDt",
        label: "更新时间",
        width: 180,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.lastUpdateDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "id",
        label: "区域编号",
        width: 150
      }
    ]);
    const loading = ref(false);
    const isIndeterminate = ref(false);
    const checkAll = ref(false);
    const tableData = ref([]);
    const searchParams = ref({
      belongMarketClassify: "",
      year: new Date().getFullYear(),
      channel: "",
      provinceCode: "",
      cityCode: "",
      countyCode: "",
      name: "",
      id: "",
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
    const yearList = computed(() => {
      // 枚举值为"上上年份、上年年份、今年年份、明年年份"
      let list = [];
      for (let i = -1; i < 3; i++) {
        list.push({
          label: moment()
            .subtract(i, "year")
            .format("YYYY"),
          value: moment()
            .subtract(i, "year")
            .format("YYYY")
        });
      }
      return list;
    });
    function handleAdd() {
      router.push({
        name: "groupInvestmentAddAreaAssign",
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
          exportFileName: "区域分配配置",
          exportSheets: getExportSheets()
        };
        let loadingInstance = Loading.service({ fullscreen: true }); //开始
        investment.exportRegion(params).then(res => {
          loadingInstance.close(); // 结束
          downloadFile(
            res,
            `区域分配配置${moment().format("YYYY-MM-DD")}.xlsx`
          );
        });
      } else if (type == "template") {
        const sUrl =
          window.location.origin + "/excel/区域分配配置导入模板.xlsx";
        saveAs(sUrl, "区域分配配置导入模板.xlsx");
      } else {
        uploadVisible.value = true;
        uploadArea.value.showDialog();
      }
    }
    function uploadSubmit(uploadData) {
      const formData = new FormData();
      formData.append("file", uploadData.file);
      formData.append("belongMarketClassify", uploadData.belongMarketClassify);
      formData.append(
        "belongMarketClassifyName",
        uploadData.belongMarketClassifyName
      );
      loading.value = true;
      // 解决网络超时loading问题
      setTimeout(() => {
        loading.value = false;
      }, 1000 * 60);
      investment
        .importExcelRegion(formData)
        .then(res => {
          if (!res.status) {
            MessageBox.confirm(
              `<div style='height: 280px;overflow-y: auto;color: red;'>${res.message}</div>`,
              "错误提示",
              {
                showCancelButton: false,
                showConfirmButton: false,
                dangerouslyUseHTMLString: true,
                customClass: "areaAssignManageMessage"
              }
            );
          } else if (res.status && res.code != "130001") {
            Message.success(res.message);
            search();
          } else if (res.code == "130001") {
            MessageBox.confirm(
              `<div style='height: 280px;overflow-y: auto;'>${res.data.msg}</div>`,
              "二次确认提示",
              {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                dangerouslyUseHTMLString: true,
                center: true,
                customClass: "areaAssignManageMessage"
              }
            ).then(() => {
              loading.value = true;
              investment
                .overrideImportRegion({ id: res.data.id })
                .then(res => {
                  if (res.status) {
                    Message.success("导入成功");
                    search();
                  }
                })
                .finally(() => {
                  loading.value = false;
                });
            });
          }
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function handleClick(type, row) {
      if (type == "edit") {
        router.push({
          name: "groupInvestmentEditAreaAssign",
          query: {
            type: "edit",
            id: row.id
          }
        });
      } else if (type == "view") {
        router.push({
          name: "groupInvestmentEditAreaAssign",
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
            .regionDelete({ id: row.id })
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
    function search() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize
      };
      if (searchParams.value.time && searchParams.value.time.length) {
        params.startDt = moment(searchParams.value.time[0]).format(
          "YYYY-MM-DD HH:mm:ss"
        );
        params.endDt = moment(searchParams.value.time[1]).format(
          "YYYY-MM-DD HH:mm:ss"
        );
      }
      delete params.time;
      loading.value = true;
      investment
        .regionList(params)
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
          sheetName: "区域分配配置",
          headers: [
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
              headerName: "招商类型",
              field: "type",
              format: {
                type: "DICT",
                enumFormat: investmentType.map(i => {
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
              headerName: "招商座机",
              field: "telephone"
            },
            {
              headerName: "网络招商专员姓名",
              field: "netStaffName"
            },
            {
              headerName: "网络招商专员工号",
              field: "netStaffNo"
            },
            {
              headerName: "线下招商专员姓名",
              field: "offlineStaffName"
            },
            {
              headerName: "线下招商专员工号",
              field: "offlineStaffNo"
            },
            {
              headerName: "运营专员姓名",
              field: "operationStaffName"
            },
            {
              headerName: "运营专员工号",
              field: "operationStaffNo"
            },
            {
              headerName: "招商主管姓名",
              field: "supervisorStaffName"
            },
            {
              headerName: "招商主管工号",
              field: "supervisorStaffNo"
            },
            {
              headerName: "招商经理姓名",
              field: "managerStaffName"
            },
            {
              headerName: "招商经理工号",
              field: "managerStaffNo"
            },
            {
              headerName: "当前招商情况",
              field: "status",
              format: {
                type: "DICT",
                enumFormat: currentInvestmentStatus.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "招商开始日期",
              field: "startDt",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            },
            {
              headerName: "招商完成日期",
              field: "endDt",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            },
            {
              headerName: "招商年份",
              field: "year"
            },
            {
              headerName: "创建人",
              field: "creator"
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
              headerName: "更新人",
              field: "lastUpdator"
            },
            {
              headerName: "更新时间",
              field: "lastUpdateDt",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            },
            {
              headerName: "区域编号",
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
      fileToUpload,
      uploadArea,
      uploadVisible,
      uploadSubmit,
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
      yearList,
      hasGroupInvestmentAdmin,
      handleAdd,
      handleCommand,
      search,
      regoinChange,
      handleClick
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
<style>
.areaAssignManageMessage {
  width: 600px;
}
</style>
