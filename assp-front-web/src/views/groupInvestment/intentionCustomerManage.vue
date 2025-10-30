<template>
  <div>
    <el-form label-position="right" label-width="100px" size="small">
      <el-row
        :gutter="20"
        type="flex"
        style="margin-top: 5px;flex-wrap: wrap;margin-left: 10px;"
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
        <el-col :span="5">
          <el-select
            clearable
            style="width:100%;"
            placeholder="客户意向"
            v-model="searchParams.hasCustomerIntend"
          >
            <el-option
              v-for="item of customerIntentions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-select
            clearable
            style="width:100%;"
            placeholder="招商专员职位状态"
            v-model="searchParams.staffStatus"
          >
            <el-option
              v-for="item of positionStatus"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-date-picker
            v-model="searchParams.time"
            style="width:90%;"
            type="daterange"
            value-format="timestamp"
            range-separator="至"
            start-placeholder="创建时间开始日期"
            end-placeholder="创建时间结束日期"
          >
          </el-date-picker>
        </el-col>
        <el-col :span="8" style="margin-bottom: 0px;">
          <el-row :gutter="10">
            <el-col :span="8">
              <el-select
                style="width: 100%;"
                v-model="searchParams.intendedProvinceCode"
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
                v-model="searchParams.intendedCityCode"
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
                v-model="searchParams.intendedCountyCode"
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
          <el-input
            size="small"
            clearable
            placeholder="输入客户姓名/客户手机号码搜索"
            v-model="searchParams.searchKeyWord"
          ></el-input>
        </el-col>
        <el-col :span="5">
          <el-input
            size="small"
            clearable
            placeholder="输入招商专员姓名关键词精准搜索"
            v-model="searchParams.staffName"
          ></el-input>
        </el-col>
        <el-col :span="6">
          <el-input
            style="width:90%;"
            size="small"
            clearable
            placeholder="输入欲投资品牌品类名称关键词搜索"
            v-model="searchParams.intendedBrandCategoryNames"
          ></el-input>
        </el-col>
        <el-col :span="6">
          <el-input
            style="width:89%;"
            size="small"
            clearable
            placeholder="输入客户编码搜索"
            v-model="searchParams.id"
          ></el-input>
        </el-col>
        <el-col :span="24" style="margin-bottom: 0;">
          <el-form-item label="当前进度：" style="margin-bottom: 0;">
            <div class="searchBar">
              <el-checkbox
                :indeterminate="isProgressIndeterminate"
                v-model="checkAllProgress"
                @change="handleCheckAllProgressChange"
                style="margin-right: 20px"
                >全选</el-checkbox
              >
              <el-checkbox-group
                v-model="searchParams.currentProgressList"
                @change="handleCheckedProgressChange"
              >
                <el-checkbox
                  v-for="city in currrentProgress"
                  :label="city.value"
                  :key="city.value"
                  >{{ city.label }}</el-checkbox
                >
              </el-checkbox-group>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="24" style="margin-bottom: 5px;">
          <el-form-item label="跟进状态：" style="margin-bottom: 0;">
            <div class="searchBar">
              <el-checkbox
                :indeterminate="isIndeterminate"
                v-model="checkAll"
                @change="handleCheckAllChange"
                style="margin-right: 20px"
                >全选</el-checkbox
              >
              <el-checkbox-group
                v-model="searchParams.currentFollowStatusList"
                @change="handleCheckedChange"
              >
                <el-checkbox
                  v-for="city in followStatus"
                  :label="city.value"
                  :key="city.value"
                  >{{ city.label }}</el-checkbox
                >
              </el-checkbox-group>
              <el-button
                style="margin-left: 50px;margin-right: 20px;height: 33px;"
                size="small"
                icon="el-icon-search"
                type="primary"
                @click="search(true)"
                >搜索
              </el-button>
              <el-button
                style="margin-right: 20px;margin-left: 0px;height: 33px;"
                size="small"
                icon="el-icon-plus"
                type="primary"
                v-if="hasPermission('intentionCustomerManage_add') || hasPower"
                @click="handleAdd()"
                >新增
              </el-button>
              <el-button
                style="margin-right: 20px;margin-left: 0px;height: 33px;"
                size="small"
                type="primary"
                v-if="
                  hasPermission('intentionCustomerManage_template') || hasPower
                "
                @click="handleTemplate()"
                >下载模板
              </el-button>
              <el-button
                style="margin-right: 20px;margin-left: 0px;height: 33px;"
                size="small"
                type="primary"
                v-if="
                  hasPermission('intentionCustomerManage_import') || hasPower
                "
                @click="handleImport()"
                >导入
              </el-button>
              <el-button
                style="margin-right: 20px;margin-left: 0px;height: 33px;"
                size="small"
                type="primary"
                v-if="
                  hasPermission('intentionCustomerManage_export') || hasPower
                "
                @click="handleExport()"
                >导出
              </el-button>
              <el-popover
                placement="top-start"
                width="200"
                trigger="hover"
                content="需筛选招商专员姓名并选中列表数据才可点击！"
              >
                <el-button
                  slot="reference"
                  style="margin-right: 20px;margin-left: 0px;height: 33px;"
                  size="small"
                  type="primary"
                  :disabled="rowSelect.length == 0 || !searchParams.staffName"
                  v-if="hasPermission('intentionCustomerManage_assign')"
                  @click="handleBatchAsign()"
                  >批量分配
                </el-button>
              </el-popover>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div>
      <op-table
        :data="tableData"
        @selection-change="handleChecked"
        v-loading="loading"
      >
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
        <op-column label="操作" width="260" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              style="margin-right:10px;"
              size="small"
              v-if="hasPermission('intentionCustomerManage_view')"
              @click="handleClick('view', scope.row)"
              >查看</el-button
            >
            <template v-if="scope.row.currentProgress != 'COMPLETED'">
              <MoreOperate :scopeRow="scope.row"></MoreOperate>
              <el-button
                type="text"
                size="small"
                style="margin-left:10px;"
                v-if="hasPermission('intentionCustomerManage_edit_record')"
                @click="handleClick('editRecord', scope.row)"
                >编辑跟进记录</el-button
              >
              <el-button
                type="text"
                size="small"
                style="margin-left:10px;"
                v-if="hasPermission('intentionCustomerManage_assign')"
                @click="handleClick('asign', scope.row)"
                >分配</el-button
              >
              <el-button
                type="text"
                style="margin-left:10px;"
                size="small"
                v-if="hasPermission('intentionCustomerManage_delete')"
                @click="handleClick('delete', scope.row)"
                >删除</el-button
              >
            </template>
            <template v-else>
              <el-button
                type="text"
                size="small"
                v-if="hasPermission('intentionCustomerManage_edit')"
                @click="handleClick('edit_completed', scope.row)"
                >编辑</el-button
              >
            </template>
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
import { SUBSIDY_TYPE_LIST } from "@/helper/constant";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Loading } from "element-ui";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";
import {
  investmentChannels,
  customerIntentions,
  positionStatus,
  followStatus,
  investmentType,
  sourceChannels,
  currrentProgress
} from "./constract/dic";

