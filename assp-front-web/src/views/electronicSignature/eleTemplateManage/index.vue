<template>
  <div v-loading.fullscreen.lock="fullscreenLoading" class="eleTemplate">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item :label="isGroup ? '可用事业部' : '所属事业部'">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :updateClassify="updateClassify"
            />
          </el-form-item>
          <el-form-item label="模板类型">
            <el-select v-model="formParams.type" placeholder="全部" clearable>
              <el-option
                v-for="item in templateTypeList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="formParams.status" placeholder="全部" clearable>
              <el-option
                v-for="item in statusList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="更新时间">
            <el-date-picker
              value-format="timestamp"
              v-model="formParams.lastUpdateDt"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-input
              style="width: 300px"
              v-model="formParams.keyword"
              placeholder="请输入电子签模板ID/电子签模板名称关键字"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button
              v-if="hasPermission(`${$route.name}Create`)"
              icon="el-icon-plus"
              type="primary"
              @click="createEleTemplate"
              >创建电子签模板</el-button
            >
          </el-form-item>
        </el-form>
        <op-table :data="tableData">
          <op-column
            v-for="column in tableHeader"
            :key="column.key"
            :type="column.type"
            :width="column.width"
            :template="column.template"
            :min-width="column.minWidth"
            :label="column.name"
            :prop="column.key"
            :showTooltip="column.showTooltip"
          >
            <template slot-scope="scope">
              <span>{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" width="240">
            <template slot-scope="scope">
              <el-button
                v-if="hasPermission(`${$route.name}Edit`)"
                type="text"
                @click="editEleTemplate(scope.row)"
                >编辑</el-button
              >
              <el-button
                v-if="isGroup"
                type="text"
                @click="viewEleTemplate(scope.row)"
                >查看</el-button
              >
              <el-button
                v-if="
                  ['已启用'].includes(scope.row.status) &&
                    hasPermission(`${$route.name}Disable`)
                "
                type="text"
                @click="handleEleTemplateStatus(scope.row)"
                >禁用</el-button
              >
              <el-button
                v-if="
                  ['已禁用'].includes(scope.row.status) &&
                    hasPermission(`${$route.name}Activate`)
                "
                type="text"
                @click="handleEleTemplateStatus(scope.row)"
                >启用</el-button
              >
              <el-button
                v-if="isGroup && ['已启用', '已禁用'].includes(scope.row.status) && hasPermission(`${$route.name}Copy`)"
                type="text"
                @click="copyEleTemplate(scope.row)"
                >复制模板</el-button
              >
              <el-button
                v-if="
                  scope.row.status === '草稿中' &&
                    hasPermission(`${$route.name}Delete`)
                "
                type="text"
                @click="deleteInfoDetail(scope.row)"
                >删除</el-button
              >
              <el-button
                v-if="scope.row.status !== '草稿中'"
                type="text"
                @click="handleHistory(scope.row)"
                >历史版本</el-button
              >
            </template>
          </op-column>
        </op-table>
      </el-main>
      <el-footer>
        <el-pagination
          @size-change="searchList()"
          @current-change="searchList()"
          :current-page.sync="formParams.pageNo"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :page-size.sync="formParams.pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        ></el-pagination>
      </el-footer>
    </el-container>
    <el-dialog title="历史版本" :visible.sync="historyDialog" width="700px">
      <op-table :data="eleTemalateHisList" :maxHeight="400">
        <op-column
          v-for="column in eleTemalateHisTableHeader"
          :key="column.key"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :showTooltip="column.showTooltip"
        >
          <template slot-scope="scope">
            <span>{{ scope.row[column.key] }}</span>
          </template>
        </op-column>
        <op-column fixed="right" label="操作" width="80">
          <template slot-scope="scope">
            <el-button type="text" @click="viewEleTemplate(scope.row)"
              >查看</el-button
            >
          </template>
        </op-column>
      </op-table>
      <el-pagination
        style="float: right"
        @size-change="handleHistory()"
        @current-change="handleHistory()"
        :current-page.sync="eleTemalateHisParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="eleTemalateHisParams.pageSize"
        :total="eleTemalateHisListTotal"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
      <span slot="footer" class="dialog-footer">
        <el-button @click="historyDialog = false">取 消</el-button>
        <el-button type="primary" @click="historyDialog = false"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, getCurrentInstance, computed } from "vue-demi";
import classifySelector from "@/views/electronicSignature/components/classifySelector";
import projectMixins from "../mixins/index";
import Permission from "@/mixins/permission";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import electronicSignature from "@/api/electronicSignature";
import moment from "moment";
import { Message } from "element-ui";

