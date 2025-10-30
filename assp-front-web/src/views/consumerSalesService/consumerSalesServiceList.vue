<template>
  <div class="market-list">
    <div class="search-container">
      <el-row :gutter="10" type="flex" justify="space-between">
        <el-col>
          <el-col :span="3" v-if="serverType === 'group'">
            <el-select
              v-model="marketParams.belongMarketClassifyList"
              style="width:100%;"
              placeholder="所属事业线"
            >
              <el-option
                :label="item.label"
                :value="item.value"
                v-for="(item, index) in ROOT_market_classify"
                :key="index"
              ></el-option>
            </el-select>
          </el-col>
          <el-col :span="2" v-if="isShowOrderStatus">
            <el-select
              style="width:100%;"
              v-model="marketParams.orderStatus"
              clearable
              placeholder="状态"
            >
              <el-option
                v-for="(item, index) in statusOption"
                :key="index"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-col>

          <el-col style="width:130px;">
            <el-select
              v-model="marketParams.orderType"
              clearable
              multiple
              style="width:100%;"
              placeholder="反馈类型"
            >
              <el-option label="质量类" value="质量类"></el-option>
              <el-option label="服务类" value="服务类"></el-option>
            </el-select>
          </el-col>
          <el-col style="width:150px;">
            <el-select
              v-model="marketParams.insideMarketStatus"
              clearable
              style="width:100%;"
              placeholder="内务处理状态"
            >
              <el-option label="无需处理" value="NO_PROCESS"></el-option>
              <el-option label="处理中" value="PROCESSING"></el-option>
              <el-option label="处理完毕" value="PROCESSED"></el-option>
            </el-select>
          </el-col>
          <el-col :span="3">
            <el-select
              v-model="marketParams.insideGroupUpgradeIdentify"
              filterable
              clearable
              multiple
              style="width:100%;"
              placeholder="升级集团投诉"
            >
              <el-option label="未升级" value="NO_UPGRADE"></el-option>
              <el-option label="客户升级" value="C_UPGRADE"></el-option>
              <el-option label="商场升级" value="M_UPGRADE"></el-option>
            </el-select>
          </el-col>
          <el-col style="width:150px;">
            <el-select
              v-model="timeOutType"
              clearable
              style="width:100%;"
              placeholder="超时预警"
            >
              <el-option
                label="商场超时未回复"
                value="timeoutReply"
              ></el-option>
              <el-option
                label="商场超时未解决"
                value="timeoutResolution"
              ></el-option>
            </el-select>
          </el-col>
          <el-col :span="3">
            <el-select
              v-model="marketParams.brand"
              clearable
              style="width:100%;"
              placeholder="品牌"
            >
              <el-option
                :label="item.label"
                :value="item.value"
                v-for="item in ROOT_brand"
                :key="item.id"
              ></el-option>
            </el-select>
          </el-col>
          <el-col :span="2">
            <el-select
              v-model="marketParams.category"
              clearable
              style="width:100%;"
              placeholder="品类"
            >
              <el-option
                :label="item.label"
                :value="item.value"
                v-for="item in ROOT_category"
                :key="item.id"
              ></el-option>
            </el-select>
          </el-col>
          <el-col :span="3">
            <el-select
              v-model="marketParams.otherCategory"
              :clearable="otherCategoryClearable"
              style="width:100%;"
              placeholder="其他品类"
            >
              <el-option
                :label="item.value"
                :value="item.key"
                v-for="item in localOtherCategorys"
                :key="item.key"
              ></el-option>
            </el-select>
          </el-col>
          <el-col style="width:290px;">
            <el-input
              clearable
              v-model="marketParams.customerInfo"
              placeholder="请输入客户姓名/客户联系方式等关键字"
            ></el-input>
          </el-col>
          <el-col style="width:320px;">
            <el-input
              clearable
              v-model="marketParams.singleNumber"
              placeholder="请输入售服单号/服务单号/主合同号精确查询"
            ></el-input>
          </el-col>
          <el-col style="width:290px;">
            <el-input
              clearable
              v-model="marketParams.descriptionKey"
              placeholder="请输入问题描述/商场判定问题关键字"
            ></el-input>
          </el-col>
          <el-col style="width:410px;" v-if="serverType !== 'group'">
            <span class="timeLabel">单据创建时间：</span>
            <el-date-picker
              style="width:300px;"
              class="createTimes"
              v-model="createTimes"
              value-format="timestamp"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              @change="selectedExpectTime"
            >
            </el-date-picker>
          </el-col>
          <el-col style="width:500px;">
            <el-button type="primary" @click="search('search')">搜索</el-button>
            <el-button type="primary" @click="exportDataBefore">导出</el-button>
            <el-button
              type="primary"
              @click="start(1)"
              v-if="
                serverType !== 'group' &&
                  hasPermission('order-start-button', 'MTDS')
              "
              >+ 代发起</el-button
            >
            <el-button
              type="primary"
              @click="start(7)"
              v-if="
                serverType !== 'group' &&
                  hasPermission('order-start-button', 'MTDS')
              "
              >+ 发起电器报修</el-button
            >
            <el-button
              type="primary"
              @click="start(6)"
              v-if="
                serverType === 'group' &&
                  hasPermission('group-order-start-button', 'ASSP_CS')
              "
              >+ 集团代发起</el-button
            >
            <el-button
              type="primary"
              @click="start(7)"
              v-if="hasPermission('groupDq-order-start-button', 'ASSP_CS')"
              >+ 集团电器报修</el-button
            >
            <el-button type="primary" @click="advancedSearch = !advancedSearch">
              <span
                v-text="
                  advancedSearch === true ? '收起高级搜索' : '展开高级搜索'
                "
              ></span>
            </el-button>
          </el-col>
        </el-col>
        <el-button
          v-if="showBack"
          style="height: 32px"
          icon="el-icon-back"
          @click="router.go(-1)"
          >返回</el-button
        >
      </el-row>
      <div
        style="margin-bottom:5px"
        class="advancedSearch"
        :class="advancedSearch ? 'openAdvancedSearch' : 'closeAdvancedSearch'"
      >
        <div style="width:310px;" class="advancedSearchItem">
          <el-input
            clearable
            v-model="marketParams.orderTitleKey"
            placeholder="请输入报标题关键字"
          ></el-input>
        </div>
        <div
          style="width:200px;"
          class="advancedSearchItem"
          v-if="serverType === 'group'"
        >
          <el-select
            v-model="marketParams.otherDepartmentUpgraded"
            clearable
            style="width:100%;"
            placeholder="是否发起其他部门支持"
          >
            <el-option label="是" :value="true"></el-option>
            <el-option label="否" :value="false"></el-option>
          </el-select>
        </div>
        <div
          style="width:220px;"
          class="advancedSearchItem"
          v-if="serverType === 'group'"
        >
          <el-select
            v-model="marketParams.insideGroupUpgradeChannel"
            clearable
            style="width:100%;"
            placeholder="是否发起集团升级通道流程"
          >
            <el-option label="是" :value="true"></el-option>
            <el-option label="否" :value="false"></el-option>
          </el-select>
        </div>
        <div style="width:180px;" class="advancedSearchItem">
          <el-select
            v-model="marketParams.insideUpgradeWay"
            clearable
            style="width:100%;"
            placeholder="升级内务方式"
          >
            <el-option label="超时未回复升级内务" value="SYSTEM"></el-option>
            <el-option label="商场升级内务" value="MARKET"></el-option>
          </el-select>
        </div>
        <div
          style="width:400px;"
          class="advancedSearchItem"
          v-if="serverType === 'group'"
        >
          <span class="timeLabel">单据创建时间：</span>
          <el-date-picker
            style="width:300px;"
            class="createTimes"
            v-model="createTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="selectedExpectTime"
          >
          </el-date-picker>
        </div>
        <div
          style="width:310px;"
          class="advancedSearchItem"
          v-if="serverType === 'group'"
        >
          <el-input
            clearable
            v-model="marketParams.orgSearchKey"
            placeholder="请输入商场名称/商场简称/组织编码关键字"
          ></el-input>
        </div>
        <div style="width:388px;" class="advancedSearchItem">
          <span class="replayTimeLabel">应回复时间：</span>
          <el-date-picker
            style="width:300px;"
            v-model="replyTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="selectedReplayTimes"
          >
          </el-date-picker>
        </div>
        <div style="width:388px;" class="advancedSearchItem">
          <span class="resolveTimeLabel">应解决时间：</span>
          <el-date-picker
            style="width:300px;"
            v-model="resolveTimes"
            value-format="timestamp"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="selectedResolveTimes"
          >
          </el-date-picker>
        </div>
        <div class="advancedSearchItem">
          <el-select
            v-model="marketParams.scoreList"
            clearable
            multiple
            style="width:100%;"
            placeholder="评价分数"
          >
            <el-option label="1" value="1"></el-option>
            <el-option label="2" value="2"></el-option>
            <el-option label="3" value="3"></el-option>
            <el-option label="4" value="4"></el-option>
            <el-option label="5" value="5"></el-option>
          </el-select>
        </div>
        <div
          style="width:310px;"
          class="advancedSearchItem"
          v-if="serverType === 'group'"
        >
          <el-input
            clearable
            v-model="marketParams.productModel"
            placeholder="请输入报修产品型号关键字"
          ></el-input>
        </div>
        <div
          style="width:310px;"
          class="advancedSearchItem"
          v-if="serverType === 'group'"
        >
          <el-input
            clearable
            v-model="marketParams.productName"
            placeholder="请输入报修产品名称关键字"
          ></el-input>
        </div>
        <div class="advancedSearchItem" v-if="serverType === 'group'">
          <el-select
            v-model="marketParams.supplierTransferStatus"
            clearable
            style="width:100%;"
            placeholder="转派外部服务商状态"
          >
            <el-option label="待转派服务商" value="NEED_TRANSFER"></el-option>
            <el-option label="已派单" value="TRANSFERED"></el-option>
            <el-option label="内务取消转派" value="INNER_CANCELED"></el-option>
            <el-option label="派单失败" value="FAILURE"></el-option>
            <el-option
              label="客户主动取消"
              value="CUSTOMER_CANCELED"
            ></el-option>
          </el-select>
        </div>
        <div class="advancedSearchItem" v-if="serverType === 'group'">
          <el-select
            v-model="marketParams.scCode"
            clearable
            style="width:100%;"
            placeholder="转派外部服务商"
          >
            <el-option
              :label="list.supplierName"
              :value="list.supplierCode"
              :key="index"
              v-for="(list, index) in supplierData"
            ></el-option>
          </el-select>
        </div>
      </div>

      <el-row style="padding-top:10px">
        <el-col
          style="text-align: left;width:180px;line-height:2.4"
          v-if="serverType === 'group'"
        >
          <span class="switchText" :class="{ activeText: !isMyData }"
            >全部</span
          >

          <el-switch class="isAll" v-model="isMyData"> </el-switch>
          <span class="switchText" :class="{ activeText: isMyData }"
            >我的待办</span
          >
        </el-col>
        <el-col
          style="text-align: left;width:180px"
          v-if="serverType === 'group'"
        >
          <span class="switchText" :class="{ activeText: !isMarket }"
            >全部</span
          >
          <el-switch class="isAll" v-model="isMarket"> </el-switch>
          <el-button
            class="switchText myMarket"
            :class="{ activeText: isMarket }"
            :disabled="!isMarket"
            @click="openUserSelect"
            type="text"
            >我的商场</el-button
          >
          <EipUserAllSelector
            @sendMessageToGrandpa="getMessageToGrandp"
            ref="userSelect"
            v-model="receiveRange"
            permission="w"
            :tabsConfig="['agent_market']"
            :config="{
              markets: { multiple: true },
              appName: 'consumerSalesService'
            }"
          ></EipUserAllSelector>
        </el-col>
        <myProvinceAndMidchannel
          ref="provinceAndMidchannel"
          :isGroup="serverType === 'group'"
          @refresh="search('search')"
        />
      </el-row>
    </div>
    <div class="list-container">
      <op-table
        :data="tableData"
        :bottomOffset="80"
        :loading="loading"
        table-id="consumerServiceList"
      >
        <op-column
          fixed="left"
          label="操作"
          min-width="170"
          initDisplayedColumn
          label-class-name="handleCol"
        >
          <template slot-scope="scope">
            <el-button
              type="text"
              @click="viewDetail(scope.row, 2)"
              v-if="isShowHandle(scope.row)"
              >处理
            </el-button>
            <el-button
              type="text"
              @click="viewDetail(scope.row, 4)"
              v-if="
                isShowtrans(scope.row) &&
                  (hasPermission(
                    'order-supplierTransfer-ZNMT-list-button',
                    'ASSP_CS'
                  ) ||
                    hasPermission(
                      'order-supplierTransfer-CDBH-list-button',
                      'ASSP_CS'
                    ))
              "
              >
              <span v-if="scope.row.supplierTransferStatus === 'TRANSFERED'">
                取消派单
              </span>
              <span v-else>
                转派服务商-{{ translateBrandCategory(scope.row.otherCategory) }}
              </span>
            </el-button>
            <!--            <el-button-->
            <!--              type="text"-->
            <!--              @click="viewDetail(scope.row, 3, 'evaluate')"-->
            <!--              v-if="-->
            <!--                serverType === 'agent' &&-->
            <!--                  scope.row.orderStatusName === '已完结' &&-->
            <!--                  hasPermission('order-evaluation-read', [-->
            <!--                    'ASSP',-->
            <!--                    'MTDS',-->
            <!--                    'ASSP_CS'-->
            <!--                  ])-->
            <!--              "-->
            <!--              >查看评价-->
            <!--            </el-button>-->
          </template>
        </op-column>
        <op-column
          v-for="column in tableHeader"
          :header-tooltip="column.headerTooltip"
          :key="column.key"
          :type="column.type"
          :width="column.width"
          :template="column.template"
          :min-width="column.minWidth"
          :label="column.name"
          :prop="column.key"
          :fixed="column.fixed"
          :hidden="column.hidden"
        >
        </op-column>
      </op-table>
      <el-link></el-link>
      <el-pagination
        v-if="paginationIsShow"
        @size-change="search('search')"
        @current-change="search('search')"
        :current-page.sync="marketParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="marketParams.pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <sales-export-dialog ref="salesExportDialogRef" @exportData="exportData" />
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  onMounted,
  onUnmounted,
  watch,
  getCurrentInstance,
  onActivated
} from "@vue/composition-api";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";
import Permission from "@/mixins/permission";
import ucApi from "@/api/uc";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector";
import { useLinkToIframe } from "../../hooks/useLinkToIframe.js";
import { computed } from "vue-demi";
import myProvinceAndMidchannel from "./components/myProvinceAndMidchannel.vue";
import salesExportDialog from "./components/salesExportDialog.vue";
import { otherCategorys } from "./installService/composables/dictionary";
export default defineComponent({
  mixins: [Permission],
  name: "consumerSalesServiceList",
  components: {
    EipUserAllSelector,
    myProvinceAndMidchannel,
    salesExportDialog
  },
  props: {
    hideSearch: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const router = useRouter();
    const route = useRoute();
    let serverType = ref("agent"); //group:集团 ，agent：经销商
    const provinceAndMidchannel = ref(null);
    const consumerSalesServiceAllPhone = sessionStorage.getItem(
      "consumerSalesServiceAllPhone"
    );
    let customerPhone = "";
    let otherCategory = "";
    if (
      sessionStorage.getItem("consumerSalesServiceAll") == "1" &&
      consumerSalesServiceAllPhone
    ) {
      customerPhone = consumerSalesServiceAllPhone;
      otherCategory = "CDBH";
      sessionStorage.setItem("consumerSalesServiceAllPhone", "");
    }
    
    const localOtherCategorys = ref([...otherCategorys]);
    const otherCategoryClearable = ref(true);
    
    const marketParams = ref({
      orderStatus: "",
      customerInfo: customerPhone,
      singleNumber: "",
      pageSize: 20,
      pageNo: 1,
      orgId: "",
      orderType: [],
      belongMarketClassifyList: "",
      insideMarketHandler: "",
      insideGroupUpgradeIdentify: null,
      orgSearchKey: "",
      otherDepartmentUpgraded: "",
      insideGroupUpgradeChannel: "",
      brand: "",
      category: "",
      scoreList: null,
      otherCategory,
      scCode: "",
      supplierTransferStatus: "",
      productName: "",
      productModel: ""
    });
    const statusOption = [
      {
        label: "未回复",
        value: "NOT_REPLY"
      },
      {
        label: "未解决",
        value: "REPLIED"
      },
      {
        label: "待评价",
        value: "BE_EVALUATED"
      },
      {
        label: "已取消",
        value: "CANCELED"
      },
      {
        label: "已完结",
        value: "FINISHED"
      },
      {
        label: "终止",
        value: "TERMINATION"
      }
    ];
    const total = ref(0);
    let isMyData = ref(false);
    const tableData = ref([]);
    let advancedSearch = ref(false);
    let createTimes = ref(null);
    let resolveTimes = ref(null);
    let replyTimes = ref(null);
    const tableHeader = [
      {
        name: "售服单号",
        width: 160,
        key: "orderNo",
        fixed: "left",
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
                  let statusList = ["NOT_REPLY", "REPLIED", "BE_EVALUATED"];
                  if (
                    serverType.value === "agent" &&
                    statusList.indexOf(props.row.orderStatus) > -1 &&
                    props.row.otherCategory !== "ZNMT"
                  ) {
                    viewDetail(props.row, 2);
                  } else if (
                    serverType.value === "group" &&
                    statusList.indexOf(props.row.orderStatus) > -1 &&
                    props.row.insideMarketHandlerNameList !== null &&
                    props.row.insideMarketHandlerNameList.indexOf(
                      user.fullname
                    ) > -1
                  ) {
                    viewDetail(props.row, 2);
                  } else {
                    viewDetail(props.row, 3);
                  }
                }
              }
            },
            [props.row.orderNo]
          );
        }
      },
      { name: "反馈类型", width: 120, key: "orderType", fixed: "left" },
      { name: "客户姓名", minWidth: 150, key: "customerName", fixed: "left" },
      {
        name: "客户联系电话",
        width: 120,
        key: "customerMobile",
        fixed: "left"
      },
      { name: "客户其他联系电话", width: 150, key: "customerStandbyMobile" },
      { name: "问题描述", width: 280, key: "description" },
      { name: "标题", width: 300, key: "orderTitle" },
      {
        name: "期望联系时间段",
        width: 300,
        key: "linkTime"
      },
      { name: "主合同号", width: 200, key: "mainContractNo" },
      { name: "服务单号", width: 200, key: "serviceOrderNo" },
      { name: "售服单状态", width: 120, key: "orderStatusName" },
      { name: "内务处理状态", width: 120, key: "insideMarketStatusName" },
      {
        name: "内务节点处理人",
        width: 120,
        key: "insideMarketHandlerNameList"
      },
      {
        name: "升级集团投诉",
        width: 120,
        key: "insideGroupUpgraded",
        template: (h, props) => {
          return props.row.insideGroupUpgraded ? "是" : "否";
        }
      },
      {
        name: "是否发起其他部门支持",
        width: 150,
        key: "otherDepartmentUpgraded",
        hidden: true,
        template: (h, props) => {
          return props.row.otherDepartmentUpgraded ? "是" : "否";
        }
      },
      {
        name: "其他部门处理状态",
        width: 150,
        key: "otherDepartmentUpgradeStatus",
        hidden: true,
        template: (h, props) => {
          return translateInsideMarketStatus(
            props.row.otherDepartmentUpgradeStatus
          );
        }
      },
      {
        name: "是否发起集团升级通道流程",
        width: 200,
        key: "insideGroupUpgradeChannel",
        hidden: true,
        template: (h, props) => {
          return props.row.insideGroupUpgradeChannel ? "是" : "否";
        }
      },
      {
        name: "升级内务方式",
        width: 200,
        key: "insideUpgradeWay",
        template: (h, props) => {
          let text = "";
          if (props.row.insideUpgradeWay === "SYSTEM") {
            text = "超时未回复升级内务";
          } else if (props.row.insideUpgradeWay === "MARKET") {
            text = "商场升级内务";
          }
          return text;
        }
      },
      {
        name: "集团升级通道处理状态",
        width: 150,
        key: "insideGroupUpgradeChannelStatus",
        hidden: true,
        template: (h, props) => {
          return translateInsideMarketStatus(
            props.row.insideGroupUpgradeChannelStatus
          );
        }
      },
      {
        name: "创建时间",
        width: 150,
        key: "createDt",
        type: "date"
      },
      {
        name: "应回复时间",
        width: 150,
        key: "timeoutReplyDt",
        type: "date",
        headerTooltip: "客户创建售后单后，2个工作日内应回复。"
      },
      {
        name: "应解决时间",
        width: 150,
        key: "timeoutResolutionDt",
        type: "date",
        headerTooltip:
          "客户创建售后单后，①若无遗留单，则5个工作日内须解决；②若有遗留单，则20个工作日内应解决。"
      },
      {
        name: "评价分数(5分制)",
        width: 120,
        key: "score"
      },
      { name: "创建端口", width: 120, key: "createEndpointName" },
      { name: "创建人", width: 120, key: "creator" },
      { name: "所属事业部", width: 200, key: "belongMarketClassifyName" },
      {
        name: "品牌品类",
        width: 200,
        key: "brandName",
        template: (h, props) => {
          return props.row.brandName + "-" + props.row.categoryName;
        }
      },
      {
        name: "其他品类",
        width: 200,
        key: "otherCategory",
        template: (h, props) => {
          return translateCategory(props.row.otherCategory);
        }
      },
      { name: "报修产品型号", width: 200, key: "productModel" },
      { name: "报修产品名称", width: 200, key: "productName" },
      {
        name: "转派服务商状态",
        width: 200,
        key: "supplierTransferStatus",
        template: (h, props) => {
          return translateSupplierTransferStatus(
            props.row.supplierTransferStatus
          );
        }
      },
      {
        name: "转派外部服务商",
        width: 120,
        key: "scName",
        headerTooltip: "由外部服务商跟客户对接，进行售后维修",
        template: (h, props) => {
          return translateScName(props.row);
        }
      },
      {
        name: "服务商工单创建时间",
        width: 150,
        key: "scOrderCreateDt",
        type: "date"
      },
      {
        name: "服务商处理状态",
        width: 120,
        key: "supplierProcessStatus",
        headerTooltip: "实时同步服务商处理状态，以服务商状态字典值为准"
      },

      { name: "商场名称", width: 120, key: "orgName" },
      { name: "商场简称", width: 120, key: "orgShortName", hidden: true },
      { name: "商场组织编码", width: 120, key: "orgNo" },
      { name: "店面名称", width: 120, key: "shopName" },
      { name: "门店编码", width: 120, key: "shopNo" }
    ];
    const loading = ref(false);
    let timeOutType = ref("");
    const showBack = computed(() => {
      return route.query.showBack;
    });
    const salesExportDialogRef = ref(null);
    let { ROOT_market_classify, getTreeDictData } = useDictData([
      "ROOT_market_classify"
    ]);
    const { ROOT_category, ROOT_brand, getDictData } = useDictData([
      "ROOT_category",
      "ROOT_brand"
    ]);
    const { proxy } = getCurrentInstance();
    const userSelect = ref(null);
    let receiveRange = ref("");
    let paginationIsShow = ref(false);
    let isShowOrderStatus = ref(false);
    let isMarket = ref(false);
    let supplierData = ref([]);
    getDictData();
    getTreeDictData("ROOT_market_classify").then(val => {
      getUcInfo();
    });
    // 组装参数
    const setParams = type => {
      marketParams.value.startTime =
        createTimes.value !== null ? createTimes.value[0] : null;
      marketParams.value.endTime =
        createTimes.value !== null ? createTimes.value[1] : null;
      marketParams.value.timeoutResolutionStartTime =
        resolveTimes.value !== null ? resolveTimes.value[0] : null;
      marketParams.value.timeoutResolutionEndTime =
        resolveTimes.value !== null ? resolveTimes.value[1] : null;
      marketParams.value.timeoutReplyStartTime =
        replyTimes.value !== null ? replyTimes.value[0] : null;
      marketParams.value.timeoutReplyEndTime =
        replyTimes.value !== null ? replyTimes.value[1] : null;
      if (type === "search") {
        marketParams.value.pageNo = 1;
        marketParams.value.pageSize = 20;
        marketParams.value.orgIdList = [];
        if (isMarket.value && receiveRange.value.markets) {
          receiveRange.value.markets.forEach(val => {
            marketParams.value.orgIdList.push(val.orgId);
          });
        }
        setMarketParams();
      } else if (type === "initialize" && route.query.scoreList) {
        marketParams.value.scoreList = route.query.scoreList.split(",");
      } else if (type === "pageSize") {
        marketParams.value.pageNo = 1;
        setMarketParams();
      } else if (type === "pageNo") {
        setMarketParams();
      }
      if (serverType.value === "group") {
        marketParams.value.orgId = "";
        getPersonalMarkets();
      } else {
        marketParams.value.belongMarketClassifyList = null;
        marketParams.value.orgId = user.attributes.orgId;
      }
      if (provinceAndMidchannel.value && provinceAndMidchannel.value.isMyData) {
        marketParams.value.provinceList =
          provinceAndMidchannel.value.data.province || [];
        marketParams.value.midChannelList =
          provinceAndMidchannel.value.data.midChannel || [];
      } else {
        marketParams.value.provinceList = [];
        marketParams.value.midChannelList = [];
      }
      if (isMyData.value) {
        marketParams.value.insideMarketHandler = user.id;
        marketParams.value.orderStatusList = marketParams.value.orderStatus
          ? []
          : ["BE_EVALUATED", "CANCELED", "NOT_REPLY", "REPLIED"];
      } else {
        marketParams.value.insideMarketHandler = "";
        marketParams.value.orderStatusList = [];
      }
      let params = JSON.parse(JSON.stringify(marketParams.value));
      params.belongMarketClassifyList =
        params.belongMarketClassifyList !== null
          ? [params.belongMarketClassifyList]
          : null;
      params.orderType !== ""
        ? (params.orderType = params.orderType.join("|"))
        : "";

      return params;
    };
    const search = type => {
      loading.value = true;
      paginationIsShow.value = false;
      consumerSalesService
        .getOrderPage(setParams(type))
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data.records.map(item => {
              item.createEndpointName =
                item.createEndpoint === "MARKET"
                  ? "商场代发起"
                  : item.createEndpoint === "GROUP"
                  ? "集团代发起"
                  : "消费者发起";
              item.orderStatusName = translateOrderStatus(item.orderStatus);
              item.insideMarketStatusName = translateInsideMarketStatus(
                item.insideMarketStatus
              );
              item.linkTime = translateLinkTime(
                item.acceptContactDtStart,
                item.acceptContactDtEnd
              );
              return item;
            });
            total.value = res.data.data.total;
          }
        })
        .finally(() => {
          loading.value = false;
          paginationIsShow.value = true;
        });
    };
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    const start = type => {
      if (type == 7) {
        router.push(
          {
            name: "installApplyDq",
            query: { type: "sales" }
          }
          // { path: "/consumerSalesService/installApplyDq", title: "电器报修" }
        );
        return;
      }
      const _query = {};
      _query.pageType = type; // 1发起2处理3查看4转派
      _query.serverType = serverType.value; // 1发起2处理3查看
      router.push({
        name: "consumerSalesServiceStart",
        query: _query
      });
    };
    const viewDetail = (row, type, tabName) => {
      const _query = {};
      _query.no = row.orderNo;
      _query.pageType = type; // 1发起2处理3查看
      _query.tabName = tabName; // 详情初始化哪个tab
      _query.serverType = serverType.value; // agrent经销商,group集团
      routeToWithIframe({
        name: "consumerSalesServiceDetails",
        params: {
          id: row.id
        },
        query: _query
      });
    };
    const exportDataBefore = () => {
      salesExportDialogRef.value.openDialog(createTimes.value);
    };
    const exportData = (data) => {
      loading.value = true;
      var date = new Date();
      var year = String(date.getFullYear());
      var month = String(date.getMonth() + 1);
      var strDate = String(date.getDate());
      if (month < 10) {
        month = "0" + month;
      }
      if (strDate < 10) {
        strDate = "0" + strDate;
      }
      let time = year + month + strDate;
      let ajaxParams = setParams();
      ajaxParams.startTime =
        data !== null ? data[0] : null;
      ajaxParams.endTime =
        data !== null ? data[1] : null;
      consumerSalesService
        .excelExport(ajaxParams)
        .then(res => {
          if (res.status === 200) {
            const eleLink = document.createElement("a");
            eleLink.download = "售服单导出" + time + ".xlsx";
            eleLink.style.display = "none";
            eleLink.href = URL.createObjectURL(res.data);
            document.body.appendChild(eleLink);
            eleLink.click();
            document.body.removeChild(eleLink);
          }
          loading.value = false;
        })
        .catch(error => {
          console.error(error);
        });
    };
    // 判断是集团端/还是经销商端
    const judgementServerType = () => {
      ["oppein", "oppein.com"].includes(user.attributes.departmentType)
        ? (serverType.value = "group")
        : (serverType.value = "agent");
      let otherDepartmentUpgradedindex = tableHeader.findIndex(
        item => item.key === "otherDepartmentUpgraded"
      );
      let otherDepartmentUpgradeStatusindex = tableHeader.findIndex(
        item => item.key === "otherDepartmentUpgradeStatus"
      );
      let insideGroupUpgradeChannelindex = tableHeader.findIndex(
        item => item.key === "insideGroupUpgradeChannel"
      );
      let insideGroupUpgradeChannelStatusindex = tableHeader.findIndex(
        item => item.key === "insideGroupUpgradeChannelStatus"
      );
      let orgShortNameindex = tableHeader.findIndex(
        item => item.key === "orgShortName"
      );

      if (serverType.value == "group") {
        tableHeader[otherDepartmentUpgradedindex].hidden = false;
        tableHeader[otherDepartmentUpgradeStatusindex].hidden = false;
        tableHeader[insideGroupUpgradeChannelindex].hidden = false;
        tableHeader[insideGroupUpgradeChannelStatusindex].hidden = false;
        tableHeader[orgShortNameindex].hidden = false;
      }
    };
    judgementServerType();

    const translateLinkTime = (start, end) => {
      let startTime = start ? utils.formatDate(start) : "";
      let endTime = end ? utils.formatDate(end) : "";
      if (!start && !end) return "";
      return startTime + " 至 " + endTime;
    };
    const translateOrderStatus = val => {
      let text = "";
      switch (val) {
        case "NOT_REPLY":
          text = "未回复";
          break;
        case "REPLIED":
          text = "未解决";
          break;
        case "CANCELED":
          text = "已取消";
          break;
        case "BE_EVALUATED":
          text = "待评价";
          break;
        case "FINISHED":
          text = "已完结";
          break;
        case "TERMINATION":
          text = "终止";
          break;
        default:
          break;
      }
      return text;
    };
    const translateInsideMarketStatus = val => {
      let text = "";
      switch (val) {
        case "NO_PROCESS":
          text = "无需处理";
          break;
        case "PROCESSING":
          text = "处理中";
          break;
        case "PROCESSED":
          text = "处理完毕";
          break;
        default:
          break;
      }
      return text;
    };
    const translateSupplierTransferStatus = val => {
      let text = "";
      switch (val) {
        case "NEED_TRANSFER":
          text = "待转派服务商";
          break;
        case "TRANSFERED":
          text = "已派单";
          break;
        case "INNER_CANCELED":
          text = "内务取消转派";
          break;
        case "FAILURE":
          text = "派单失败";
          break;
        case "CUSTOMER_CANCELED":
          text = "客户主动取消";
          break;
        default:
          break;
      }
      return text;
    };

    const getRouteParams = val => {
      marketParams.value.insideGroupUpgraded = "";
      switch (val) {
        case "consumerSalesServiceListAll":
          marketParams.value.orderStatus = "";
          isShowOrderStatus.value = true;
          break;
        case "consumerSalesServiceListReplyTimeOut":
          timeOutType.value = "timeoutReply";
          isShowOrderStatus.value = true;
          break;
        case "consumerSalesServiceListDealTimeOut":
          timeOutType.value = "timeoutResolution";
          isShowOrderStatus.value = true;
          break;
        case "consumerSalesServiceListEscalation":
          marketParams.value.insideGroupUpgradeIdentify = [
            "C_UPGRADE",
            "M_UPGRADE"
          ];
          isShowOrderStatus.value = true;
          break;
        case "consumerSalesServiceListNoReply":
          isShowOrderStatus.value = false;

          marketParams.value.orderStatus = "NOT_REPLY";
          break;
        case "consumerSalesServiceListReplied":
          isShowOrderStatus.value = false;
          marketParams.value.orderStatus = "REPLIED";
          break;
        case "consumerSalesServiceListEvaluated":
          isShowOrderStatus.value = false;
          marketParams.value.orderStatus = "BE_EVALUATED";
          break;
        case "consumerSalesServiceListFinished":
          isShowOrderStatus.value = false;
          marketParams.value.orderStatus = "FINISHED";
          break;
        case "consumerSalesServiceListCanceled":
          isShowOrderStatus.value = false;
          marketParams.value.orderStatus = "CANCELED";
          break;
        default:
          isShowOrderStatus.value = true;
          break;
      }
    };
    const isShowHandle = row => {
      let insideMarketHandlerNameList = [];
      if (row.insideMarketHandlerNameList !== null) {
        insideMarketHandlerNameList = row.insideMarketHandlerNameList.split(
          ","
        );
      }
      if (
        serverType.value === "agent" &&
        (row.orderStatus === "NOT_REPLY" ||
          row.orderStatus === "REPLIED" ||
          row.orderStatus === "BE_EVALUATED") &&
        row.otherCategory !== "ZNMT"
      ) {
        return true;
      } else if (
        serverType.value === "group" &&
        insideMarketHandlerNameList.some(val => val === user.fullname) &&
        (row.orderStatus === "NOT_REPLY" ||
          row.orderStatus === "REPLIED" ||
          row.orderStatus === "BE_EVALUATED")
      ) {
        return true;
      } else {
        return false;
      }
    };
    const isShowtrans = row => {
      // 集团 && （未回复 || 未解决 || 待评价） && 品类不为空
      if (
        serverType.value === "group" &&
        (row.orderStatus === "NOT_REPLY" ||
          row.orderStatus === "REPLIED" ||
          row.orderStatus === "BE_EVALUATED") &&
        row.otherCategory !== null
      ) {
        return true;
      }
    };
    const enterFn = function(e) {
      if (e.keyCode == 13) {
        search("search");
      }
    };

    const getUcInfo = () => {
      ucApi.getCurrentUser({ platformType: "ASSP_CS" }).then(res => {
        if (res.data.status) {
          let roleList = res.data.roleList;
          console.log('roleList', roleList)
          const user = JSON.parse(sessionStorage.getItem("currentUser"));
          let belongMarketClassify = user.allBelongClassify[0];
          // 存在售服平台-集团管理员、售服平台-超级管理员：选项值显示全量事业线，默认选中第一个（因为目前只有衣柜所有默认选中衣柜）
          if (
            roleList.some(
              val =>
                ["assp_cs_group_admin",
                 "assp_cs_super_admin",
                 "assp_cs_toilet_inside_market_reserve",
                 "assp_cs_kitchen_inside_market",
                 "assp_cs_smart_Home_inside_market_reserve"].includes(val.code)
            )
          ) {
            ROOT_market_classify.value.unshift({
              value: null,
              label: "全部"
            });
            if (
              marketParams.value.belongMarketClassifyList === "" ||
              marketParams.value.belongMarketClassifyList === null ||
              marketParams.value.belongMarketClassifyList === undefined
            ) {
              marketParams.value.belongMarketClassifyList = null;
            }
          } else {
            const user = JSON.parse(sessionStorage.getItem("currentUser"));
            marketParams.value.belongMarketClassifyList =
              user.allBelongClassify[0];
            if (marketParams.value.belongMarketClassifyList === "OP-YXZNBM") {
              ROOT_market_classify.value = [
                { value: "OP-YXZNBM", label: "营销职能部门" }
              ];
            } else {
              ROOT_market_classify.value = ROOT_market_classify.value.filter(
                item => user.allBelongClassify.includes(item.value)
              );
            }
          }
          proxy.$forceUpdate();
          if (user.attributes.departmentType.toLowerCase() === "oppein.com") {
            getMarketParams();
          }
          setOtherCategory(roleList);
          search("initialize");
        }
      });
    };
    const setOtherCategory = (roleList) => {
      if (
        roleList.some(
          val =>
            ["assp_cs_group_admin", "assp_cs_super_admin"].includes(val.code)
        )
      ) {
        return ;
      }
      if (
        roleList.some(
          val =>
            ["assp_cs_toilet_inside_market_reserve"].includes(val.code)
        )
      ) {
        otherCategoryClearable.value = false;
        marketParams.value.otherCategory = "ZNMT";
        localOtherCategorys.value = localOtherCategorys.value.filter(
          item => ['ZNMT', 'WYBZP'].includes(item.key)
        );
      } else if (
        roleList.some(
          val =>
            ["assp_cs_kitchen_inside_market"].includes(val.code)
        )
      ) {
        otherCategoryClearable.value = false;
        marketParams.value.otherCategory = "CDBH";
        localOtherCategorys.value = localOtherCategorys.value.filter(
          item => ['CDBH'].includes(item.key)
        );
      } else if (
        roleList.some(
          val =>
            ["assp_cs_smart_Home_inside_market_reserve"].includes(val.code)
        )
      ) {
        otherCategoryClearable.value = false;
        marketParams.value.otherCategory = "ZNJJYZM";
        localOtherCategorys.value = localOtherCategorys.value.filter(
          item => ['ZNJJYZM'].includes(item.key)
        );
      }
    };
    const setMarketParams = () => {
      sessionStorage.setItem(route.name, JSON.stringify(marketParams.value));
    };
    const getMarketParams = () => {
      let params = JSON.parse(sessionStorage.getItem(route.name));
      Object.assign(marketParams.value, params);
    };
    const translateCategory = value => {
      let text = "";
      switch (value) {
        case "CDBH":
          text = "百货电器";
          break;
        case "ZNMT":
          text = "智能马桶";
          break;
        case "WYBZP":
          text = "卫浴标准品";
          break;
        case "ZNJJYZM":
          text = "智能家居与照明";
          break;
        default:
          break;
      }
      return text;
    };
    const translateBrandCategory = value => {
      let text = "";
      switch (value) {
        case "CDBH":
          text = "百货电器";
          break;
        case "ZNMT":
          text = "卫浴";
          break;
        case "WYBZP":
          text = "卫浴";
          break;
        case "ZNJJYZM":
          text = "智能家居与照明";
          break;
        default:
          break;
      }
      return text;
    };
    const translateScName = row => {
      let text = row.scName;
      if (
        ["WYBZP", "ZNMT"].includes(row.otherCategory) &&
        serverType.value === "agent" &&
        text
      ) {
        text = "外部服务商";
      }
      return text;
    };
    onMounted(() => {
      document.addEventListener("keyup", enterFn);
      getRouteParams(route.name);
      // getMarketParams();
    });
    onUnmounted(() => {
      document.removeEventListener("keyup", enterFn);
    });
    const openUserSelect = () => {
      userSelect.value.showDialog();
    };
    const getPersonalMarkets = () => {
      consumerSalesService.getPersonalMarkets({ userId: user.id }).then(res => {
        if (res) {
          receiveRange.value = {
            markets: JSON.parse(res.data.data.marketsJson)
          };
        }
      });
    };
    const savePersonalMarkets = () => {
      consumerSalesService
        .saveOrUpdate({
          userId: user.id,
          marketsJson: JSON.stringify(receiveRange.value.markets)
        })
        .then(res => {
          search("search");
        });
    };
    const selectedExpectTime = val => {
      if (val !== null && createTimes.value[1]) {
        createTimes.value[1] = createTimes.value[1] + 86399999;
      }
    };
    const selectedResolveTimes = val => {
      if (val !== null && resolveTimes.value[1]) {
        resolveTimes.value[1] = resolveTimes.value[1] + 86399999;
      }
    };
    const selectedReplayTimes = val => {
      if (val !== null && replyTimes.value[1]) {
        replyTimes.value[1] = replyTimes.value[1] + 86399999;
      }
    };
    const getMessageToGrandp = val => {
      setTimeout(() => {
        savePersonalMarkets();
      }, 0);
    };
    const supplierList = data => {
      consumerSalesService
        .supplierList({ status: "EFFECTIVE" })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            supplierData.value = res.data.data;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    watch(timeOutType, (newValue, oldValue) => {
      if (timeOutType.value == "timeoutReply") {
        marketParams.value.timeoutReply = true;
        marketParams.value.timeoutResolution = null;
      } else if (timeOutType.value === "timeoutResolution") {
        marketParams.value.timeoutResolution = true;
        marketParams.value.timeoutReply = null;
      } else {
        marketParams.value.timeoutReply = null;
        marketParams.value.timeoutResolution = null;
      }
    });
    watch([isMyData, isMarket], (newValue, old) => {
      search("search");
    });
    watch(advancedSearch, (newValue, oldValue) => {
      if (!newValue) {
        if (
          marketParams.value.otherDepartmentUpgraded !== "" ||
          marketParams.value.insideGroupUpgradeChannel !== "" ||
          createTimes.value !== null ||
          resolveTimes.value !== null ||
          replyTimes.value !== null ||
          marketParams.value.orgSearchKey !== "" ||
          marketParams.value.scoreList !== null
        ) {
          marketParams.value.otherDepartmentUpgraded = "";
          marketParams.value.insideGroupUpgradeChannel = "";
          marketParams.value.insideGroupUpgradeChannel = "";
          marketParams.value.orgSearchKey = "";
          marketParams.value.scoreList = null;
          createTimes.value = null;
          resolveTimes.value = null;
          replyTimes.value = null;
          search();
        }
      }
    });
    supplierList();
    return {
      router,
      marketParams,
      loading,
      search,
      viewDetail,
      tableHeader,
      tableData,
      total,
      statusOption,
      start,
      exportData,
      exportDataBefore,
      serverType,
      judgementServerType,
      getRouteParams,
      timeOutType,
      showBack,
      isMyData,
      isShowHandle,
      isShowOrderStatus,
      ROOT_market_classify,
      ROOT_category,
      ROOT_brand,
      userSelect,
      openUserSelect,
      getPersonalMarkets,
      receiveRange,
      isMarket,
      savePersonalMarkets,
      paginationIsShow,
      advancedSearch,
      createTimes,
      selectedExpectTime,
      getMessageToGrandp,
      resolveTimes,
      replyTimes,
      selectedResolveTimes,
      selectedReplayTimes,
      getMarketParams,
      setMarketParams,
      translateCategory,
      isShowtrans,
      translateSupplierTransferStatus,
      provinceAndMidchannel,
      supplierList,
      supplierData,
      translateBrandCategory,
      salesExportDialogRef,
      localOtherCategorys,
      otherCategoryClearable
    };
  }
});
</script>
<style lang="scss" scoped>
::v-deep {
  .search-container .el-col {
    margin-bottom: 5px;
  }
  .generalSelect {
    position: absolute;
    right: 0;
  }
  .generalSelect > .el-select {
    visibility: hidden;
  }
  .handleCol {
    > div {
      top: 1.5px;
      .el-dropdown {
        right: -12px !important;
      }
    }
  }
}
.isAll {
  margin: auto 10px;
}
.switchText {
  display: inline-block;
  font-size: 14px;
  color: #303133;
  font-weight: 500;
  vertical-align: middle;
}
.myMarket {
  cursor: pointer;
  text-decoration: underline;
}
.market-list {
  padding: 15px;
  .search-container {
    margin-bottom: 12px;
  }
  .pagination {
    text-align: right;
  }
}
.activeText {
  color: var(--primary-color);
}
.timeLabel {
  display: inline-block;
  width: 100px;
}
.advancedSearch {
  transition: 0.5s all;
  box-sizing: border-box;
  > div {
    display: inline-block;
    padding-right: 10px;
  }
}
.openAdvancedSearch {
  transform: scaleY(1);
  max-height: 500px;
  opacity: 1;
}
.closeAdvancedSearch {
  transform: scaleY(0);
  max-height: 0;

  opacity: 0;
}
.advancedSearchItem {
  margin-bottom: 5px;
}
.replayTimeLabel,
.resolveTimeLabel {
  display: inline-block;
  width: 88px;
}
</style>
