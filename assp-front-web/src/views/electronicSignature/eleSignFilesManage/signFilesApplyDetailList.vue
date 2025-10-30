<template>
  <div v-loading.fullscreen.lock="fullscreenLoading" class="filesDeliver">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item label="所属事业部" v-if="!isMarket">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :updateClassify="updateClassify"
            />
          </el-form-item>
          <el-form-item label="资料类型" v-if="!isMarket">
            <el-select v-model="formParams.type" placeholder="全部" clearable>
              <el-option
                v-for="item in eleTemplateTypeList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="formParams.status" placeholder="全部" clearable>
              <el-option
                v-for="item in flowStatusOptions"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="当前节点" v-if="!isMarket">
            <el-select v-model="formParams.node" placeholder="全部" clearable>
              <el-option
                v-for="item in nodeList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="申请时间">
            <el-date-picker
              value-format="timestamp"
              v-model="formParams.startDt"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-input
              style="width: 200px"
              v-model="formParams.id"
              placeholder="请输入流程编号关键词"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-input
              style="width: 200px"
              v-model="formParams.keyword"
              placeholder="请输入标题关键词"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-input
              style="width: 200px"
              v-model="formParams.glqszlfbid"
              placeholder="请输入签署资料发布ID"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList()">搜索</el-button>
            <el-button
              v-if="hasPermission('signFilesApplyDetailExport')"
              type="primary"
              @click="exportFilesDeliver"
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
          <op-column fixed="right" label="操作" width="100">
            <template slot-scope="scope">
              <el-button
                type="text"
                @click="viewApplyDetail(scope.row, 'applyDetail')"
                >查看</el-button
              >
              <el-button
                type="text"
                v-if="canDealTask(scope.row)"
                @click="handleApplyDetail(scope.row)"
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
import {
  defineComponent,
  ref,
  getCurrentInstance,
  computed,
  onMounted
} from "vue-demi";
import classifySelector from "@/views/electronicSignature/components/classifySelector";
import projectMixins from "../mixins/index";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import electronicSignature from "@/api/electronicSignature";
import { saveAs } from "file-saver";
import moment from "moment";
import Permission from "@/mixins/permission";
import { Message } from "element-ui";
import flowCenter from "@/api/flowCenter";
import { getFlowCenterParams } from "@/helper";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import useUserInfo from "@/hooks/useUserInfo";
import { classifyMapType } from "@/views/subsidy/constract/applyClassifyMap";
import { downloadFile } from "@/helper/tool";

