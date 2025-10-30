<template>
  <div v-loading="loading">
    <div>
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="search(true)"
        :showSearchBtn="true"
        ref="searchArea"
      >
        <template v-slot:button>
          <el-button type="primary" @click="exportInfoList">导出</el-button>
        </template>
      </search-area>
    </div>

    <div>
      <op-table :data="tableData">
        <op-column type="index" label="序号"></op-column>
        <op-column label="操作" width="100">
          <template slot-scope="scope">
            <el-button
              type="text"
              v-if="
                hasPermission('externalInstallerEdit') && scope.row.status == 1
              "
              @click="handleOperate('edit', scope.row)"
              >编辑</el-button
            >
            <el-button
              type="text"
              v-if="
                hasPermission('externalInstallerToDisable') &&
                  scope.row.status == 1
              "
              @click="handleOperate('toDisable', scope.row)"
              >失效账号</el-button
            >
            <el-button
              type="text"
              v-if="
                hasPermission('externalInstallerToActivate') &&
                  (scope.row.status == 0 || scope.row.status == 2)
              "
              @click="handleOperate('toActivate', scope.row)"
              >重新激活</el-button
            >
          </template>
        </op-column>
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
        ></op-column>
      </op-table>
    </div>
    <div>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref } from "vue-demi";
import SearchArea from "@/components/list/SearchArea.vue";
import flowCenter from "@/api/flowCenter";
import { Message, MessageBox } from "element-ui";
import EditUser from "./components/EditUser";
import Permission from "@/mixins/permission.js";
import { downloadFile } from "@/helper/tool";
import elementDate from "element-ui/lib/utils/date";
export default defineComponent({
  name: "externalInstaller",
  components: {
    SearchArea
  },
  mixins: [Permission],
  setup() {
    const statusOptions = ref([
      { label: "未激活", value: 0 },
      { label: "正常", value: 1 },
      { label: "无效", value: 2 }
    ]);
    const searchParams = ref({
      name: "",
      mobile: "",
      status: ""
    });
    const paramsConfig = ref([
      {
        formType: "select",
        key: "status",
        placeholder: "状态",
        type: "base",
        options: statusOptions.value
      },
      {
        formType: "input",
        key: "name",
        placeholder: "姓名模糊查询",
        type: "base"
      },
      {
        formType: "input",
        key: "mobile",
        placeholder: "手机号精确查询",
        type: "base"
      }
    ]);
    const tableData = ref([]);
    const tableHeader = ref([
      {
        prop: "mobile",
        label: "手机号"
      },
      {
        prop: "name",
        label: "姓名"
      },
      {
        prop: "remark",
        label: "备注"
      },
      {
        prop: "status",
        label: "状态",
        template: (h, props) => {
          const peek = statusOptions.value.find(
            item => item.value === props.row.status
          );
          return h("span", peek.label);
        }
      },
      {
        prop: "orgNo",
        label: "所属组织编码"
      },
      {
        prop: "belongMarketClassifyName",
        label: "所属事业线"
      },
      {
        prop: "createDt",
        label: "创建时间",
        type: "date"
      },
      {
        prop: "creator",
        label: "创建人"
      },
      {
        prop: "lastUpdateDt",
        label: "更新时间",
        type: "date"
      },
      {
        prop: "lastUpdator",
        label: "更新人"
      }
    ]);
    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });
    const loading = ref(false);
    // 搜索
    async function search(isReset = false) {
      if (isReset) {
        pageParams.value.pageNo = 1;
      }
      loading.value = true;
      const params = {
        ...searchParams.value,
        ...pageParams.value
      };
      Object.keys(params).forEach(key => {
        if (params[key] === null || params[key] === "") {
          delete params[key];
        }
      });
      delete params.total;
      loading.value = true;
      const res = await flowCenter.getIdentityUserList(params);
      loading.value = false;
      if (res.status) {
        tableData.value = res.data.records;
        pageParams.value.total = res.data.total;
      }
    }
    function handleOperate(type, row) {
      if (type === "edit") {
        editUserInfo(row);
      } else {
        activeOrDisabled(type, row);
      }
    }
    function editUserInfo(data) {
      let orgNos = [],
        belongMarketClassifyNames = [],
        orgNoClassifyNames = [];
      if (data.orgNo) orgNos = data.orgNo.split(",");
      if (data.belongMarketClassifyName)
        belongMarketClassifyNames = data.belongMarketClassifyName.split(",");
      orgNos.forEach((item, index) => {
        orgNoClassifyNames.push(`${item}_${belongMarketClassifyNames[index]}`);
      });
      const row = {
        mobile: data.mobile,
        remark: data.remark,
        orgNo: orgNoClassifyNames
      };
      EditUser({ row }).then(async form => {
        let params = {};
        let nos = [],
          names = [];
        form.orgNo.forEach(item => {
          nos.push(item.split("_")[0]);
          names.push(item.split("_")[1]);
        });
        params.orgNo = nos.join(",");
        params.belongMarketClassifyName = names.join(",");
        params.id = data.id;
        params.remark = form.remark;
        params.mobile = form.mobile;
        loading.value = true;
        const res = await flowCenter.editIdentityUser(params);
        loading.value = false;
        if (res.status) {
          Message.success("编辑成功");
          search(true);
        }
      });
    }
    function activeOrDisabled(type, row) {
      const tips =
        type == "toDisable"
          ? "失效后，该账号在欧派应用不可用。确定失效吗？"
          : "激活后，该账号将可使用欧派开放给外部人员的应用。确定激活吗？";
      MessageBox.confirm(tips, "系统提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(async () => {
          loading.value = true;
          const res = await flowCenter[
            type == "toDisable" ? "toDisableUser" : "toActivateUser"
          ]({
            id: row.id,
            mobile: row.mobile
          });
          loading.value = false;
          if (res.status) {
            Message.success("操作成功");
            search(true);
          }
        })
        .catch(() => {});
    }
    async function exportInfoList() {
      loading.value = true;
      const params = {
        ...searchParams.value,
        ...pageParams.value
      };
      Object.keys(params).forEach(key => {
        if (params[key] === null || params[key] === "") {
          delete params[key];
        }
      });
      const res = await flowCenter.exportIdentityUser(params);
      // 获取当前年月日 yyyy-MM-dd
      const currentTime = new Date().getTime();
      const dateStr = elementDate.format(currentTime, "yyyy-MM-dd");
      downloadFile(res, `外部安装工管理${dateStr}.xlsx`);
      loading.value = false;
    }
    search();
    return {
      searchParams,
      paramsConfig,
      tableData,
      tableHeader,
      pageParams,
      loading,

      search,
      handleOperate,
      exportInfoList
    };
  }
});
</script>

<style lang="scss" scoped></style>
