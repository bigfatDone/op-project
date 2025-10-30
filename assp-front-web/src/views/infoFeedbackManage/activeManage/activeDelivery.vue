<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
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
              v-model="formParams.activityStatus"
              placeholder="全部"
              clearable
            >
              <el-option label="已上线" :value="1"></el-option>
              <el-option label="已下线" :value="2"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="活动时间：">
            <el-date-picker
              v-model="formParams.datetime"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="timestamp"
              placement="bottom-start"
            >
            </el-date-picker>
            <el-input
              style="width: 300px;padding-left: 15px;"
              v-model="formParams.activitySearchKey"
              placeholder="请输入活动ID/活动名称关键字"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="getData">搜索</el-button>
            <el-button
              type="primary"
              icon="el-icon-plus"
              @click="$router.push('/createActiveDelivery')"
              >创建活动</el-button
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
          >
            <template slot-scope="scope">
              <span>{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" width="220">
            <template slot-scope="scope">
              <el-button
                type="text"
                @click="
                  $router.push({
                    path: '/activeApplyDetails',
                    query: { id: scope.row.id }
                  })
                "
                >活动申请明细</el-button
              >
              <el-button
                type="text"
                @click="
                  $router.push({
                    path: '/createActiveDelivery',
                    query: { id: scope.row.id }
                  })
                "
                >编辑</el-button
              >
              <el-button
                type="text"
                color="#F56C6C"
                @click="updateStatus(scope.row)"
                >{{
                  scope.row.activityStatus === 1 ? "下线" : "上线"
                }}</el-button
              >
              <el-button
                v-if="scope.row.activityStatus === 2"
                type="text"
                @click="deleteActiveById(scope.row)"
                >删除</el-button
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
import { defineComponent, ref, reactive } from "vue-demi";
import classifySelector from "../components/classifySelector";
import projectMixins from "../mixins/index";
import req from "@/request";
import { Message, MessageBox } from "element-ui";
import moment from "moment";
const infoFeedback = req.getContext().infoFeedback;
export default defineComponent({
  name: "activeDelivery",
  mixins: [projectMixins],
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
  setup() {
    const fullscreenLoading = ref(false);
    const formParams = reactive({
      belongMarketClassify: "",
      activityType: "",
      activityStatus: "",
      startDt: "",
      endDt: "",
      activitySearchKey: "",
      keyword: "",
      datetime: "",
      pageNo: 1,
      pageSize: 10
    });
    const tableData = ref([]);
    const total = ref(0);
    const tableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "活动ID", width: 150, key: "id" },
      { name: "活动名称", width: 150, key: "name" },
      {
        name: "所属事业部",
        width: 150,
        key: "belongMarketClassifyName"
      },
      {
        name: "活动类型",
        width: 100,
        key: "activityTypeName"
      },
      {
        name: "活动开始时间",
        width: 150,
        key: "startDt"
      },
      {
        name: "活动结束时间",
        width: 150,
        key: "endDt"
      },
      {
        name: "状态",
        width: 100,
        key: "activityStatusName"
      },
      { name: "更新人", width: 100, key: "lastUpdator" },
      { name: "更新时间", width: 150, key: "lastUpdateDt" },
      { name: "创建人", width: 100, key: "creator" },
      { name: "创建时间", width: 150, key: "createDt" }
    ];
    const viewAuthority = ref(true);

    const changeClassify = () => {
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
    };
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
      const _formParams = Object.assign(formParams, {});
      if (formParams.datetime) {
        _formParams.startDt = formParams.datetime[0];
        _formParams.endDt = formParams.datetime[1];
      } else {
        _formParams.startDt = "";
        _formParams.endDt = "";
      }
      fullscreenLoading.value = true;
      const resp = await req
        .post(infoFeedback + "/activity/page", _formParams)
        .then(res => res.data)
        .catch(e => e)
        .finally(() => {
          fullscreenLoading.value = false;
        });
      if (resp && resp.status) {
        resp.data.records.forEach(item => {
          item.startDt = moment(item.startDt).format("YYYY-MM-DD HH:mm:ss");
          item.endDt = moment(item.endDt).format("YYYY-MM-DD HH:mm:ss");
          item.lastUpdateDt = moment(item.lastUpdateDt).format(
            "YYYY-MM-DD HH:mm:ss"
          );
          item.createDt = moment(item.createDt).format("YYYY-MM-DD HH:mm:ss");
        });
        tableData.value = resp.data.records;
        total.value = resp.data.total;
      }
    };

    async function updateStatus(row) {
      if (!row || !row.id) return Message.warning("活动信息异常，请稍后再试！");
      const actionText = row.activityStatus === 1 ? "下线" : "上线";
      const confirm = await MessageBox.confirm(
        `此操作将${actionText}该活动, 是否继续?`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      );
      if (confirm === "confirm") {
        const resp = await req.post(`${infoFeedback}/activity/onOrOff`, {
          id: row.id,
          activityStatus: row.activityStatus === 1 ? 2 : 1
        });
        if (!resp.status) {
          return Message.error(
            resp.message || `${actionText}失败，请稍后再试！`
          );
        }
        Message.success(`${actionText}成功！`);
        getData();
      }
    }
    async function deleteActiveById(row) {
      if (!row || !row.id) return Message.warning("活动信息异常，请稍后再试！");
      const confirm = await MessageBox.confirm(
        "此操作将永久删除该活动, 是否继续?",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      );
      if (confirm === "confirm") {
        const resp = await req.post(
          `${infoFeedback}/activity/delete?id=${row.id}`
        );
        if (!resp.status) {
          return Message.error(resp.message || "删除失败，请稍后再试！");
        }
        Message.success("删除成功！");
        getData();
      }
    }

    return {
      fullscreenLoading,
      formParams,
      tableData,
      total,
      tableHeader,
      viewAuthority,
      changeClassify,
      updateClassify,
      getData,
      deleteActiveById,
      updateStatus
    };
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (["createActiveDelivery"].includes(from.name)) {
        vm.getData();
      }
    });
  }
});
</script>

<style lang="scss" scoped></style>
