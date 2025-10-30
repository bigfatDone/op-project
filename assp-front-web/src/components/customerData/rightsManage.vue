<template>
  <div class="acticity-list" v-loading="loading">
    <el-form
      class="search-panel"
      :inline="true"
      label-position="right"
      size="small"
    >
      <el-form-item label="">
        <el-select
          style="width:200px"
          :clearable="isInvestmentAdmin"
          placeholder="选择事业线"
          v-model="searchParams.belongMarketClassify"
        >
          <el-option
            v-for="item of belongClassifyList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="">
        <el-select
          style="width:200px"
          placeholder="选择状态"
          v-model="searchParams.rightsStatus"
          clearable
        >
          <el-option
            v-for="item of statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="">
        <el-date-picker
          v-model="searchParams.startTime"
          type="datetimerange"
          range-separator="至"
          start-placeholder="创建开始时间"
          end-placeholder="创建结束时间"
          value-format="timestamp"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item label="">
        <el-input
          style="width:250px"
          v-model="searchParams.orgNo"
          clearable
          placeholder="输入组织编码精确搜索"
        ></el-input>
      </el-form-item>
      <el-form-item label="">
        <el-button type="primary" @click="search()">搜索</el-button>
        <el-button type="primary" @click="batchPermission(1)"
          >批量开通</el-button
        >
        <el-button type="primary" @click="batchPermission(0)"
          >批量关闭</el-button
        >
        <el-button type="primary" @click="exportInfoList">导出</el-button>
        <el-button
          type="primary"
          @click="addGroupUser"
          v-if="hasPermission('addGroupUser')"
        >
          添加集团人员</el-button
        >
      </el-form-item>
    </el-form>
    <div>
      <div style="margin-bottom: 10px; color: #409EFF;">
        <i class="el-icon-warning" />
        为确保客户调查信息的安全性，请定期盘点经营状态异常的商场，及时关闭已开通权限
      </div>
      <template>
        <op-table :data="tableData" @selection-change="handleSelectionChange">
          <op-column type="selection" width="50"></op-column>
          <op-column
            v-for="column in tableHeader"
            :key="column.prop"
            :type="column.type"
            :width="column.width || 150"
            :label="column.label"
            :template="column.template"
            :tooltip-template="column.tooltipTemplate"
            :prop="column.prop"
            :fixed="column.fixed"
            :show-tooltip="column.showTooltip"
          >
          </op-column>
          <op-column label="操作" width="200" fixed="right">
            <template slot-scope="scope">
              <el-button
                type="text"
                v-if="scope.row.rightsStatus === 'OPEN'"
                @click="handlePermission(scope.row, 0)"
                >关闭</el-button
              >
              <el-button
                type="text"
                style="color: green;"
                v-if="scope.row.rightsStatus === 'CLOSE'"
                @click="handlePermission(scope.row, 1)"
                >开通</el-button
              >
              <el-button
                type="text"
                v-if="
                  hasPermission('addGroupUser') &&
                    scope.row.orgNo === 'OPPEIN.COM'
                "
                @click="modifyGroupUser(scope.row)"
                >修改</el-button
              >
              <el-button
                type="text"
                v-if="
                  scope.row.rightsStatus !== 'PENDING_SIGN' &&
                    scope.row.orgNo !== 'OPPEIN.COM'
                "
                @click="previewFile(scope.row)"
                >查看承诺书</el-button
              >
              <el-button
                type="text"
                v-if="
                  scope.row.rightsStatus === 'PENDING_SIGN' &&
                    scope.row.orgNo !== 'OPPEIN.COM' &&
                    scope.row.elecSignId
                "
                @click="copySignUrl(scope.row)"
                >复制承诺书签署链接</el-button
              >
            </template>
          </op-column>
        </op-table>
      </template>

      <el-pagination
        @size-change="search()"
        @current-change="search(1)"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <BatchPermissionDialog ref="batchPermissionDialog" @onRefresh="search" />
    <AddGroupUserDialog
      ref="addGroupUserDialog"
      :classifyList="classifyList"
      @onRefresh="search"
    />
    <fullViewPdf
      ref="fullViewPdf"
      :pdfUrl="pdfUrl"
      title="签署文档明细详情页"
      :showRight="true"
    ></fullViewPdf>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  watch,
  getCurrentInstance,
  onMounted
} from "vue-demi";
import { Message } from "element-ui";
import Permission from "@/mixins/permission.js";
import customerData from "@/api/customerData";
import investment from "@/api/investment";

import { downloadFile } from "@/helper/tool";

import { rightsManageTable } from "./composables/rightsManageTable.js";
import { useClassify } from "./composables/useClassify";
import BatchPermissionDialog from "./component/BatchPermissionDialog.vue";
import AddGroupUserDialog from "./component/addGroupUserDialog.vue";
import fullViewPdf from "@/views/infoFeedbackManage/components/fullViewPdf";
import moment from "moment";

