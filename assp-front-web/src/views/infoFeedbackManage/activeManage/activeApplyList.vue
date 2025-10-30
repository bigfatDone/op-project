<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container>
      <el-main>
        <el-form
          class="searchForm"
          ref="form"
          label-width="100px"
          :inline="true"
        >
          <el-form-item label="所属事业部：">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :updateClassify="updateClassify"
            />
          </el-form-item>
          <el-form-item label="活动类型：">
            <el-select
              v-model="formParams.activityType"
              placeholder="全部"
              clearable
            >
              <el-option label="征订" :value="1" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态：">
            <el-select
              v-model="formParams.currTaskStatus"
              placeholder="全部"
              clearable
            >
              <el-option
                v-for="item in activeApplyStatusList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="当前节点：">
            <el-select
              v-model="formParams.taskType"
              placeholder="全部"
              clearable
              :disabled="!nodeList || !nodeList.length"
            >
              <el-option
                v-for="item in nodeList"
                :label="item.name"
                :value="item.name"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="申请时间：">
            <el-date-picker
              v-model="formParams.datetime"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始日期"
              value-format="timestamp"
              end-placeholder="结束日期"
              placement="bottom-start"
            >
            </el-date-picker>
            <el-input
              style="width: 300px;padding-left: 15px;"
              v-model="formParams.searchKey"
              placeholder="请输入流程编号/标题/商场名称等关键词"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onSearch">搜索</el-button>
            <el-button type="primary" icon="el-icon-plus" @click="exportExcel"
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
            :align="column.align"
          >
            <template slot-scope="scope">
              <span>{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" width="140">
            <template slot-scope="scope">
              <el-button type="text" @click="toDetail(scope.row)"
                >查看</el-button
              >
            </template>
          </op-column>
        </op-table>
      </el-main>
      <el-footer>
        <el-pagination
          @size-change="getData"
          @current-change="getData"
          :current-page.sync="formParams.pageNo"
          :page-sizes="[15, 30, 50, 100, 200, 300]"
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
  reactive,
  watch,
  getCurrentInstance
} from "vue-demi";
import classifySelector from "../components/classifySelector";
import projectMixins from "../mixins/index";
import req from "@/request";
import { Message } from "element-ui";
import dayjs from "dayjs";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import moment from "moment";
const infoFeedback = req.getContext().infoFeedback;

