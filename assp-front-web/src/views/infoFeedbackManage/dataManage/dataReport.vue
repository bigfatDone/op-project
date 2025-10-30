<template>
  <div class="dataReport">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item label="所属事业部">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassifyId"
              :updateClassify="updateClassify"
            />
          </el-form-item>
          <el-form-item>
            <el-input
              style="width: 320px"
              v-model="formParams.keyword"
              placeholder="请输入商场名称/组织编码/说明1/说明2等关键词"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button
              type="danger"
              v-if="hasPermission('dataReport_delete')"
              :disabled="!Boolean(deleteDate.length)"
              @click="handleDelete"
              >批量删除</el-button
            >
            <el-button
              type="primary"
              v-if="hasPermission('dataReport_downloadImportTempalte')"
              @click="handleImportTemplate"
              icon="el-icon-download"
              >下载导入模板</el-button
            >
            <el-button
              v-if="hasPermission('dataReport_import')"
              type="primary"
              @click="handleImport"
              >导入</el-button
            >
            <input
              type="file"
              accept="xlsx/xls"
              name="file"
              v-show="false"
              ref="fileToUpload"
              @change="fileSelected"
            />
            <el-button
              :disabled="!Boolean(tableData.length)"
              style="margin-left: 10px"
              type="primary"
              @click="handleExport"
              >导出</el-button
            >
          </el-form-item>
        </el-form>
        <op-table :data="tableData" @selection-change="handleSelectionChange">
          <op-column
            v-for="column in tableHeader"
            :key="column.key"
            :type="column.type"
            :width="column.width || 150"
            :template="column.template"
            :min-width="column.minWidth"
            :label="column.name"
            :prop="column.key"
            :fixed="column.fixed"
            :showTooltip="column.showTooltip"
          >
            <template slot-scope="scope">
              <span>{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
        </op-table>
      </el-main>
      <el-footer>
        <el-pagination
          @size-change="searchList"
          @current-change="searchList"
          :current-page.sync="formParams.pageNo"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :page-size.sync="formParams.pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        ></el-pagination>
      </el-footer>
    </el-container>
    <el-dialog title="提示" :visible.sync="exportError.dialog" width="50%">
      <div v-html="exportError.message"></div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, getCurrentInstance } from "vue-demi";
import classifySelector from "../components/classifySelector";
import projectMixins from "../mixins/index";
import { useRouter } from "@/hooks/useVueApi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import moment from "moment";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import { Message, Loading } from "element-ui";
import { saveAs } from "file-saver";
import Permission from "@/mixins/permission";

