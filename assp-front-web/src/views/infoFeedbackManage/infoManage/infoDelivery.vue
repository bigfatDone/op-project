<template>
  <div v-loading.fullscreen.lock="fullscreenLoading" class="infoDelivery">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item label="所属事业部">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassifyId"
              :updateClassify="updateClassify"
              classifyType="infoManage"
            />
          </el-form-item>
          <el-form-item label="信息类型">
            <el-select
              v-model="formParams.infoType"
              placeholder="全部"
              clearable
            >
              <el-option
                v-for="item in classifyInfoTypeList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="发布状态">
            <el-select
              v-model="formParams.publishStatus"
              placeholder="全部"
              clearable
            >
              <el-option
                v-for="item in infoDeliveryStatusList"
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
          <el-form-item label="发布部门">
            <op-org-selector
              v-model="formParams.publishDepartmentId"
            ></op-org-selector>
          </el-form-item>
          <el-form-item label="发布时间">
            <el-date-picker
              value-format="timestamp"
              v-model="formParams.infoPublishDt"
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
              placeholder="请输入信息ID/信息名称关键字"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button
              v-if="hasPermission('infoDelivery_create')"
              type="primary"
              icon="el-icon-plus"
              @click="createInfoDelivery"
              >创建信息</el-button
            >
            <el-button
              type="primary"
              icon="el-icon-download"
              @click="exportList"
              >导出</el-button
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
          </op-column>
          <op-column fixed="right" label="操作" width="200">
            <template slot-scope="scope">
              <el-button
                type="text"
                v-if="scope.row.publishStatus === 'PUBLISHED'"
                @click="toInfoDetails(scope.row)"
                >信息明细</el-button
              >
              <el-button
                v-if="
                  scope.row.publishStatus === 'NOT_PUBLISH_YET' &&
                    hasPermission('infoDelivery_edit')
                "
                type="text"
                @click="editInfoDeliver(scope.row, 'editInfoDelivery')"
                >编辑</el-button
              >
              <el-button
                type="text"
                @click="editInfoDeliver(scope.row, 'viewInfoDelivery')"
                >详情</el-button
              >
              <el-button
                v-if="
                  scope.row.publishStatus === 'NOT_PUBLISH_YET' &&
                    hasPermission('infoDelivery_delete')
                "
                type="text"
                @click="deleteInfoDelivery(scope.row)"
                >删除</el-button
              >
              <el-button
                v-if="scope.row.wfCurAssigneesId === user.userId"
                type="text"
                @click="handleInfoDeliver(scope.row)"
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
import { defineComponent, ref, getCurrentInstance } from "vue-demi";
import classifySelector from "../components/classifySelector";
import projectMixins from "../mixins/index";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import { saveAs } from "file-saver";
import moment from "moment";
import Permission from "@/mixins/permission";
import { Message } from "element-ui";

