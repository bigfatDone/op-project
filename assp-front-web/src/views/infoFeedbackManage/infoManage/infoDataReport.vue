<template>
  <div v-loading.fullscreen.lock="fullscreenLoading" class="infoDataReport">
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
              placeholder="请输入信息名称/信息ID关键字"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList">搜索</el-button>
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
            :showTooltip="true"
          >
            <template slot-scope="scope">
              <span>{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" width="150">
            <template slot-scope="scope">
              <el-button type="text" @click="viewInfoDataReport(scope.row)"
                >数据表</el-button
              >
              <el-button
                v-if="hasPermission('infoDataReport_download')"
                type="text"
                @click="downloadInfoDataReport(scope.row)"
                >下载</el-button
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
    <dateReport ref="dateReport"></dateReport>
  </div>
</template>

<script>
import { defineComponent, ref, getCurrentInstance } from "vue-demi";
import classifySelector from "../components/classifySelector";
import dateReport from "../components/dataReport";
import projectMixins from "../mixins/index";
import { useRouter } from "@/hooks/useVueApi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import moment from "moment";
import Permission from "@/mixins/permission";

export default defineComponent({
  name: "infoDataReport",
  mixins: [projectMixins, Permission],
  components: {
    classifySelector,
    dateReport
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
    const fullscreenLoading = ref(false);
    const formParams = ref({
      belongMarketClassifyId: "",
      infoType: "",
      infoPublishDt: "",
      infoPublishBeginDt: "",
      infoPublishEndDt: "",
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
      { name: "序号", type: "index" },
      { name: "信息名称", key: "title" },
      { name: "信息ID", key: "id" },
      {
        name: "信息类型",
        key: "infoType",
        type: "infoDeliveryDic"
      },
      { name: "所属事业部", key: "belongMarketClassifyName" },
      { name: "发布时间", key: "infoPublishDt", type: "time" }
    ];
    const viewAuthority = ref(true);
    const dateReport = ref(null);

    const changeClassify = () => {
      for (let key in formParams.value) {
        if (key === "pageNo") {
          formParams.value[key] = 1;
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
    const searchList = () => {
      if (!viewAuthority.value) {
        return;
      }
      if (
        formParams.value.belongMarketClassifyId &&
        formParams.value.belongMarketClassifyId !== "OP-YG0"
      ) {
        tableData.value = [];
        total.value = 0;
        return;
      }
      fullscreenLoading.value = true;
      const ajaxParams = Object.assign({}, formParams.value);
      if (ajaxParams.infoPublishDt) {
        ajaxParams.infoPublishBeginDt = ajaxParams.infoPublishDt[0];
        ajaxParams.infoPublishEndDt =
          ajaxParams.infoPublishDt[1] + 24 * 60 * 60 * 1000 - 1;
      }
      delete ajaxParams.infoPublishDt;
      if (!ajaxParams.belongMarketClassifyId) {
        ajaxParams.belongMarketClassifyId = "OP-YG0";
      }
      infoFeedbackManage
        .infoReportList(ajaxParams)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              item.infoType = projectMixins.data().infoDeliveryDic[
                item.infoType
              ];
              item.infoPublishDt = moment(item.infoPublishDt).format(
                "YYYY-MM-DD HH:mm:ss"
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
    const viewInfoDataReport = row => {
      dateReport.value.getDataReport(row);
    };
    const downloadInfoDataReport = async row => {
      fullscreenLoading.value = true;
      await dateReport.value.toDownload(row);
      fullscreenLoading.value = false;
    };
    return {
      fullscreenLoading,
      formParams,
      tableData,
      total,
      tableHeader,
      viewAuthority,
      dateReport,
      changeClassify,
      updateClassify,
      searchList,
      viewInfoDataReport,
      downloadInfoDataReport
    };
  }
});
</script>

<style lang="scss" scoped>
.infoDataReport {
}
</style>