import {
  defineComponent,
  ref,
  onMounted,
  watch,
  computed,
  onActivated
} from "vue-demi";
import investment from "@/api/investment";
import uc from "@/api/uc";
import moment from "moment"; //日期格式化插件
import Permission from "@/mixins/permission.js";
import AsignStaffList from "./components/AsignStaffList";
import EditFollowRecord from "./components/EditFollowRecord";
import MoreOperate from "./components/MoreOperate";
import { downloadFile } from "@/helper/tool";
import { saveAs } from "file-saver";
import useUserInfo from "@/hooks/useUserInfo";
import UploadArea from "@/views/groupInvestment/components/UploadArea";

export default defineComponent({
  name: "intentionCustomerManage",
  mixins: [Permission],
  components: {
    SearchArea,
    HtSelectDic,
    MoreOperate,
    UploadArea
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const { account } = useUserInfo();
    const fileToUpload = ref(null);
    const uploadArea = ref(null);
    const uploadVisible = ref(false);
    // 流程选择模块
    const {
      belongClassifyList,
      hasGroupInvestmentAdmin,
      checkDictDataGet
    } = useClassify();
    const tableHeader = ref([
      {
        type: "selection",
        label: "",
        fixed: "left",
        width: 50
      },
      {
        type: "index",
        label: "序号",
        fixed: "left",
        width: 50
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
        prop: "intendedBrandCategoryNames",
        label: "欲投资品牌-品类",
        width: 150
      },
      {
        prop: "intendedProvince",
        label: "欲投资省份",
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
        prop: "address",
        label: "详细地址",
        width: 150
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
        prop: "currentProgress",
        label: "当前进度",
        width: 150,
        template: (h, props) => {
          const peek = currrentProgress.find(
            item => item.value == props.row.currentProgress
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "currentBrand",
        label: "当前经营品牌",
        width: 150
      },
      {
        prop: "currentCategory",
        label: "当前经营品类",
        width: 150
      },
      {
        prop: "staffName",
        label: "招商专员姓名",
        width: 150
      },
      {
        prop: "staffStatus",
        label: "招商专员职位状态",
        width: 150,
        template: (h, props) => {
          const peek = positionStatus.find(
            item => item.value == props.row.staffStatus
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "hasCustomerIntend",
        label: "客户意向",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            props.row.hasCustomerIntend === null
              ? ""
              : props.row.hasCustomerIntend
              ? "有意向"
              : "无意向"
          );
        }
      },
      {
        prop: "hasEarnestMoney",
        label: "是否已交保证金",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            props.row.hasEarnestMoney === null
              ? ""
              : props.row.hasEarnestMoney
              ? "是"
              : "否"
          );
        }
      },
      {
        prop: "hasMeeting",
        label: "是否见面",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            props.row.hasMeeting === null
              ? ""
              : props.row.hasMeeting
              ? "是"
              : "否"
          );
        }
      },
      {
        prop: "currentFollowStatus",
        label: "跟进状态",
        width: 150,
        template: (h, props) => {
          const peek = followStatus.find(
            item => item.value == props.row.currentFollowStatus
          );
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "belongMarketClassifyName",
        label: "所属事业部",
        width: 150
      },
      {
        prop: "regionName",
        label: "欲加盟区域名称",
        width: 150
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
        prop: "id",
        label: "客户编码",
        width: 150
      }
    ]);
    const loading = ref(false);
    const isIndeterminate = ref(false);
    const isProgressIndeterminate = ref(false);
    const checkAllProgress = ref(false);
    const checkAll = ref(false);
    const tableData = ref([]);
    const rowSelect = ref([]);
    const hasPower = ref(false);
    const searchParams = ref({
      belongMarketClassify: "",
      channel: "",
      intendedProvinceCode: "",
      intendedCityCode: "",
      intendedCountyCode: "",
      hasCustomerIntend: "",
      staffStatus: "",
      time: [],
      searchKeyWord: "",
      staffName: "",
      intendedBrandCategoryNames: "",
      id: "",
      currentProgressList: [],
      currentFollowStatusList: [],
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
    function handleAdd() {
      router.push({
        name: "groupInvestmentAddInvestmentCustomer",
        query: {
          type: "add"
        }
      });
    }
    function handleTemplate() {
      const sUrl = window.location.origin + "/excel/意向客户列表导入模板.xlsx";
      saveAs(sUrl, "意向客户列表导入模板.xlsx");
    }
    function handleImport() {
      uploadVisible.value = true;
      uploadArea.value.showDialog();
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
      investment
        .intendedCustomerImportExcel(formData)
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
    function handleExport() {
      const params = {
        ...searchParams.value,
        pageNo: pageParams.value.pageNo,
        pageSize: pageParams.value.pageSize,
        exportFileName: "意向客户管理",
        exportSheets: getExportSheets()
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
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      investment.exportIntendedCustomer(params).then(res => {
        loadingInstance.close(); // 结束
        downloadFile(res, `意向客户管理${moment().format("YYYY-MM-DD")}.xlsx`);
      });
    }

    function handleClick(type, row) {
      if (type == "edit") {
        router.push({
          name: "groupInvestmentAddRegisterCustomer",
          query: {
            type,
            id: row.id
          }
        });
      } else if (type == "view") {
        router.push({
          name: "groupInvestmentViewInvestmentCustomer",
          query: {
            type,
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
            .intendedCustomerDelete({ id: row.id })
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
      } else if (type == "asign") {
        AsignStaffList({ row }).then(res => {
          search();
        });
      } else if (type == "editRecord") {
        EditFollowRecord({ row }).then(res => {
          search();
        });
      } else if (type == "edit_completed") {
        router.push({
          name: "groupInvestmentEditInvestmentCustomer",
          query: {
            type,
            id: row.id
          }
        });
      }
    }
    function handleBatchAsign() {
      if (
        !rowSelect.value.every(i => i.staffName == rowSelect.value[0].staffName)
      ) {
        Message.warning("需选中相同的招商专员才可批量分配!");
        return;
      }
      AsignStaffList({ rowSelect: rowSelect.value }).then(res => {
        search();
      });
    }
    function handleCheckAllProgressChange(val) {
      searchParams.value.currentProgressList = val
        ? currrentProgress.map(item => item.value)
        : [];
      isProgressIndeterminate.value = false;
    }
    function handleCheckedProgressChange(value) {
      let checkedCount = value.length;
      checkAllProgress.value = checkedCount === currrentProgress.length;
      isProgressIndeterminate.value =
        checkedCount > 0 && checkedCount < currrentProgress.length;
    }
    function handleCheckAllChange(val) {
      searchParams.value.currentFollowStatusList = val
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

    async function search() {
      const flag = await checkDictDataGet();
      if (!flag) {
        Message.warning("事业线获取失败，请刷新当前页面");
        return;
      }
      const params = {
        ...searchParams.value,
        customerUpdateTime: "desc",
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
        .intendedCustomerList(params)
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
    function hasInvestmentSpecialist() {
      investment
        .hasInvestmentSpecialist({ staffNo: account.value })
        .then(res => {
          if (res.status) {
            hasPower.value = res.data;
          }
        });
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
          sheetName: "意向客户管理",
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
              headerName: "欲投资品牌-品类",
              field: "intendedBrandCategoryNames"
            },
            {
              headerName: "欲投资省份",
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
              headerName: "详细地址",
              field: "address"
            },
            {
              headerName: "当前进度",
              field: "currentProgress",
              format: {
                type: "DICT",
                enumFormat: currrentProgress.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "当前经营品牌",
              field: "currentBrand"
            },
            {
              headerName: "当前经营品类",
              field: "currentCategory"
            },
            {
              headerName: "招商专员姓名",
              field: "staffName"
            },
            {
              headerName: "招商专员职位状态",
              field: "staffStatus",
              format: {
                type: "DICT",
                enumFormat: positionStatus.map(i => {
                  return {
                    key: i.value,
                    value: i.label
                  };
                })
              }
            },
            {
              headerName: "客户意向",
              field: "hasCustomerIntend",
              format: {
                type: "DICT",
                enumFormat: [
                  {
                    key: true,
                    value: "有意向"
                  },
                  {
                    key: false,
                    value: "无意向"
                  }
                ]
              }
            },
            {
              headerName: "是否已交保证金",
              field: "hasEarnestMoney",
              format: {
                type: "DICT",
                enumFormat: [
                  {
                    key: true,
                    value: "是"
                  },
                  {
                    key: false,
                    value: "否"
                  }
                ]
              }
            },
            {
              headerName: "是否见面",
              field: "hasMeeting",
              format: {
                type: "DICT",
                enumFormat: [
                  {
                    key: true,
                    value: "是"
                  },
                  {
                    key: false,
                    value: "否"
                  }
                ]
              }
            },
            {
              headerName: "跟进状态",
              field: "currentFollowStatus",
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
              headerName: "所属事业部",
              field: "belongMarketClassifyName"
            },
            {
              headerName: "欲加盟区域名称",
              field: "regionName"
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
              headerName: "客户编码",
              field: "id"
            }
          ]
        }
      ];
    }
    function handleChecked(value) {
      rowSelect.value = value;
    }
    onMounted(async () => {
      searchParams.value.time = [
        moment()
          .subtract(180, "days")
          .startOf("day")
          .valueOf(),
        moment()
          .startOf("day")
          .add(23, "hours")
          .add(59, "minutes")
          .add(59, "seconds")
      ];
      hasInvestmentSpecialist();
      optionsList.value.province = await getRegoin(1);
    });
    onActivated(async () => {
      search();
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
      currrentProgress,
      isIndeterminate,
      checkAllProgress,
      checkAll,
      fileToUpload,
      isProgressIndeterminate,
      rowSelect,
      uploadVisible,
      uploadArea,

      handleAdd,
      search,
      regoinChange,
      handleClick,
      handleCheckAllProgressChange,
      handleCheckedProgressChange,
      handleCheckAllChange,
      handleCheckedChange,
      handleImport,
      handleTemplate,
      handleExport,
      uploadSubmit,
      handleChecked,
      handleBatchAsign,
      hasPower,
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
  margin-bottom: 10px;
}
::v-deep .el-form-item {
  margin-top: 0px;
}
</style>