export default defineComponent({
  name: "infoDelivery",
  mixins: [projectMixins, Permission],
  components: {
    classifySelector
  },
  watch: {
    "formParams.belongMarketClassifyId": {
      handler: function(val) {
        this.changeClassify();
        this.getClassifyInfoTypeList(val);
      }
    }
  },
  setup(props) {
    const vm = getCurrentInstance();
    const router = useRouter();
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const fullscreenLoading = ref(false);
    const formParams = ref({
      belongMarketClassifyId: "",
      infoType: "",
      publishStatus: "",
      publishDepartmentId: [],
      infoPublishDt: "",
      infoPublishBeginDt: "",
      infoPublishEndDt: "",
      keyword: "",
      wfStatus: "",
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
      { name: "信息ID", width: 150, key: "id" },
      { name: "信息名称", width: 150, key: "title", showTooltip: true },
      { name: "所属事业部", width: 150, key: "belongMarketClassifyName" },
      {
        name: "信息类型",
        width: 100,
        key: "infoType"
      },
      {
        name: "发布部门",
        width: 200,
        key: "publishDepartment",
        showTooltip: true
      },
      { name: "信息发布时间", width: 150, key: "infoPublishDt" },
      {
        name: "发布状态",
        width: 100,
        key: "publishStatus",
        template: (h, props) => {
          return h("span", {}, [
            projectMixins.data().infoDeliveryDic[props.row.publishStatus]
          ]);
        }
      },
      {
        name: "发布总数",
        width: 100,
        key: "deleted",
        template: (h, props) => {
          return h(
            "span",
            {
              class: {
                orangeColor: true
              }
            },
            [props.row.pubTotal]
          );
        }
      },
      {
        name: "发布成功数量",
        width: 100,
        key: "publishStatus1",
        template: (h, props) => {
          return h(
            "span",
            {
              class: {
                orangeColor: true
              }
            },
            [props.row.pubSucess]
          );
        }
      },
      {
        name: "发布失败数量",
        width: 100,
        key: "publishStatus2",
        template: (h, props) => {
          return h(
            "span",
            {
              class: {
                orangeColor: true
              }
            },
            [[props.row.pubFail]]
          );
        }
      },
      { name: "流程状态", key: "wfStatus", width: 100 },
      { name: "当前节点", key: "wfCurNode", width: 120 },
      { name: "当前节点处理人", key: "wfCurAssignees", width: 120 },
      { name: "更新人", width: 100, key: "lastUpdator" },
      { name: "更新时间", width: 150, key: "lastUpdateDt" },
      { name: "创建人", width: 100, key: "creator" },
      { name: "创建时间", width: 150, key: "createDt" }
    ];
    const viewAuthority = ref(true);

    const changeClassify = () => {
      for (let key in formParams.value) {
        if (key === "pageNo") {
          formParams.value[key] = 1;
        } else if (key === "publishDepartmentId") {
          formParams.value[key] = [];
        } else if (
          !["pageSize", "belongMarketClassifyId", "orderDescs"].includes(key)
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
      return new Promise(resolve => {
        const ajaxParams = Object.assign({}, formParams.value);
        if (ajaxParams.infoPublishDt) {
          ajaxParams.infoPublishBeginDt = ajaxParams.infoPublishDt[0];
          ajaxParams.infoPublishEndDt =
            ajaxParams.infoPublishDt[1] + 24 * 60 * 60 * 1000 - 1;
        }
        ajaxParams.publishDepartmentId = ajaxParams.publishDepartmentId.join(
          ","
        );
        delete ajaxParams.infoPublishDt;
        resolve(ajaxParams);
      });
    };
    const searchList = async () => {
      if (!viewAuthority.value) {
        return;
      }
      fullscreenLoading.value = true;
      const ajaxParams = await getAjaxParams();
      infoFeedbackManage
        .getInfoDeliveryList(ajaxParams)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              item.infoType = projectMixins.data().infoDeliveryDic[
                item.infoType
              ];
              if (item.infoPublishDt) {
                item.infoPublishDt = moment(item.infoPublishDt).format(
                  "YYYY-MM-DD HH:mm:ss"
                );
              }
              item.lastUpdateDt = moment(item.lastUpdateDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.createDt = moment(item.createDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.wfStatus = vm.proxy.getListName(
                vm.proxy.deliverFlowStatusList,
                item.wfStatus,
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
    const createInfoDelivery = () => {
      router.push({
        name: "createInfoDelivery"
      });
    };
    const getInfoExportTemplate = () => {
      infoFeedbackManage.getExportInfoTemplate().then(res => {
        saveAs(
          new Blob([res.data], { type: "application/octet-stream" }),
          "信息导入模板.xlsx"
        );
      });
    };
    const deleteInfoDelivery = row => {
      vm.proxy
        .$confirm("删除后该信息将无法再使用！", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          infoFeedbackManage.deleteInfoDelivery({ infoId: row.id }).then(() => {
            searchList();
          });
        });
    };
    const toInfoDetails = row => {
      router.push({
        name: "infoDetails",
        query: {
          infoId: row.id
        }
      });
    };
    const editInfoDeliver = (row, routerName) => {
      router.push({
        name: routerName,
        query: {
          businessId: row.id
        }
      });
    };
    const handleInfoDeliver = async row => {
      fullscreenLoading.value = true;
      const res = await getInfoDeliverDetail(row);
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
          editInfoDeliver(res, "handleInfoDeliver");
        }
      }, 500);
    };
    const getInfoDeliverDetail = row => {
      return new Promise(resolve => {
        infoFeedbackManage
          .getInfoDeliveryDetail({ infoId: row.id })
          .then(res => {
            if (res.status) {
              resolve(res.data);
            }
          });
      });
    };
    const exportList = async () => {
      const ajaxParams = await getAjaxParams();
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      delete ajaxParams.orderDescs;
      fullscreenLoading.value = true;
      infoFeedbackManage.exportInfoDeliveryList(ajaxParams).then(res => {
        fullscreenLoading.value = false;
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          `信息发布导出明细.xlsx`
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
      createInfoDelivery,
      getInfoExportTemplate,
      deleteInfoDelivery,
      toInfoDetails,
      handleInfoDeliver,
      editInfoDeliver,
      exportList
    };
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (
        [
          "createInfoDelivery",
          "editInfoDelivery",
          "handleInfoDeliver"
        ].includes(from.name)
      ) {
        vm.searchList();
      }
    });
  }
});
</script>

<style scoped>
.infoDelivery /deep/.orangeColor {
  color: #f59a23;
}
.infoDelivery /deep/ .greenColor {
  color: #02830f;
}
</style>