export default defineComponent({
  name: "filesDeliver",
  mixins: [projectMixins, Permission],
  components: {
    classifySelector
  },
  props: {
    detailId: {
      type: String,
      default: ""
    }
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
    const { userId } = useUserInfo();
    const fullscreenLoading = ref(false);
    const formParams = ref({
      belongMarketClassify: "",
      type: "",
      status: "",
      wfStatus: "",
      startDt: "",
      keyword: "",
      pageNo: 1,
      pageSize: 20,
      glqszlfbid: "",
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
      { name: "流程编号", key: "id", width: 150 },
      {
        name: "标题",
        key: "name",
        width: 200,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary",
                size: "small"
              },
              style: {
                fontSize: "12px"
              },
              on: {
                click: () => {
                  viewApplyDetail(props.row, "applyDetail");
                }
              }
            },
            [props.row.name]
          );
        }
      },
      { name: "商场组织编码", key: "dyfo_elec_data_apply.zzbm", width: 140 },
      { name: "商场名称", key: "dyfo_elec_data_apply.scmc", width: 140 },
      {
        name: "所属事业部",
        key: "dyfo_elec_data_apply.scsssyxmc",
        width: 140
      },
      { name: "所属线别", key: "dyfo_elec_data_apply.ssxb", width: 140 },
      { name: "市场级别", key: "dyfo_elec_data_apply.scjb", width: 140 },
      { name: "所属经销部", key: "dyfo_elec_data_apply.ssjxb", width: 140 },
      {
        name: "资料类型",
        key: "dyfo_elec_data_apply.zllx",
        width: 100,
        format: {
          type: "DICT",
          enumFormat: projectMixins.data().eleTemplateTypeList.map(x => {
            return {
              key: x.value,
              value: x.label
            };
          })
        },
        template: (h, props) => {
          const obj = projectMixins
            .data()
            .eleTemplateTypeList.find(
              x => x.value === props.row.dyfo_elec_data_apply.zllx
            );
          return obj && obj.label;
        }
      },
      {
        name: "状态",
        key: "status",
        width: 100,
        template: (h, props) => {
          return FLOW_CENTER_STATUS[props.row.status];
        }
      },
      { name: "当前节点", key: "groupTaskAliasName", width: 100 },
      { name: "当前处理人", key: "groupUserName", width: 140 },
      {
        name: "关联资料发布名称",
        key: "dyfo_elec_data_apply.glqszlfbmc",
        width: 140
      },
      {
        name: "关联资料发布ID",
        key: "dyfo_elec_data_apply.glqszlfbid",
        width: 140
      },
      {
        name: "申请时间",
        key: "startTime",
        width: 200,
        type: "date"
      }
    ];
    const classifyList = ref([]);
    const flowStatusOptions = Object.keys(FLOW_CENTER_STATUS).map(key => {
      return {
        label: FLOW_CENTER_STATUS[key],
        value: key
      };
    });
    const modelKey = ref("ZLSJSQ");
    const isMarket = computed(() => {
      return route.name === "marketSignFilesDeliver";
    });
    // asspELeSignMarketAdmin\asspAdmin\asspdianziqianAdmin\asspelectronicvisabusinesslineadmin\asspelectronicvisaDepartmentAdmin
    const isAsspELeSignMarketAdmin = computed(() => {
      let isAsspELeSignMarketAdmin = false;
      const roleList = user.authorities;
      if (
        roleList.some(val => val.authority === "asspAdmin") ||
        roleList.some(val => val.authority === "asspdianziqianAdmin") ||
        roleList.some(
          val => val.authority === "asspelectronicvisabusinesslineadmin"
        ) ||
        roleList.some(
          val => val.authority === "asspelectronicvisaDepartmentAdmin"
        )
      ) {
        isAsspELeSignMarketAdmin = false;
      } else if (
        roleList.some(val => val.authority === "asspELeSignMarketAdmin")
      ) {
        isAsspELeSignMarketAdmin = true;
      }
      return isAsspELeSignMarketAdmin;
    });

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
      classifyList.value = marketClassify;
      // 非超管监听事业线会促发查询
      if (isDefaultShow) {
        searchList();
      }
    };
    const getAjaxParams = () => {
      let ajaxParams = {
        in: {}
      };
      if (formParams.value.belongMarketClassify) {
        ajaxParams.scsssyx = formParams.value.belongMarketClassify;
      }
      if (formParams.value.type) {
        ajaxParams.zllx = formParams.value.type;
      }
      if (formParams.value.glqszlfbid) {
        ajaxParams.glqszlfbid = formParams.value.glqszlfbid;
      }

      ajaxParams.eq = {};

      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          modelKey: {
            value: [modelKey.value],
            queryType: "IN"
          }
        },
        formTableParam: [
          getFlowCenterParams("dyfo_elec_data_apply", ajaxParams)
        ]
      };
      if (formParams.value.status) {
        params.processInstanceParam.status = {
          value: [formParams.value.status],
          queryType: "EQ"
        };
      } else {
        params.processInstanceParam.status = {
          value: Object.keys(FLOW_CENTER_STATUS).map(key => key),
          queryType: "IN"
        };
      }
      if (formParams.value.startDt && formParams.value.startDt.length == 2) {
        params.processInstanceParam.startTime = {
          value: [
            formParams.value.startDt[0],
            formParams.value.startDt[1] + 24 * 60 * 60 * 1000 - 1
          ],
          queryType: "BETWEEN"
        };
      }
      if (formParams.value.node) {
        params.processInstanceParam.groupNodeId = {
          value: [formParams.value.node],
          queryType: "EQ"
        };
      }
      if (formParams.value.id) {
        params.processInstanceParam.id = {
          value: [formParams.value.id],
          queryType: "EQ"
        };
      }
      if (formParams.value.keyword) {
        params.processInstanceParam.name = {
          value: [formParams.value.keyword],
          queryType: "LIKE"
        };
      }
      if (isMarket.value) {
        params.processInstanceParam.starterUserId = {
          value: [userId.value],
          queryType: "EQ"
        };
      }
      params.pageSize = formParams.value.pageSize;
      params.pageNo = formParams.value.pageNo;
      return params;
    };
    const searchList = async () => {
      fullscreenLoading.value = true;
      const ajaxParams = getAjaxParams();
      if (isMarket.value) {
        localStorage.setItem(
          "signFilesApplyDetailListParams",
          JSON.stringify(formParams.value)
        );
      }
      let res = {};
      if (isAsspELeSignMarketAdmin.value) {
        res = await electronicSignature.getApplicationList(ajaxParams);
      } else {
        res = await flowCenter.getFlowInstListByEs(ajaxParams);
      }
      fullscreenLoading.value = false;
      if (res.status) {
        tableData.value = res.data.records;
        total.value = res.data.total;
      }
    };
    const viewApplyDetail = (row, routerName) => {
      router.push({
        name: routerName,
        query: {
          instId: row.id
        },
        params: {
          category: modelKey.value
        }
      });
    };
    const canDealTask = row => {
      if (row.finished) {
        return false;
      }
      const ids = row.groupTaskId.split(";");
      if (ids.length > 1) {
        return false;
      }
      if (row.groupUserId) {
        const hasCurrentTaskUserId = row.groupUserId.indexOf(userId.value) > -1;
        return hasCurrentTaskUserId;
      } else {
        return false;
      }
    };
    const handleApplyDetail = row => {
      const ids = row.groupTaskId.split(";");
      if (ids.length > 1) {
        Message.warning("该明细同时存在多个任务，请到代办任务处理");
      } else {
        router.push({
          name: "flowTask",
          query: {
            taskId: row.groupTaskId,
            instId: row.id
          },
          params: {
            category: modelKey.value
          }
        });
      }
    };
    const getFilesDeliverDetail = row => {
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
    const createFilesDeliver = () => {
      router.push({
        name: "signFilesDeliverCreate"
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
    const deleteFilesDeliver = row => {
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
    const exportFilesDeliver = async () => {
      fullscreenLoading.value = true;
      let params = getAjaxParams();
      delete params.pageNo;
      delete params.pageSize;
      params.exportFileName = "资料申请明细";
      let copyTableHeader = JSON.parse(JSON.stringify(tableHeader));
      copyTableHeader.shift();
      copyTableHeader = copyTableHeader.map(x => {
        return {
          headerName: x.name,
          field: x.key,
          width: x.width,
          type: x.type,
          format: x.format
        };
      });
      params.exportSheets = [
        {
          sheetName: "资料申请明细",
          headers: copyTableHeader
        }
      ];
      flowCenter.exportInstListV2NoAuth(params).then(res => {
        downloadFile(res, `资料申请明细.xlsx`);
        fullscreenLoading.value = false;
      });
    };
    onMounted(() => {
      if (route.query.id) {
        formParams.value.glqszlfbid = route.query.id;
      }
      if (props.detailId) {
        formParams.value.glqszlfbid = props.detailId;
      }
      if (
        isMarket.value &&
        localStorage.getItem("signFilesApplyDetailListParams")
      ) {
        formParams.value = JSON.parse(
          localStorage.getItem("signFilesApplyDetailListParams")
        );
        searchList();
      } else if (isMarket.value) {
        searchList();
      }
    });
    return {
      fullscreenLoading,
      user,
      formParams,
      tableData,
      total,
      tableHeader,
      flowStatusOptions,
      isMarket,
      changeClassify,
      updateClassify,
      searchList,
      handleApplyDetail,
      canDealTask,
      viewApplyDetail,
      createFilesDeliver,
      getReceiveRange,
      deleteFilesDeliver,
      toSignFilesDetail,
      exportFilesDeliver
    };
  }
});
</script>

<style lang="scss" scoped>
.filesDeliver {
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