export default defineComponent({
  name: "activeApplyDetails",
  mixins: [projectMixins],
  components: {
    classifySelector
  },
  setup() {
    const vm = getCurrentInstance();
    const fullscreenLoading = ref(false);
    let formParams = reactive({
      belongMarketClassify: "",
      activityType: "",
      taskType: "",
      currTaskStatus: "",
      startDt: "",
      endDt: "",
      activityId: "",
      searchKey: "",
      datetime: "",
      pageNo: 1,
      pageSize: 15
    });
    const tableData = ref([]);
    const total = ref(0);
    const tableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "流程编号", width: 180, key: "workflowId" },
      { name: "标题", width: 380, key: "title", align: "left" },
      { name: "商场组织编码", width: 100, key: "orgNo" },
      { name: "商场名称", width: 200, key: "orgName" },
      { name: "所属事业部", width: 140, key: "belongMarketClassifyName" },
      { name: "所属线别", width: 120, key: "lineName" },
      { name: "市场级别", width: 120, key: "marketRank" },
      { name: "所属经销商部", width: 120, key: "salesName" },
      { name: "状态", width: 100, key: "currTaskStatusName" },
      { name: "当前节点", width: 120, key: "taskType" },
      { name: "当前处理人", width: 120, key: "currUserName" },
      { name: "关联活动", width: 200, key: "activityName" },
      { name: "申请时间", width: 150, key: "createDt" }
    ];
    const route = useRoute();
    const viewAuthority = ref(true);

    const updateClassify = (marketClassify, userType, isDefaultShow) => {
      if (!marketClassify.length) {
        viewAuthority.value = false;
        return;
      }
      // 非超管监听事业线会促发查询
      if (isDefaultShow) {
        getData();
      }
    };
    const getData = async () => {
      if (!viewAuthority.value) {
        return;
      }
      if (route.query && route.query.id) {
        formParams.activityId = route.query.id;
      }
      const _formParams = Object.assign(formParams, {});
      if (_formParams.datetime) {
        _formParams.startDt = _formParams.datetime[0];
        _formParams.endDt = _formParams.datetime[1];
      } else {
        _formParams.startDt = "";
        _formParams.endDt = "";
      }
      fullscreenLoading.value = true;
      const resp = await req
        .post(infoFeedback + "/activityInstance/page", _formParams)
        .then(res => res.data)
        .catch(e => e)
        .finally(() => {
          fullscreenLoading.value = false;
        });
      if (resp && resp.status) {
        resp.data.records.forEach(item => {
          item.createDt = moment(item.createDt).format("YYYY-MM-DD HH:mm:ss");
        });
        tableData.value = resp.data.records;
        total.value = resp.data.total;
      }
    };

    function onSearch() {
      formParams.activityId = "";
      getData();
    }
    async function deleteActiveById(row) {
      if (!row || !row.id) return Message.warning("活动信息异常，请稍后再试！");
      const resp = await req.post(
        `${infoFeedback}/activity/delete?id=${row.id}`
      );
      if (!resp.status) {
        return Message.error(resp.message || "删除失败，请稍后再试！");
      }
      Message.success("删除成功！");
      getData();
    }

    // 获取当前关联节点列表
    const nodeList = ref([]);
    // 分别监听所属事业部、活动类型
    watch(
      () => formParams.belongMarketClassify && formParams.activityType,
      function(_) {
        if (formParams.belongMarketClassify && formParams.activityType) {
          activityInstanceWorkflowRelaList();
        } else {
          nodeList.value = [];
          formParams.taskType = "";
        }
      },
      { deep: true, immediate: true }
    );
    watch(
      () => formParams.belongMarketClassify,
      function(_) {
        changeClassify();
      }
    );
    function changeClassify() {
      for (let key in formParams) {
        if (key === "pageNo") {
          formParams[key] = 1;
        } else if (
          !["pageSize", "belongMarketClassify", "orderDescs"].includes(key)
        ) {
          formParams[key] = "";
        }
      }
      getData();
    }
    async function activityInstanceWorkflowRelaList() {
      const resp = await req
        .post(`${infoFeedback}/activityInstanceWorkflowRela/list`)
        .then(res => {
          if (res.data && res.data.data && res.data.data.length) {
            res.data.data = res.data.data[0];
            return res.data;
          }
          return null;
        })
        .catch(e => e.data);
      if (resp && resp.status) {
        getMasterVersionProcessActivity(resp.data.flowKey);
      }
    }
    async function getMasterVersionProcessActivity(modelKey) {
      const resp = await req
        .get(
          `${window.apiageway}/workflow/model/getMasterVersionProcessActivity/${modelKey}`
        )
        .then(res => res.data);
      if (resp.status) {
        nodeList.value = resp.data;
      }
    }

    return {
      fullscreenLoading,
      formParams,
      nodeList,
      tableData,
      total,
      tableHeader,
      viewAuthority,
      updateClassify,
      getData,
      onSearch,
      deleteActiveById
    };
  },
  methods: {
    exportExcel() {
      const loading = this.$loading({
        lock: true,
        text: "正在导出报表请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      const _formParams = Object.assign(this.formParams, {});
      if (_formParams.datetime) {
        _formParams.startDt = _formParams.datetime[0];
        _formParams.endDt = _formParams.datetime[1];
      } else {
        _formParams.startDt = "";
        _formParams.endDt = "";
      }
      this.$http
        .post(
          "${infoFeedback}/activityInstance/export",
          this.formParams,
          "blob"
        )
        .then(res => {
          if (res.status === 200) {
            //兼容IE11
            const fileName = `活动申请明细列表-${dayjs(new Date()).format(
              "YYYY-MM-DD_HHmmss"
            )}.xlsx`;
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, fileName);
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = fileName;
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    toDetail(row) {
      // console.log(JSON.stringify(row, null, 8));
      this.$router.push({
        path: "/activeApplyDetail",
        query: {
          workflowId: row.workflowId,
          id: row.id,
          businessKey: row.dyfoBizId,
          flowKey: row.flowKey
        }
      });
      // this.$router.push({
      //   name: "flowInst",
      //   query: {
      //     instId: row.id,
      //     taskId: row.name,
      //     procDefKey: row.flowKey
      //   }
      // });
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (["activeApplyDetail"].includes(from.name)) {
        vm.getData();
      }
    });
  }
});
</script>

<style lang="scss" scoped></style>
