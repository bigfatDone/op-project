<template>
  <div v-loading.fullscreen.lock="fullscreenLoading" class="activeDataReport">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item label="所属事业部">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :updateClassify="updateClassify"
              :defaultShow="true"
            />
          </el-form-item>
          <el-form-item label="活动类型：">
            <el-select v-model="formParams.activityType" placeholder="全部">
              <el-option
                v-for="item in activityTypeList"
                :label="item.label"
                :value="item.value"
              ></el-option>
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
          <el-form-item label="申请时间">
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
              v-model="formParams.searchKey"
              placeholder="请输入流程编号/标题/商场名称等关键词"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button type="primary" @click="handleExport">导出</el-button>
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
          <op-column fixed="right" label="操作" width="100">
            <template slot-scope="scope">
              <el-button type="text" @click="viewActiveDetail(scope.row)"
                >查看</el-button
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
import { useRouter } from "@/hooks/useVueApi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import moment from "moment";
import { saveAs } from "file-saver";

export default defineComponent({
  name: "activeDataReport",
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
  setup(props) {
    const vm = getCurrentInstance();
    const router = useRouter();
    const fullscreenLoading = ref(false);
    const formParams = ref({
      belongMarketClassify: "",
      activityType: "1",
      currTaskStatus: "",
      infoPublishDt: "",
      startDt: "",
      endDt: "",
      searchKey: "",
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
      { name: "流程编号", key: "workflowId", width: 150 },
      { name: "商场名称", key: "orgName", width: 150 },
      {
        name: "组织编码",
        key: "orgNo",
        width: 100
      },
      { name: "经销商类型", key: "agentType", width: 100 },
      {
        name: "所属事业部",
        key: "belongMarketClassifyName",
        width: 150
      },
      { name: "所属经销部", key: "salesName", width: 150 },
      { name: "所属线别", key: "lineName", width: 100 },
      {
        name: "市场级别",
        key: "marketRank",
        width: 100
      },
      { name: "法人", key: "legalPersonName", width: 120 },
      { name: "法人电话", key: "legalPersonMobile", width: 120 },
      { name: "商场地址", key: "orgAddress", width: 150, showTooltip: true },
      {
        name: "征订门店名称",
        key: "subscribeShopNameList",
        width: 150,
        showTooltip: true
      },
      {
        name: "征订门店数量",
        key: "subscribeShopCount",
        width: 100
      },
      { name: "物料编号", key: "materialCode1", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel1",
        width: 200
      },
      {
        name: "名称",
        key: "materialName1",
        width: 200
      },
      { name: "单价", key: "price1", width: 150 },
      { name: "说明", key: "description1", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount1", width: 100 },
      { name: "物料编号", key: "materialCode2", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel2",
        width: 200
      },
      {
        name: "名称",
        key: "materialName2",
        width: 200
      },
      { name: "单价", key: "price2", width: 150 },
      { name: "说明", key: "description2", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount2", width: 100 },
      { name: "物料编号", key: "materialCode3", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel3",
        width: 200
      },
      {
        name: "名称",
        key: "materialName3",
        width: 200
      },
      { name: "单价", key: "price3", width: 150 },
      { name: "说明", key: "description3", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount3", width: 100 },
      { name: "物料编号", key: "materialCode4", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel4",
        width: 200
      },
      {
        name: "名称",
        key: "materialName4",
        width: 200
      },
      { name: "单价", key: "price4", width: 150 },
      { name: "说明", key: "description4", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount4", width: 100 },
      { name: "物料编号", key: "materialCode5", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel5",
        width: 200
      },
      {
        name: "名称",
        key: "materialName5",
        width: 200
      },
      { name: "单价", key: "price5", width: 150 },
      { name: "说明", key: "description5", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount5", width: 100 },
      { name: "物料编号", key: "materialCode6", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel6",
        width: 200
      },
      {
        name: "名称",
        key: "materialName6",
        width: 200
      },
      { name: "单价", key: "price6", width: 150 },
      { name: "说明", key: "description6", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount6", width: 100 },
      { name: "物料编号", key: "materialCode7", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel7",
        width: 200
      },
      {
        name: "名称",
        key: "materialName7",
        width: 200
      },
      { name: "单价", key: "price7", width: 150 },
      { name: "说明", key: "description7", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount7", width: 100 },
      { name: "物料编号", key: "materialCode8", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel8",
        width: 200
      },
      {
        name: "名称",
        key: "materialName8",
        width: 200
      },
      { name: "单价", key: "price8", width: 150 },
      { name: "说明", key: "description8", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount8", width: 100 },
      { name: "物料编号", key: "materialCode9", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel9",
        width: 200
      },
      {
        name: "名称",
        key: "materialName9",
        width: 200
      },
      { name: "单价", key: "price9", width: 150 },
      { name: "说明", key: "description9", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount9", width: 100 },
      { name: "物料编号", key: "materialCode10", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel10",
        width: 200
      },
      {
        name: "名称",
        key: "materialName10",
        width: 200
      },
      { name: "单价", key: "price10", width: 150 },
      { name: "说明", key: "description10", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount10", width: 100 },
      { name: "物料编号", key: "materialCode11", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel11",
        width: 200
      },
      {
        name: "名称",
        key: "materialName11",
        width: 200
      },
      { name: "单价", key: "price11", width: 150 },
      { name: "说明", key: "description11", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount11", width: 100 },
      { name: "物料编号", key: "materialCode12", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel12",
        width: 200
      },
      {
        name: "名称",
        key: "materialName12",
        width: 200
      },
      { name: "单价", key: "price12", width: 150 },
      { name: "说明", key: "description12", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount12", width: 100 },
      { name: "物料编号", key: "materialCode13", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel13",
        width: 200
      },
      {
        name: "名称",
        key: "materialName13",
        width: 200
      },
      { name: "单价", key: "price13", width: 150 },
      { name: "说明", key: "description13", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount13", width: 100 },
      { name: "物料编号", key: "materialCode14", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel14",
        width: 200
      },
      {
        name: "名称",
        key: "materialName14",
        width: 200
      },
      { name: "单价", key: "price14", width: 150 },
      { name: "说明", key: "description14", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount14", width: 100 },
      { name: "物料编号", key: "materialCode15", width: 100 },
      {
        name: "征订型号",
        key: "subscribeModel15",
        width: 200
      },
      {
        name: "名称",
        key: "materialName15",
        width: 200
      },
      { name: "单价", key: "price15", width: 150 },
      { name: "说明", key: "description15", width: 150, showTooltip: true },
      { name: "数量", key: "subscribeCount15", width: 100 },
      {
        name: "征订说明",
        key: "subscribeDeclare",
        width: 150,
        showTooltip: true
      },
      { name: "是否发快递", key: "deliverFlagName", width: 150 },
      {
        name: "快递收货人姓名",
        key: "receiverName",
        width: 150
      },
      { name: "快递收货人手机", key: "receiverPhone", width: 150 },
      {
        name: "快递地址",
        key: "receiverAddress",
        width: 150,
        showTooltip: true
      },
      { name: "申请时间", key: "createDt", width: 150 },
      {
        name: "状态",
        key: "currTaskStatusName",
        width: 100
      }
    ];
    const viewAuthority = ref(true);
    const dateReport = ref(null);

    const changeClassify = () => {
      for (let key in formParams.value) {
        if (key === "pageNo") {
          formParams.value[key] = 1;
        } else if (
          ![
            "pageSize",
            "belongMarketClassify",
            "orderDescs",
            "activityType"
          ].includes(key)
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
      if (ajaxParams.infoPublishDt) {
        ajaxParams.startDt = ajaxParams.infoPublishDt[0];
        ajaxParams.endDt = ajaxParams.infoPublishDt[1];
      }
      delete ajaxParams.infoPublishDt;
      return ajaxParams;
    };
    const searchList = () => {
      if (!viewAuthority.value) {
        return;
      }
      fullscreenLoading.value = true;
      const ajaxParams = getAjaxParams();
      infoFeedbackManage
        .activityReportList(ajaxParams)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              item.createDt = moment(item.createDt).format(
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
    const viewActiveDetail = row => {
      router.push({
        name: "activeApplyDetail",
        query: {
          id: row.id
        }
      });
    };
    const handleExport = () => {
      const ajaxParams = getAjaxParams();
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      fullscreenLoading.value = true;
      infoFeedbackManage.exportActivityReportList(ajaxParams).then(res => {
        fullscreenLoading.value = false;
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          "活动统计报表.xlsx"
        );
      });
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
      viewActiveDetail,
      handleExport
    };
  }
});
</script>

<style lang="scss" scoped>
.activeDataReport {
}
</style>
