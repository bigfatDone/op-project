<template>
  <div v-loading.fullscreen.lock="fullscreenLoading" class="eleDeliver">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item label="所属事业部">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :updateClassify="updateClassify"
            />
          </el-form-item>
          <el-form-item label="电子签类型">
            <el-select v-model="formParams.type" placeholder="全部">
              <el-option
                v-for="item in eleTemplateTypeList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="发布状态">
            <el-select v-model="formParams.status" placeholder="全部" clearable>
              <el-option
                v-for="item in deliverStatusList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="流程状态">
            <el-select
              v-model="formParams.wfStatus"
              placeholder="全部"
              clearable
            >
              <el-option
                v-for="item in deliverFlowStatusList"
                v-if="!item.noShow"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="发布时间">
            <el-date-picker
              value-format="timestamp"
              v-model="formParams.publishDt"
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
              placeholder="电子签发布ID/电子签发布名称关键字"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button
              type="primary"
              v-if="hasPermission('exportEleDeliverManage')"
              @click="exportEleDeliver"
              >导出</el-button
            >
            <el-button
              v-if="hasPermission('createEleDeliverManage')"
              type="primary"
              icon="el-icon-plus"
              @click="createEleDeliver"
              >发布电子签</el-button
            >
          </el-form-item>
          <el-form-item>
            <span style="color: red">
              温馨提示:从没发过电子签的人员请联系黄华主管开通账号才能发送,否则发送也会失败
            </span>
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
              <span v-if="column.type === 'receiveRange'">
                <el-tooltip class="item" effect="dark" placement="top">
                  <div slot="content">
                    <el-tag
                      v-for="item in getReceiveRange(scope.row[column.key])"
                      class="elTag"
                      >{{ item }}</el-tag
                    >
                  </div>
                  <div>
                    <el-tag
                      v-for="item in getReceiveRange(scope.row[column.key])"
                      class="elTag"
                      >{{ item }}</el-tag
                    >
                    <span></span>
                  </div>
                </el-tooltip>
              </span>
              <span :class="column.className" v-else>{{
                scope.row[column.key]
              }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" width="200">
            <template slot-scope="scope">
              <el-button
                v-if="
                  scope.row.status === '草稿中' &&
                    hasPermission('editEleDeliverManage')
                "
                type="text"
                @click="editEleDeliver(scope.row, 'editEleDeliver')"
                >编辑</el-button
              >
              <el-button
                v-if="hasPermission('viewEleDeliverManage')"
                type="text"
                @click="editEleDeliver(scope.row, 'viewEleDeliver')"
                >详情</el-button
              >
              <el-button
                v-if="
                  scope.row.status === '草稿中' &&
                    hasPermission('deleteEleDeliverManage')
                "
                type="text"
                @click="deleteEleDeliver(scope.row)"
                >删除</el-button
              >
              <el-button
                v-if="scope.row.status === '已发布'"
                type="text"
                @click="toSignFilesDetail(scope.row)"
                >签署明细</el-button
              >
              <el-button
                v-if="scope.row.wfCurAssigneesId === user.userId"
                type="text"
                @click="handleEleDeliver(scope.row)"
                >处理</el-button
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
  </div>
</template>

<script>
import { defineComponent, ref, getCurrentInstance, computed } from "vue-demi";
import classifySelector from "@/views/electronicSignature/components/classifySelector";
import projectMixins from "../mixins/index";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import electronicSignature from "@/api/electronicSignature";
import { saveAs } from "file-saver";
import moment from "moment";
import Permission from "@/mixins/permission";
import { Message } from "element-ui";

export default defineComponent({
  name: "eleDeliver",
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
      wfStatus: "",
      publishDt: "",
      pubStartDt: "",
      pubEndDt: "",
      keyword: "",
      pageNo: 1,
      pageSize: 20,
      orderDescs: [
        {
          col: "last_update_dt",
          desc: true
        }
      ]
    });
    const tableData = ref([]);
    const total = ref(0);
    const tableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "电子签发布ID", key: "id", width: 150 },
      {
        name: "电子签发布名称",
        key: "name",
        width: 200,
        showTooltip: true
      },
      { name: "所属事业部", key: "belongMarketClassifyName", width: 140 },
      { name: "发布状态", key: "status", width: 100 },
      {
        name: "发布总数",
        key: "pubTotal",
        width: 100,
        className: "orangeColor"
      },
      {
        name: "发布成功数量",
        key: "pubSucess",
        width: 140,
        className: "orangeColor"
      },
      {
        name: "发布失败数量",
        key: "pubFail",
        width: 100,
        className: "orangeColor"
      },
      { name: "发布省份", key: "province", width: 140, showTooltip: true },
      { name: "发布品类", key: "category", width: 100, showTooltip: true },
      { name: "发布年份", key: "year", width: 100 },
      { name: "流程状态", key: "wfStatus", width: 100 },
      { name: "当前节点", key: "wfCurNode", width: 120 },
      { name: "当前节点处理人", key: "wfCurAssignees", width: 120 },
      { name: "电子签发布类型", key: "type", width: 120 },
      { name: "发布部门", key: "department", width: 120 },
      {
        name: "接收范围",
        key: "receiveRange",
        width: 140,
        type: "receiveRange"
      },
      { name: "发布人", key: "publisher", width: 140 },
      {
        name: "发布时间",
        key: "pubDt",
        width: 200
      },
      { name: "创建人", key: "creator", width: 140 },
      {
        name: "所属电子签模板ID",
        key: "tempBusinessKey",
        width: 150
      },
      {
        name: "所属电子签模板版本",
        key: "tempVersion",
        width: 150
      }
    ];
    const viewAuthority = ref(true);

    const changeClassify = () => {
      for (let key in formParams.value) {
        if (key === "pageNo") {
          formParams.value[key] = 1;
        } else if (
          !["pageSize", "belongMarketClassify", "orderDescs"].includes(key)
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
      if (ajaxParams.publishDt) {
        ajaxParams.pubStartDt = ajaxParams.publishDt[0];
        ajaxParams.pubEndDt = ajaxParams.publishDt[1] + 24 * 60 * 60 * 1000 - 1;
      }
      if (!ajaxParams.pubStartDt) {
        delete ajaxParams.pubStartDt;
      }
      if (!ajaxParams.pubEndDt) {
        delete ajaxParams.pubEndDt;
      }
      delete ajaxParams.publishDt;
      return ajaxParams;
    };
    const searchList = () => {
      if (!viewAuthority.value) {
        return;
      }
      fullscreenLoading.value = true;
      const ajaxParams = getAjaxParams();
      let ajaxFn = "getEleTemalatePubList";
      electronicSignature[ajaxFn](ajaxParams)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              if (item.status !== "PUBLISHED") {
                item.pubTotal = null;
                item.pubSucess = null;
                item.pubFail = null;
              }
              item.status = vm.proxy.getListName(
                vm.proxy.deliverStatusList,
                item.status,
                "value",
                "label"
              );
              item.type = vm.proxy.getListName(
                vm.proxy.templateTypeList,
                item.type,
                "value",
                "label"
              );
              item.wfStatus = vm.proxy.getListName(
                vm.proxy.deliverFlowStatusList,
                item.wfStatus,
                "value",
                "label"
              );
              if (item.pubDt) {
                item.pubDt = moment(item.pubDt).format("YYYY-MM-DD HH:mm:ss");
              }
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
    const editEleDeliver = (row, routerName) => {
      let queryObj = {
        businessId: row.id
      };
      if (routerName === "editEleDeliver") {
        queryObj.isDraft = true;
      }
      router.push({
        name: routerName,
        query: queryObj
      });
    };
    const handleEleDeliver = async row => {
      fullscreenLoading.value = true;
      const res = await getEleDeliverDetail(row);
      setTimeout(() => {
        fullscreenLoading.value = false;
        if (!res.wfCurAssigneesId) {
          Message("流程已处理！");
          searchList();
        } else if (res.wfCurAssigneesId !== user.userId) {
          Message("您不是该流程处理人！");
          row.wfCurAssigneesId = res.wfCurAssigneesId;
        } else if (res.wfTasksId && res.wfTasksId.includes(";")) {
          Message("流程已流转到事业部负责人会签节点，请到待办任务处理！");
        } else {
          editEleDeliver(res, "handleEleDeliver");
        }
      }, 500);
    };
    const getEleDeliverDetail = row => {
      return new Promise(resolve => {
        electronicSignature
          .getEleTemalatePubContract({ id: row.id })
          .then(res => {
            if (res.status) {
              resolve(res.data);
            }
          });
      });
    };
    const createEleDeliver = () => {
      router.push({
        name: "createEleDeliver"
      });
    };
    const getReceiveRange = data => {
      let receiveRangeList = [];
      if (data) {
        const currentData = JSON.parse(data);
        for (let key in currentData) {
          if (currentData[key].length) {
            currentData[key].forEach(item => {
              receiveRangeList.push(item.label || item.name || item.orgName);
            });
          }
        }
      }
      return receiveRangeList;
    };
    const deleteEleDeliver = row => {
      vm.proxy
        .$confirm(`确定删除"${row.name}"该条数据，删除后不可恢复？`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          fullscreenLoading.value = true;
          electronicSignature
            .deleteEleTemalatePub({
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
    const toSignFilesDetail = row => {
      router.push({
        name: "signFilesDetail",
        query: {
          id: row.id
        }
      });
    };
    const exportEleDeliver = () => {
      fullscreenLoading.value = true;
      const ajaxParams = getAjaxParams();
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      electronicSignature.reportEleTemalatePub(ajaxParams).then(res => {
        fullscreenLoading.value = false;
        const folderName = `电子签发布导出文档(${moment(
          new Date().getTime()
        ).format("YYYY-MM-DD")})`;
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          `${folderName}.xlsx`
        );
      });
    };
    return {
      fullscreenLoading,
      user,
      formParams,
      tableData,
      total,
      tableHeader,
      viewAuthority,
      changeClassify,
      updateClassify,
      searchList,
      editEleDeliver,
      handleEleDeliver,
      createEleDeliver,
      getReceiveRange,
      deleteEleDeliver,
      toSignFilesDetail,
      exportEleDeliver
    };
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (
        ["createEleDeliver", "editEleDeliver", "handleEleDeliver"].includes(
          from.name
        )
      ) {
        vm.searchList();
      }
    });
  }
});
</script>

<style lang="scss" scoped>
.eleDeliver {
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