export default defineComponent({
  name: "dataReport",
  mixins: [projectMixins, Permission],
  components: {
    classifySelector
  },
  watch: {
    "formParams.belongMarketClassifyId": {
      handler: function(val) {
        this.changeClassify();
      }
    }
  },
  setup(props) {
    const vm = getCurrentInstance();
    const { $refs } = proxyGetCurrentInstance();
    const router = useRouter();
    const fileToUpload = ref(null);
    const formParams = ref({
      belongMarketClassifyId: "",
      keyword: "",
      lineList: [],
      pageNo: 1,
      pageSize: 20,
      orderDescs: [
        {
          col: "last_update_dt",
          desc: true
        }
      ]
    });
    const classifyList = ref([]);
    const tableData = ref([]);
    const total = ref(0);
    const tableHeader = [
      { name: "", type: "selection", width: 50, fixed: "left" },
      { name: "序号", type: "index", width: 50 },
      { name: "所属事业部", key: "belongMarketClassify" },
      { name: "线别", key: "line" },
      {
        name: "组织编码",
        key: "orgNo"
      },
      { name: "商场名称", key: "marketName" },
      { name: "级别", key: "level" },
      { name: "部门", key: "department" },
      { name: "区域", key: "region" },
      { name: "是否有效", key: "isValid" },
      {
        name: "加盟时间",
        key: "joinTime"
      },
      { name: "加盟性质", key: "joinNature" },
      { name: "说明1", key: "description1", showTooltip: true },
      { name: "总业绩1", key: "totalPerformance" },
      { name: "零售业绩1", key: "retailPerformance" },
      { name: "总业绩增长率1", key: "totalGrowthRate" },
      {
        name: "零售业绩增长率1",
        key: "retailGrowthRate"
      },
      { name: "总业绩同级调后排序1", key: "totalRankingAdjusted" },
      { name: "零售业绩同级调后排序1", key: "retailRankingAdjusted" },
      { name: "客单值（元）1", key: "customerUnitPrice" },
      { name: "同级客单值（元）1", key: "customerUnitPriceSameLevel" },
      { name: "家配率1", key: "householdRatio" },
      {
        name: "普及业绩1",
        key: "popularizationPerformance"
      },
      { name: "普及业绩增长率1", key: "popularizationGrowthRate" },
      { name: "普及业绩占比1", key: "popularizationProportion" },
      { name: "促销产品占比1", key: "promotionalProductProportion" },
      { name: "柜类促销补贴金额1", key: "cabinetPromotionSubsidyAmount" },
      { name: "整装业绩1", key: "suitePerformance" },
      { name: "整装业绩增长率1", key: "suiteGrowthRate" },
      {
        name: "整装业绩占比1",
        key: "suiteProportion"
      },
      { name: "店面数量1", key: "storeCount" },
      { name: "经营总面积1", key: "totalArea" },
      { name: "要求店面数量1", key: "requiredStoreCount" },
      { name: "要求经营总面积1", key: "requiredTotalArea" },
      { name: "拎包项目开展1", key: "luggageProjectDeployment" },
      {
        name: "拎包样板房数1",
        key: "luggageModelRoomCount"
      },
      { name: "电商派单数1", key: "ecommerceOrderCount" },
      { name: "电商成交数1", key: "ecommerceDealNum" },
      { name: "电商业绩1", key: "ecommercePerformance" },
      { name: "说明2", key: "description2", showTooltip: true },
      { name: "总业绩2", key: "totalPerformance2" },
      { name: "零售业绩2", key: "retailPerformance2" },
      { name: "总业绩增长率2", key: "totalGrowthRate2" },
      {
        name: "零售业绩增长率2",
        key: "retailGrowthRate2"
      },
      { name: "总业绩同级调后排序2", key: "totalRankingAdjusted2" },
      { name: "零售业绩同级调后排序2", key: "retailRankingAdjusted2" },
      { name: "零售业绩目标2", key: "retailSalesTarget" },
      { name: "零售业绩目标达成率2", key: "retailSalesTargetAchievementRate" },
      {
        name: "目前零售待遇结算系数2",
        key: "currentRetailTreatmentSettlementCoefficient"
      },
      {
        name: "客户数2",
        key: "customerNumber"
      },
      { name: "客单值(元)2", key: "customerUnitPrice2" },
      { name: "同级客单值(元)2", key: "customerUnitPriceSameLevel2" },
      { name: "促销补贴业绩2", key: "promotionSubsidySales" },
      { name: "促销补贴业绩占比2", key: "promotionSubsidySalesProportion" },
      {
        name: "家配业绩(剔核销)2",
        key: "homeFurnishingSalesExcludingWriteOff"
      },
      {
        name: "零售(不含门墙&核销业绩)2",
        key: "retailSalesExcludingGateAndWallAndWriteOff"
      },
      {
        name: "家配率2",
        key: "householdRatio2"
      },
      {
        name: "家配配套率考核调节系数预警2",
        key: "homeFurnishingRateAssessmentWarning"
      },
      { name: "软床数量2", key: "softBedQuantity" },
      { name: "床垫数量2", key: "mattressQuantity" },
      { name: "沙发数量2", key: "sofaQuantity" },
      { name: "零售订单数2", key: "retailOrderQuantity" },
      {
        name: "寝具配套率2",
        key: "beddingMatchingRate"
      },
      { name: "沙发配套率2", key: "sofaMatchingRate" },
      {
        name: "寝具、沙发配套率考核调节系数预警2",
        key: "beddingAndSofaRateAssessmentWarning"
      },
      {
        name: "整家配套产品配套率考核调节系数预警2",
        key: "wholeHomeProductRateAssessmentWarning"
      },
      { name: "门墙业绩2", key: "doorWallPerformance" },
      {
        name: "门墙业绩达成考核调节系数预警2",
        key: "doorWallAdjustmentWarning"
      },
      { name: "整装业绩2", key: "suitePerformance2" },
      { name: "整装同期业绩2", key: "wholeHouseLastYearPerformance" },
      { name: "整装业绩增长率2", key: "suiteGrowthRate2" },
      {
        name: "整装业绩占比2",
        key: "suiteProportion2"
      },
      { name: "0.42折E0业绩2", key: "pointFourTwoDiscountPerformance" },
      { name: "0.42折E0业绩占整装业绩占比2", key: "pointFourTwoDiscountRatio" },
      { name: "整装店数量2", key: "wholeHouseStoreCount" },
      { name: "整装开店目标2", key: "wholeHouseOpeningTarget" },
      { name: "整装开店数量是否达标2", key: "wholeHouseOpeningTargetAchieved" },
      {
        name: "整装开店数量考核调节系数预警2",
        key: "wholeHouseOpeningWarning"
      },
      { name: "整装木门专区数量2", key: "wholeHouseWoodenDoorCount" },
      { name: "整装木门专区目标2", key: "wholeHouseWoodenDoorTarget" },
      {
        name: "整装木门专区数量考核罚款预警(万)2",
        key: "wholeHouseWoodenDoorWarning"
      },
      { name: "店面数量2", key: "storeCount2" },
      { name: "经营总面积2", key: "totalArea2" },
      { name: "要求店面数量2", key: "requiredStoreCount2" },
      { name: "要求经营总面积2", key: "requiredTotalArea2" },
      { name: "店面布局是否达标2", key: "storeLayoutReachStandard" },
      {
        name: "店面布局考核调节系数预警2",
        key: "storeLayoutCoefficientWarning"
      },
      { name: "未整改店面2", key: "unfinishedStore" },
      { name: "未完成整改调节系数预警2", key: "unfinishedCorrectionWarning" },
      { name: "战略核心店面数量2", key: "coreStoreNum" },
      { name: "战略核心经营总面积2", key: "coreBusinessArea" },
      {
        name: "战略核心旗舰大店数量2",
        key: "coreFlagshipStoreNum"
      },
      { name: "战略核心要求店面数量2", key: "coreRequiredStoreNum" },
      { name: "战略核心要求经营总面积2", key: "coreRequiredBusinessArea" },
      {
        name: "战略核心要求旗舰大店数量2",
        key: "coreRequiredFlagshipStoreNum"
      },
      {
        name: "战略核心店面布局是否达标2",
        key: "coreStoreLayoutReachStandard"
      },
      {
        name: "战略核心布局考核调节系数预警2",
        key: "coreLayoutCoefficientWarning"
      },
      { name: "拎包毛坯项目2", key: "packageRoughProject" },
      { name: "拎包设计样板房2", key: "packageDesignModelRoom" },
      { name: "电商派单数", key: "ecommerceOrderCount2" },
      { name: "电商成交数", key: "ecommerceDealNum2" },
      { name: "电商成交率", key: "ecommerceDealRate" },
      { name: "电商业绩", key: "ecommercePerformance2" },
      { name: "备注", key: "remark", showTooltip: true }
    ];
    const viewAuthority = ref(true);
    const dateReport = ref(null);
    let deleteDate = ref([]);
    const exportError = ref({
      dialog: false,
      message: ""
    });

    const changeClassify = () => {
      for (let key in formParams.value) {
        if (key === "pageNo") {
          formParams.value[key] = 1;
        } else if (
          ![
            "pageSize",
            "belongMarketClassifyId",
            "orderDescs",
            "lineList"
          ].includes(key)
        ) {
          formParams.value[key] = "";
        }
      }
      searchList();
    };
    const updateClassify = (
      marketClassify,
      userType,
      isDefaultShow,
      lineList,
      lineListName
    ) => {
      if (lineList.length) {
        formParams.value.lineList = lineListName;
      }
      if (!marketClassify.length) {
        viewAuthority.value = false;
        return;
      }
      classifyList.value = marketClassify;
      // 非超管监听事业线会促发查询
      if (isDefaultShow) {
        searchList();
      }
    };
    const getClassifyName = key => {
      const currentClassify = classifyList.value.find(
        x => x.orgBelongMarketClassify === key
      );
      return currentClassify.orgBelongMarketClassifyName;
    };
    const searchList = () => {
      if (!viewAuthority.value) {
        return;
      }
      const ajaxLoading = Loading.service();
      const ajaxParams = Object.assign({}, formParams.value);
      // delete ajaxParams.lineList;
      infoFeedbackManage.dataReportList(ajaxParams).then(res => {
        ajaxLoading.close();
        if (res.status) {
          res.data.records.forEach(item => {
            item.belongMarketClassify = getClassifyName(
              item.belongMarketClassify
            );
          });
          tableData.value = res.data.records;
          total.value = res.data.total;
        }
      });
    };
    const handleSelectionChange = val => {
      deleteDate.value = [];
      if (val.length) {
        val.forEach(item => {
          deleteDate.value.push(item.id);
        });
      }
    };
    const handleDelete = () => {
      vm.proxy
        .$confirm("确定删除该数据?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          const ajaxLoading = Loading.service();
          infoFeedbackManage
            .deleteDataReport({ idList: deleteDate.value })
            .then(res => {
              ajaxLoading.close();
              if (res.status) {
                Message.success("删除成功！");
                searchList();
              }
            });
        });
    };
    const handleImport = () => {
      $refs.fileToUpload.value = "";
      $refs.fileToUpload.click();
    };
    const fileSelected = () => {
      const file = $refs.fileToUpload.files[0];
      const array = file.name.split(".");
      const ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        Message("请上传xlsx或xls文件");
        return;
      }
      let formData = new FormData();
      formData.append("file", file);
      // 导入接口
      const ajaxLoading = Loading.service();
      infoFeedbackManage.importDateReport(formData).then(res => {
        ajaxLoading.close();
        if (res.data && !res.data.success) {
          exportError.value.dialog = true;
          exportError.value.message = res.data.message;
        } else if (!res.status) {
          exportError.value.dialog = true;
          exportError.value.message = res.message;
        } else {
          Message.success("导入成功");
          searchList();
        }
      });
    };
    const handleImportTemplate = () => {
      const ajaxLoading = Loading.service();
      infoFeedbackManage.getDataReportTemplate().then(res => {
        ajaxLoading.close();
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          "数据报表导入模板.xlsx"
        );
      });
    };
    const handleExport = () => {
      const ajaxParams = Object.assign({}, formParams.value);
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      const ajaxLoading = Loading.service();
      infoFeedbackManage.exportDateReport(ajaxParams).then(res => {
        ajaxLoading.close();
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          "数据报表.xlsx"
        );
      });
    };
    return {
      fileToUpload,
      formParams,
      tableData,
      total,
      tableHeader,
      viewAuthority,
      dateReport,
      deleteDate,
      exportError,
      changeClassify,
      updateClassify,
      searchList,
      handleSelectionChange,
      handleDelete,
      handleImport,
      fileSelected,
      handleImportTemplate,
      handleExport
    };
  }
});
</script>

<style lang="scss" scoped>
.dataReport {
}
</style>