export default defineComponent({
  name: "eleTemplate",
  mixins: [projectMixins, Permission],
  components: {
    classifySelector
  },
  watch: {
    "formParams.belongMarketClassify": {
      handler: function(val) {
        this.changeClassify();
      }
    }
  },
  setup(props) {
    const vm = getCurrentInstance();
    const router = useRouter();
    const route = useRoute();
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const fullscreenLoading = ref(false);
    const formParams = ref({
      belongMarketClassify: "",
      type: "",
      status: "",
      lastUpdateDt: "",
      lastUpdateDtStart: "",
      lastUpdateDtEnd: "",
      keyword: "",
      pageNo: 1,
      pageSize: 20,
      groupType: "NOT_GROUP",
      orderDescs: [
        {
          col: "last_update_dt",
          desc: true
        }
      ]
    });
    const tableData = ref([]);
    const total = ref(0);
    const copyTableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "电子签模板ID", key: "businessKey", width: 150 },
      {
        name: "电子签模板名称",
        key: "name",
        minWidth: 200,
        showTooltip: true
      },
      { name: "所属事业部", key: "belongMarketClassifyName", width: 150, showTooltip: true },
      { name: "模板类型", key: "type", width: 120 },
      { name: "状态", key: "status", width: 100 },
      { name: "版本号", key: "version", width: 120 },
      {
        name: "更新时间",
        key: "lastUpdateDt",
        width: 140
      },
      {
        name: "更新人",
        key: "lastUpdator",
        width: 100
      },
      {
        name: "创建时间",
        key: "busCreateDt",
        width: 140
      },
      {
        name: "创建人",
        key: "busCreator",
        width: 100
      }
    ];
    const viewAuthority = ref(true);
    const eleTemalateHisList = ref([]);
    const eleTemalateHisListTotal = ref(0);
    const eleTemalateHisParams = ref({
      businessKey: "",
      pageNo: 1,
      pageSize: 10
    });
    const eleTemalateHisTableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "模板名称", key: "name", showTooltip: true },
      { name: "版本号", key: "version", width: 120 },
      { name: "更新时间", key: "lastUpdateDt", width: 140 }
    ];
    const historyDialog = ref(false);
    const isGroup = computed(() => {
      return route.name === "groupEleTemplateManage";
    });
    const tableHeader = computed(() => {
      let header = copyTableHeader;
      if (isGroup.value) {
        header.forEach(item => {
          if (item.key === "belongMarketClassifyName") {
            item.name = "可用事业部";
          }
        });
      }
      return header;
    });
    const changeClassify = () => {
      for (let key in formParams.value) {
        if (key === "pageNo") {
          formParams.value[key] = 1;
        } else if (
          !["pageSize", "belongMarketClassify", "orderDescs", "groupType"].includes(key)
        ) {
          formParams.value[key] = "";
        }
      }
      searchList();
    };
    const updateClassify = (marketClassify, userType, isDefaultShow) => {
      if (!marketClassify.length) {
        viewAuthority.value = false;
        return;
      }
      // 非超管监听事业线会促发查询
      if (isDefaultShow) {
        searchList();
      }
    };
    const getAjaxParams = () => {
      const ajaxParams = Object.assign({}, formParams.value);
      if (ajaxParams.lastUpdateDt) {
        ajaxParams.lastUpdateDtStart = ajaxParams.lastUpdateDt[0];
        ajaxParams.lastUpdateDtEnd =
          ajaxParams.lastUpdateDt[1] + 24 * 60 * 60 * 1000 - 1;
      }
      if (!ajaxParams.lastUpdateDtStart) {
        delete ajaxParams.lastUpdateDtStart;
      }
      if (!ajaxParams.lastUpdateDtEnd) {
        delete ajaxParams.lastUpdateDtEnd;
      }
      delete ajaxParams.lastUpdateDt;
      return ajaxParams;
    };
    const searchList = () => {
      if (!viewAuthority.value) {
        return;
      }
      fullscreenLoading.value = true;
      const ajaxParams = getAjaxParams();
      let ajaxFn = "getEleTemalateList";
      if (isGroup.value) {
        ajaxFn = "getGroupEleTemalateList";
        delete ajaxParams.groupType;
      }
      electronicSignature[ajaxFn](ajaxParams)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              item.createDt = moment(item.createDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.busCreateDt = moment(item.busCreateDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.lastUpdateDt = moment(item.lastUpdateDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.type = vm.proxy.getListName(
                vm.proxy.templateTypeList,
                item.type,
                "value",
                "label"
              );
              item.status = vm.proxy.getListName(
                vm.proxy.statusList,
                item.status,
                "value",
                "label"
              );
            });
            tableData.value = res.data.records;
            total.value = res.data.total;
          }
        })
        .finally(() => {
          fullscreenLoading.value = false;
        })
        .catch(() => {
          fullscreenLoading.value = false;
        });
    };
    const editEleTemplate = row => {
      router.push({
        name: isGroup.value ? "editGroupEleTemplate" : "editEleTemplate",
        query: {
          id: row.id
        }
      });
    };
    const viewEleTemplate = row => {
      historyDialog.value = false;
      router.push({
        name: isGroup.value ? "viewGroupEleTemplate" : "viewEleTemplate",
        query: {
          id: row.id
        }
      });
    };
    const deleteInfoDetail = row => {
      vm.proxy
        .$confirm(`删除后"${row.name}"将无法恢复，请确认是否要删除？`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          fullscreenLoading.value = true;
          let ajaxFn = "deleteEleTemalate";
          if (isGroup.value) {
            ajaxFn = "deleteGroupEleTemalate";
          }
          electronicSignature[ajaxFn]({
              id: row.id
            })
            .then(res => {
              fullscreenLoading.value = false;
              if (res.status) {
                Message.success(`您已成功删除“${row.name}”！`);
                searchList();
              }
            });
        });
    };
    const createEleTemplate = () => {
      let routerName = isGroup.value
        ? "createGroupEleTemplate"
        : "createEleTemplate";
      router.push({
        name: routerName
      });
    };
    const handleHistory = row => {
      fullscreenLoading.value = true;
      eleTemalateHisParams.value.businessKey = row.businessKey;
      let ajaxFn = "getEleTemalateHisList"; 
      if (isGroup.value) {
        ajaxFn = "getGroupEleTemalateHisList";
      }
      electronicSignature[ajaxFn](eleTemalateHisParams.value)
        .then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            res.data.records.forEach(item => {
              item.lastUpdateDt = moment(item.lastUpdateDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
            });
            eleTemalateHisList.value = res.data.records;
            eleTemalateHisListTotal.value = res.data.total;
            historyDialog.value = true;
          }
        });
    };
    const handleEleTemplateStatus = row => {
      let statusMsg = "是否需要禁用该条模板，禁用后不可使用！";
      let isDisable = row.status === "已禁用";
      if (isDisable) {
        statusMsg = "是否需要启动该条模板，启用后可进行使用！";
      }
      vm.proxy
        .$confirm(`${statusMsg}`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          fullscreenLoading.value = true;
          let ajaxFn = "changeStatusEleTemalate";
          if (isGroup.value) {
            ajaxFn = "changeStatusGroupEleTemalate";
          }
          electronicSignature[ajaxFn]({
              id: row.id,
              status: isDisable ? "ACTIVATED" : "DISABLE"
            })
            .then(res => {
              if (res.status) {
                fullscreenLoading.value = false;
                Message.success(
                  `您已成功${isDisable ? "启用" : "禁用"}该模板！`
                );
                if (isDisable) {
                  row.status = vm.proxy.getListName(
                    vm.proxy.statusList,
                    "ACTIVATED",
                    "value",
                    "label"
                  );
                } else {
                  row.status = vm.proxy.getListName(
                    vm.proxy.statusList,
                    "DISABLE",
                    "value",
                    "label"
                  );
                }
              }
            });
        });
    };
    const copyEleTemplate = row => {
      router.push({
        name: "copyGroupEleTemplate",
        query: {
          id: row.id
        }
      });
    };
    return {
      fullscreenLoading,
      formParams,
      tableData,
      total,
      tableHeader,
      viewAuthority,
      eleTemalateHisList,
      eleTemalateHisListTotal,
      eleTemalateHisParams,
      eleTemalateHisTableHeader,
      historyDialog,
      isGroup,
      changeClassify,
      updateClassify,
      searchList,
      editEleTemplate,
      viewEleTemplate,
      deleteInfoDetail,
      createEleTemplate,
      handleHistory,
      handleEleTemplateStatus,
      copyEleTemplate
    };
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (
        [
          "createEleTemplate",
          "createGroupEleTemplate",
          "editEleTemplate",
          "editGroupEleTemplate",
          "copyGroupEleTemplate",
          "eleTemplateManage",
          "groupEleTemplateManage"
        ].includes(from.name)
      ) {
        vm.searchList();
      }
    });
  }
});
</script>

<style lang="scss" scoped>
.eleTemplate {
  .orangeColor {
    color: #f59a23;
  }
  .greenColor {
    color: #02830f;
  }
  .elTag {
    margin-right: 5px;
  }
}
</style>