export default defineComponent({
  mixins: [Permission],
  components: {
    BatchPermissionDialog,
    AddGroupUserDialog,
    fullViewPdf
  },
  setup() {
    const vm = getCurrentInstance();
    const adminList = ["asspAdmin", "KQDCMXYW"];
    const commonUser = ["KQDCMXGL"];
    const {
      tableHeader,
      exportTableHeader,
      statusOptions
    } = rightsManageTable();
    const {
      belongClassifyList,
      classifyList,
      hasInvestmentAdmin
    } = useClassify(adminList, commonUser);
    const fullViewPdf = ref(null);
    const pdfUrl = ref("");
    const selectedData = ref([]);
    const searchParams = ref({
      belongMarketClassify: "",
      rightsStatus: "",
      startTime: [],
      orgNo: ""
    });
    const isInvestmentAdmin = hasInvestmentAdmin();
    watch(
      () => belongClassifyList.value,
      val => {
        if (belongClassifyList.value.length && !isInvestmentAdmin) {
          searchParams.value.belongMarketClassify =
            belongClassifyList.value[0].value;
          search();
        }
      }
    );

    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });

    // 搜索
    const loading = ref(false);
    const tableData = ref([]);
    const batchPermissionDialog = ref(null);
    const addGroupUserDialog = ref(null);
    // 处理工作流接口所需的参数
    async function handleParams(config = {}) {
      if (!isInvestmentAdmin && belongClassifyList.value.length == 0) {
        Message.warning("没有数据权限，请联系管理员！");
        return;
      }
      const params = {};
      ["belongMarketClassify", "rightsStatus", "orgNo"].forEach(key => {
        if (searchParams.value[key]) {
          params[key] = searchParams.value[key];
        }
      });
      if (
        searchParams.value.startTime &&
        searchParams.value.startTime.length == 2
      ) {
        params.createDtStart = searchParams.value.startTime[0];
        params.createDtEnd = searchParams.value.startTime[1];
      }

      if (!config.noPage) {
        params.pageSize = pageParams.value.pageSize;
        params.pageNo = pageParams.value.pageNo;
      }
      return params;
    }

    // 搜索
    async function search(notSetPageNo) {
      if (!notSetPageNo) {
        pageParams.value.pageNo = 1;
      }
      const params = await handleParams();
      if (!params) return;
      loading.value = true;
      const res = await customerData.surveyDataRightsPage(params);
      loading.value = false;
      if (res.status == 200 && res.data.status) {
        tableData.value = res.data.data.records;
        pageParams.value.total = res.data.data.total;
      }
    }
    async function exportInfoList() {
      const params = await handleParams({
        noPage: true
      });
      loading.value = true;
      customerData.surveyDataRightsExport(params).then(res => {
        downloadFile(
          res.data,
          `客情明细权限管理列表${moment(new Date().getTime()).format(
            "YYYY-MM-DD HH:mm:ss"
          )}.xlsx`
        );
        loading.value = false;
      });
    }

    function handleSelectionChange(val) {
      selectedData.value = val;
    }
    function handlePermission(row, type) {
      batchPermissionDialog.value.open(type, [row]);
    }
    const previewFile = async row => {
      if (!row.elecSignOssKey) {
        Message("正在生成预览文件，请稍后再试");
        return;
      }
      const previewUrl = await vm.proxy.$upload.downloadPath(
        row.elecSignOssKey,
        `${row.orgNo}【${row.orgName}】申请查看${row.belongMarketClassifyName}客情数据明细.pdf`,
        1
      );
      pdfUrl.value = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
        Base64.encode(previewUrl)
      )}`;
      fullViewPdf.value.openDialog(row);
    };
    const copySignUrl = row => {
      if (!row.elecSignId) return;
      loading.value = true;
      investment
        .signUrlContractInst({ id: row.elecSignId })
        .then(res => {
          if (res.status) {
            vm.proxy.$copyText(res.data).then(() => {
              Message.success("复制签署链接成功");
            });
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    function batchPermission(type) {
      if (!selectedData.value.length) {
        Message.warning("请选择数据");
        return;
      }
      const errorStatus =
        type === 1 ? ["OPEN", "PENDING_SIGN"] : ["PENDING_SIGN", "CLOSE"];
      if (
        selectedData.value.some(item => errorStatus.includes(item.rightsStatus))
      ) {
        if (type === 1) Message.warning("请选择状态为“已关闭”的数据");
        else Message.warning("请选择状态为“已开通”的数据");
        return;
      }
      batchPermissionDialog.value.open(type, selectedData.value);
    }

    function addGroupUser() {
      addGroupUserDialog.value.open();
    }
    function modifyGroupUser(data) {
      addGroupUserDialog.value.open(data);
    }

    onMounted(async () => {
      if (isInvestmentAdmin) search();
      else if (belongClassifyList.value.length > 0) {
        searchParams.value.belongMarketClassify =
          belongClassifyList.value[0].value;
        search();
      }
    });

    return {
      loading,
      belongClassifyList,
      statusOptions,
      searchParams,
      pageParams,
      tableHeader,
      exportTableHeader,
      tableData,
      search,
      exportInfoList,
      handlePermission,
      previewFile,
      copySignUrl,
      batchPermission,
      addGroupUser,
      modifyGroupUser,
      handleSelectionChange,
      batchPermissionDialog,
      addGroupUserDialog,
      fullViewPdf,
      pdfUrl,
      classifyList,
      isInvestmentAdmin
    };
  }
});
</script>
