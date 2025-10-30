<template>
  <div v-loading="loading">
    <el-row :gutter="10">
      <el-col :span="3">
        <el-select
          v-model="searchParams.status"
          placeholder="流程状态"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in statusDic"
            :key="item.key"
            :label="item.value"
            :value="item.key"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="3">
        <el-select
          v-model="searchParams.groupNodeId"
          placeholder="当前节点"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in groupNodeList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="2">
        <el-select
          v-model="searchParams.category"
          placeholder="一级品类"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in ROOT_category"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="2">
        <el-select
          v-model="searchParams.accepted"
          placeholder="是否接单"
          style="width: 100%;"
          clearable
        >
          <el-option label="是" value="是"></el-option>
          <el-option label="否" value="否"></el-option>
        </el-select>
      </el-col>
      <el-col :span="2">
        <el-select
          v-model="searchParams.is_leaflet"
          placeholder="是否传单"
          style="width: 100%;"
          clearable
        >
          <el-option label="是" value="是"></el-option>
          <el-option label="否" value="否"></el-option>
        </el-select>
      </el-col>
      <el-col :span="2">
        <el-select
          v-model="searchParams.bpm_sync_status"
          placeholder="结算状态"
          style="width: 100%;"
          clearable
        >
          <el-option label="未同步" value="SYNC_NONE"></el-option>
          <el-option label="同步成功" value="SUCCESS"></el-option>
          <el-option label="同步失败" value="SYNC_ERROR"></el-option>
        </el-select>
      </el-col>
      <el-col :span="3">
        <el-input
          v-model="searchParams.apply_gaiz_no"
          clearable
          placeholder="单号精确查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-input
          v-model="searchParams.production_order_contract_no"
          clearable
          placeholder="原单工厂合同自编号精确查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-input
          v-model="searchParams.customer_phone"
          clearable
          placeholder="客户手机号精确查询"
        ></el-input>
      </el-col>
      <el-col :span="3" style="margin-top: 10px;">
        <el-input
          v-model="searchParams.org_name"
          clearable
          placeholder="商场名称关键字模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="5" style="margin-top: 10px;">
        <el-input
          v-model="searchParams.gaiz_desc"
          clearable
          placeholder="改制需求描述模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="4" style="margin-top: 10px;">
        <el-input
          v-model="searchParams.gaizhi_point_desc"
          clearable
          placeholder="经销商对应改制点模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="4" style="margin-top: 10px;">
        <el-input
          v-model="searchParams.mtds_order_contract_no"
          clearable
          placeholder="内部代传遗留单号模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="7" style="margin-top: 10px;">
        <el-date-picker
          v-model="searchParams.startTime"
          type="daterange"
          range-separator="至"
          start-placeholder="发起开始时间"
          end-placeholder="发起结束时间"
          value-format="timestamp"
          :default-time="['00:00:00', '23:59:59']"
        >
        </el-date-picker>
      </el-col>
    </el-row>
    <el-row :gutter="10" style="margin: 1em 0;">
      <el-col
        :span="4"
        style="text-align: left;width:180px;line-height:2.4"
        v-if="isOppein"
      >
        <span class="switchText" :class="{ activeText: !isMyData }">全部</span>
        &nbsp;
        <el-switch class="isAll" v-model="isMyData"> </el-switch>&nbsp;
        <span class="switchText" :class="{ activeText: isMyData }"
          >我的待办</span
        >
      </el-col>
      <el-col :span="10">
        <el-button type="primary" @click="resetSearch">搜索</el-button>
        <el-button type="primary" size="small" @click="exportInfoList"
          >导出</el-button
        >
        <el-button
          type="primary"
          size="small"
          icon="el-icon-plus"
          v-if="hasPermission('changeSizeStart', ['ASSP', 'MTDS', 'ASSP_CS'])"
          @click="toStart"
          >发起改制</el-button
        >
        <el-tooltip
          effect="dark"
          content="若需要五金重新发货、板件开孔/开槽等较复杂的工艺，请下遗留单。"
          placement="top-start"
        >
          <el-button
            type="primary"
            size="small"
            v-if="!isOppein"
            @click="viewAllOrder"
            ><i class="el-icon-question" style="padding-right: 5px;"></i
            ><i class="el-icon-plus"></i>新增遗留单</el-button
          >
        </el-tooltip>
      </el-col>
      <el-col :span="2" style="float: right;">
        <el-button
          type="primary"
          size="small"
          icon="el-icon-document"
          v-if="!isOppein"
          @click="openDraftList"
          plain
          >我的草稿</el-button
        >
      </el-col>
      <el-col :span="24">
        <div style="padding: 12px 0 0;">
          接单且未传单的办结单，属于【改制】触发结算。接单且传单的办结单，属于【制造系统】触发结算。
        </div>
      </el-col>
    </el-row>
    <div>
      <template>
        <op-table
          @selection-change="handleSelectionChange"
          :data="tableData"
          table-id="qualityFeedbackList_spacialList"
          route-name-id
        >
          <op-column
            label="操作"
            width="180"
            fixed="left"
            init-displayed-column
          >
            <template slot-scope="scope">
              <el-button
                type="text"
                v-if="canDealTask(scope.row)"
                @click="dealTask(scope.row)"
                >处理</el-button
              >
              <el-button
                type="text"
                v-if="
                  scope.row.status == 'END' &&
                    scope.row.dyfo_gaiz_apply_ba.accepted == '是'
                "
                @click="viewProductionProgress(scope.row)"
                >查看生产进度</el-button
              >
              <el-button
                type="text"
                v-if="
                  hasPermission('changeSizeSettlement', 'ASSP_CS') ||
                    (isInstallServiceReporter &&
                      scope.row.status == 'END' &&
                      scope.row.dyfo_gaiz_apply_ba.accepted == '是' &&
                      scope.row.dyfo_gaiz_apply_ba.is_leaflet == '' &&
                      (scope.row.dyfo_gaiz_apply_ba.bpm_sync_status ==
                        'SYNC_ERROR' ||
                        scope.row.dyfo_gaiz_apply_ba.bpm_sync_status == ''))
                "
                @click="settlement(scope.row)"
                >发起结算</el-button
              >
            </template>
          </op-column>
          <op-column
            v-for="column in tableHeader"
            :key="column.prop"
            :type="column.type"
            :width="column.width"
            :label="column.label"
            :template="column.template"
            :tooltip-template="column.tooltipTemplate"
            :prop="column.prop"
            :fixed="column.fixed"
            :show-tooltip="column.showTooltip"
          >
          </op-column>
        </op-table>
      </template>

      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        :page-sizes="[20, 50, 100, 200, 300]"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      >
        <template>
          <span style="color: var(--primary-color);text-align: center;">{{
            pageParams.pageNo
          }}</span>
        </template>
      </el-pagination>
    </div>
    <startSettlement
      ref="startSettlement"
      @updataList="search()"
    ></startSettlement>
    <DraftList ref="draftList"></DraftList>
    <ProcessList :isShow.sync="isShow" :orderSelfId="orderSelfId"></ProcessList>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  watch,
  getCurrentInstance,
  onMounted
} from "vue-demi";
import { Message } from "element-ui";
import elementDate from "element-ui/lib/utils/date";
import { getFlowCenterParams } from "@/helper";
import useUserInfo from "@/hooks/useUserInfo";
import { HookFunction } from "@oppein/oppein-component";
import { useLinkToIframe } from "@/hooks/useLinkToIframe";
const { useDictData } = HookFunction;
import flowCenter from "@/api/flowCenter";
import ucApi from "@/api/uc";
import { downloadFile } from "@/helper/tool";
import consumerSalesService from "@/api/consumerSalesService";
import {
  SPECIAL_APPLY,
  BASES,
  NODES_NAME,
  DELAY_OPTIONS,
  RESPONSE_CATEGORY
} from "./constract";
import ImagePreview from "@/components/common/ImagePreview";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
import Permission from "@/views/yiguiShopSample/hooks/permission";
import startSettlement from "./components/startSettlement";
import ProcessList from "./components/processList";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import DraftList from "./components/draftList.vue";

export default defineComponent({
  props: {
    no: {
      type: String,
      default: ""
    },
    title: {
      type: String,
      default: ""
    },
    handleDealTask: {
      type: Function,
      default: () => {}
    },
    handleViewInfo: {
      type: Function,
      default: () => {}
    }
  },
  components: {
    startSettlement,
    DraftList,
    ProcessList
  },
  mixins: [Permission],
  setup(props) {
    const {
      userId,
      allBelongClassify,
      isOppein,
      hasAuthority,
      orgNo
    } = useUserInfo();
    const vm = getCurrentInstance();
    const { $refs } = proxyGetCurrentInstance();
    const route = useRoute();
    const router = useRouter();
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER,
      route.query.forceVueRouter === "force"
    );
    const isShow = ref(false);
    const orderSelfId = ref("");
    const isInstallServiceReporter = ref(false);
    // 搜索参数
    const searchParams = ref({
      groupNodeId: "",
      category: "",
      accepted: "",
      is_leaflet: "",
      bpm_sync_status: "",
      production_order_contract_no: "",
      customer_phone: "",
      org_name: "",
      gaiz_desc: "",
      status: "",
      gaizhi_point_desc: "",
      mtds_order_contract_no: "",
      apply_gaiz_no: "",
      startTime: []
    });
    const startSettlement = ref(null);
    const isMyData = ref(false);
    const groupNodeList = ref([
      { label: "安装师傅发起", value: "Activity_064vchw" },
      { label: "经销商售后审核", value: "Activity_1u6wmnt" },
      { label: "改制点师傅接单", value: "Activity_0lizfe2" },
      { label: "改制点师傅包装", value: "Activity_0cxxf0x" },
      { label: "改制点师傅发货", value: "Activity_17zuikl" }
    ]);

    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });
    function viewInfo(row) {
      props.handleViewInfo(row, props.title);
    }
    function viewDeduction(orderNo) {
      routeToWithIframe({
        name: "qualityFeedbackBpmList",
        query: { orderNo }
      });
    }
    function viewProductionProgress(row) {
      isShow.value = true;
      orderSelfId.value = row.dyfo_gaiz_apply_ba.mtds_order_id;
    }

    // 搜索
    const {
      getDictData,
      getTreeDictData,
      ROOT_category,
      ROOT_ASSP_CS_liability_category,
      ROOT_ASSP_CS_appearance_category,
      ROOT_ASSP_CS_liability_category_market_category_market_install
    } = useDictData([
      "ROOT_ASSP_CS_liability_category",
      "ROOT_ASSP_CS_appearance_category",
      "ROOT_ASSP_CS_liability_category_market_category_market_install",
      "ROOT_category" // 品类
    ]);
    getDictData();
    getTreeDictData("ROOT_ASSP_CS_liability_category");
    getTreeDictData("ROOT_ASSP_CS_appearance_category");

    watch(isMyData, value => {
      if (value) {
        searchParams.value.status = "APPLYING";
      }
      search();
    });

    const statusDic = [
      { value: "审批中", key: "APPLYING" },
      { value: "驳回", key: "REJECT" },
      { value: "异常", key: "ERROR" },
      { value: "办结", key: "END" },
      { value: "终止", key: "STOP" },
      { value: "已删除", key: "DELETED" }
    ];
    const loading = ref(false);
    const tableData = ref([]);
    const tableHeader = ref([
      {
        label: "单号",
        prop: "apply_gaiz_no",
        width: 200,
        fixed: "left",
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  viewInfo(props.row);
                }
              }
            },
            props.row.dyfo_gaiz_apply_ba.apply_gaiz_no
          );
        }
      },
      {
        label: "改制点名称",
        prop: "dyfo_gaiz_apply_ba.gaiz_addr",
        width: 120,
        fixed: "left"
      },
      {
        label: "内部代传遗留单号",
        prop: "dyfo_gaiz_apply_ba.mtds_order_contract_no",
        fixed: "left",
        width: 200,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  showMtdsIframeDialog(props.row);
                }
              }
            },
            props.row.dyfo_gaiz_apply_ba.mtds_order_contract_no
          );
        }
      },
      {
        label: "原单工厂合同自编号",
        prop: "dyfo_gaiz_apply_ba.production_order_contract_no",
        fixed: "left",
        width: 200,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  showIframeDialog(props.row);
                }
              }
            },
            props.row.dyfo_gaiz_apply_ba.production_order_contract_no
          );
        }
      },
      {
        label: "一级品类",
        prop: "dyfo_gaiz_apply_item.fir_category_name",
        width: 100,
        fixed: "left"
      },
      {
        label: "商场名称",
        prop: "dyfo_gaiz_apply_ba.org_name",
        width: 100
      },
      {
        label: "流程状态",
        prop: "status",
        width: 120,
        template: (h, props) => {
          let statusName = "";
          statusDic.some(item => {
            if (item.key === props.row.status) {
              statusName = item.value;
              return true;
            }
            return false;
          });
          return statusName;
        }
      },
      {
        label: "当前节点",
        prop: "groupTaskName",
        width: 120,
        template: (h, props) => {
          return (
            props.row.groupTaskAliasName || props.row.groupTaskName || "已完结"
          );
        }
      },
      {
        label: "当前节点处理人",
        prop: "groupUserName",
        width: 120
      },
      {
        label: "改制需求描述",
        prop: "dyfo_gaiz_apply_item.gaiz_desc",
        width: 250
      },
      {
        label: "改制附件",
        prop: "dyfo_gaiz_apply_item.gaiz_attach",
        width: 120,
        template: (h, props) => {
          if (
            !props.row.dyfo_gaiz_apply_item.gaiz_attach ||
            props.row.dyfo_gaiz_apply_item.gaiz_attach == "[]"
          ) {
            return "-";
          } else {
            return h(
              "el-link",
              {
                props: {
                  type: "primary"
                },
                on: {
                  click: () => {
                    viewAttachment(props.row.dyfo_gaiz_apply_item.gaiz_attach);
                  }
                }
              },
              "查看"
            );
          }
        }
      },
      {
        label: "改制方式",
        prop: "dyfo_gaiz_apply_item.gaiz_method",
        width: 120
      },
      {
        label: "新板·长(mm)",
        prop: "dyfo_gaiz_apply_item.new_board_length",
        width: 120
      },
      {
        label: "新板·宽(mm)",
        prop: "dyfo_gaiz_apply_item.new_board_width",
        width: 120
      },
      {
        label: "新板·厚(mm)",
        prop: "dyfo_gaiz_apply_item.new_board_height",
        width: 120
      },
      // {
      //   label: "经销商需付金额(元)",
      //   prop: "dyfo_gaiz_apply_item.distributor_amount_format",
      //   width: 120
      // },
      {
        label: "申请扣款流水号",
        prop: "dyfo_gaiz_apply_ba.sqkk_id",
        width: 280,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  viewDeduction(props.row.dyfo_gaiz_apply_ba.sqkk_id);
                }
              }
            },
            props.row.dyfo_gaiz_apply_ba.sqkk_id
          );
        }
      },
      {
        label: "同步BPM状态",
        prop: "dyfo_gaiz_apply_ba.bpm_sync_status_desc",
        width: 120
      },
      {
        label: "结算状态",
        prop: "dyfo_gaiz_apply_ba.transfer_status_desc",
        width: 120
      },
      {
        label: "经销商对应改制点信息",
        prop: "gaizhi_point_desc",
        width: 250,
        template: (h, props) => {
          const data = props.row.dyfo_gaiz_apply_ba;
          return h("div", [
            h(
              "div",
              `联系人：${data.gaiz_addr_contact} 联系方式：${data.gaiz_addr_phone}`
            ),
            h("div", `地址：${data.gaiz_addr_info}`)
          ]);
        }
      },
      {
        label: "申请人员",
        prop: "dyfo_gaiz_apply_ba.applicant_name",
        width: 100
      },
      {
        label: "申请人电话",
        prop: "dyfo_gaiz_apply_ba.applicant_phone",
        width: 100
      },
      {
        label: "发起时间",
        prop: "startTime",
        width: 160,
        type: "date"
      },
      {
        label: "经销商售后审核人",
        prop: "dyfo_gaiz_apply_ba.distributor_assignee",
        width: 100
      },
      {
        label: "经销商售后审核时间",
        prop: "dyfo_gaiz_apply_ba.distributor_audit_dt",
        width: 160,
        type: "date"
      },
      {
        label: "是否接单",
        prop: "dyfo_gaiz_apply_ba.accepted",
        width: 100
      },
      {
        label: "是否传单",
        prop: "dyfo_gaiz_apply_ba.is_leaflet",
        width: 100
      },
      {
        label: "接单操作人",
        prop: "dyfo_gaiz_apply_ba.accept_op",
        width: 100
      },
      {
        label: "接单操作时间",
        prop: "dyfo_gaiz_apply_ba.accept_time",
        width: 160,
        type: "date"
      },
      {
        label: "不接单原因",
        prop: "dyfo_gaiz_apply_ba.non_accept_reason",
        width: 180
      },
      {
        label: "排批时间",
        prop: "dyfo_gaiz_apply_ba.scheduling_dt",
        width: 160,
        type: "date"
      },
      {
        label: "包装人",
        prop: "dyfo_gaiz_apply_ba.packer",
        width: 100
      },
      {
        label: "包装时间",
        prop: "dyfo_gaiz_apply_ba.pack_time",
        width: 160,
        type: "date"
      },
      {
        label: "进仓时间",
        prop: "dyfo_gaiz_apply_ba.entry_dt",
        width: 160,
        type: "date"
      },
      {
        label: "发货人",
        prop: "dyfo_gaiz_apply_ba.shipper",
        width: 100
      },
      {
        label: "发货时间",
        prop: "dyfo_gaiz_apply_ba.ship_time",
        width: 160,
        type: "date"
      },
      {
        label: "发货备注",
        prop: "dyfo_gaiz_apply_ba.ship_notes",
        width: 180
      },
      {
        label: "客户姓名",
        prop: "dyfo_gaiz_apply_ba.customer_name",
        width: 100
      },
      {
        label: "客户电话",
        prop: "dyfo_gaiz_apply_ba.customer_phone",
        width: 100
      },
      {
        label: "客户地址",
        prop: "dyfo_gaiz_apply_ba.customer_addr",
        width: 180
      },
      {
        label: "二级品类",
        prop: "dyfo_gaiz_apply_item.sec_category_name",
        width: 100
      },
      {
        label: "部件名称",
        prop: "dyfo_gaiz_apply_item.part_name",
        width: 100
      },
      {
        label: "板件UPI",
        prop: "dyfo_gaiz_apply_item.board_UPI",
        width: 120
      },
      {
        label: "空间产品",
        prop: "dyfo_gaiz_apply_ba.space_product",
        width: 100
      },
      {
        label: "组织编码",
        prop: "dyfo_gaiz_apply_ba.org_no",
        width: 120
      },
      {
        label: "门店名称",
        prop: "dyfo_gaiz_apply_ba.shop_name",
        width: 120
      },
      {
        label: "门店编码",
        prop: "dyfo_gaiz_apply_ba.shop_no",
        width: 160
      },
      {
        label: "所属事业线",
        prop: "dyfo_gaiz_apply_ba.belong_market_classify_name",
        width: 180
      }
    ]);

    // 添加草稿对话框的引用
    const draftList = ref(null);

    // 处理工作流接口所需的参数
    async function handleParams(config = {}) {
      let formParams = {
        like: {},
        in: {},
        eq: {}
      };
      let subFormParams = {
        like: {},
        eq: {}
      };

      const params = {
        processInstanceParam: {
          modelKey: {
            value: ["SQGZLC"],
            queryType: "IN"
          },
          tenantId: {
            value: ["AZGL"],
            queryType: "EQ"
          }
        },
        formTableParam: [],
        unwinds: ["dyfo_gaiz_apply_item"]
      };

      if (isMyData.value) {
        params.processInstanceParam.groupUserId = {
          value: [userId.value],
          queryType: "LIKE"
        };
      }
      //流程状态
      if (searchParams.value.status) {
        params.processInstanceParam.status = {
          value: [searchParams.value.status],
          queryType: "EQ"
        };
      }
      // 节点ID
      if (searchParams.value.groupNodeId) {
        params.processInstanceParam.groupNodeId = {
          value: [searchParams.value.groupNodeId],
          queryType: "EQ"
        };
      }
      // 一级品类
      if (searchParams.value.category) {
        subFormParams.eq.fir_category_code = searchParams.value.category;
      }
      //是否接单
      if (searchParams.value.accepted) {
        formParams.eq.accepted = searchParams.value.accepted;
      }
      //是否传单
      if (searchParams.value.is_leaflet) {
        formParams.in.is_leaflet =
          searchParams.value.is_leaflet == "是"
            ? searchParams.value.is_leaflet
            : [searchParams.value.is_leaflet, "", undefined, null];
      }
      //是否同步BPM
      if (searchParams.value.bpm_sync_status) {
        formParams.eq.bpm_sync_status =
          searchParams.value.bpm_sync_status == "SYNC_NONE"
            ? ""
            : searchParams.value.bpm_sync_status;
      }
      // 原单工厂合同自编号
      if (searchParams.value.production_order_contract_no) {
        formParams.eq.production_order_contract_no =
          searchParams.value.production_order_contract_no;
      }
      // 单号
      if (searchParams.value.apply_gaiz_no) {
        formParams.eq.apply_gaiz_no = searchParams.value.apply_gaiz_no;
      }
      // 客户手机号
      if (searchParams.value.customer_phone) {
        formParams.eq.customer_phone = searchParams.value.customer_phone;
      }
      // 商场名称
      if (searchParams.value.org_name) {
        formParams.like.org_name = searchParams.value.org_name;
      }
      // 改制描述
      if (searchParams.value.gaiz_desc) {
        subFormParams.like.gaiz_desc = searchParams.value.gaiz_desc;
      }
      // 内部代传遗留单号
      if (searchParams.value.mtds_order_contract_no) {
        formParams.like.mtds_order_contract_no =
          searchParams.value.mtds_order_contract_no;
      }
      // 发起时间
      if (
        searchParams.value.startTime &&
        searchParams.value.startTime.length == 2
      ) {
        params.processInstanceParam.startTime = {
          value: [
            searchParams.value.startTime[0],
            searchParams.value.startTime[1]
          ],
          queryType: "BETWEEN"
        };
      }
      // 售服平台-事业线管理员
      if (hasAuthority("assp_cs_market_line_admin")) {
        formParams.eq.belong_market_classify_id = allBelongClassify.value;
      }
      // 经销商账号角色
      if (!isOppein) {
        formParams.eq.org_no = orgNo.value;
      }
      params.formTableParam.push(
        getFlowCenterParams("dyfo_gaiz_apply_ba", formParams)
      );
      //改制点信息
      if (searchParams.value.gaizhi_point_desc) {
        const selectFieldList = [
          "gaiz_addr_contact",
          "gaiz_addr_info",
          "gaiz_addr_phone"
        ].map(attr => {
          return {
            fieldName: attr,
            value: [searchParams.value.gaizhi_point_desc],
            queryType: "LIKE"
          };
        });
        params.formTableParam[0].selectFieldList.push({
          fieldName: "",
          queryType: "OR",
          selectFieldList
        });
      }
      params.formTableParam.push(
        getFlowCenterParams("dyfo_gaiz_apply_item", subFormParams)
      );

      if (!config.noPage) {
        params.pageSize = pageParams.value.pageSize;
        params.pageNo = pageParams.value.pageNo;
      }
      return params;
    }

    // 搜索
    function resetSearch() {
      pageParams.value.pageNo = 1;
      search();
    }
    async function search() {
      const params = await handleParams();
      loading.value = true;
      const res = await flowCenter.getChangeSizeList(params);
      loading.value = false;
      if (res.status) {
        tableData.value = res.data.records;
        pageParams.value.total = res.data.total;
      }
    }

    const selectedList = ref([]);
    function handleSelectionChange(val) {
      selectedList.value = val;
      // console.log(JSON.stringify(val, null, 8));
    }

    async function exportInfoList() {
      loading.value = true;
      const params = await handleParams({
        noPage: true
      });
      const exportHeaders = [
        { headerName: "单号", field: "dyfo_gaiz_apply_ba.apply_gaiz_no" },
        { headerName: "标题", field: "dyfo_gaiz_apply_ba.title" },
        {
          headerName: "流程状态",
          field: "status",
          format: {
            type: "DICT",
            enumFormat: statusDic
          }
        },
        { headerName: "当前节点", field: "groupTaskAliasName" },
        { headerName: "当前节点处理人", field: "groupUserName" },
        { headerName: "改制需求描述", field: "dyfo_gaiz_apply_item.gaiz_desc" },
        { headerName: "改制对象", field: "dyfo_gaiz_apply_item.gaiz_method" },
        {
          headerName: "改制点确认改制对象",
          field: "dyfo_gaiz_apply_item.gaiz_method_confirm"
        },
        {
          headerName: "新板·长(mm)",
          field: "dyfo_gaiz_apply_item.new_board_length"
        },
        {
          headerName: "新板·宽(mm)",
          field: "dyfo_gaiz_apply_item.new_board_width"
        },
        {
          headerName: "新板·厚(mm)",
          field: "dyfo_gaiz_apply_item.new_board_height"
        },
        {
          headerName: "板件数量",
          field: "dyfo_gaiz_apply_item.board_amount"
        },
        {
          headerName: "新板改制定价(单位：元/㎡)",
          field: "dyfo_gaiz_apply_item.xinban_gaizhi_price"
        },
        {
          headerName: "预估经销商需付金额(元)",
          field: "dyfo_gaiz_apply_item.yugu_jinxiaoshan_price"
        },
        {
          headerName: "复核标识(空则无需复核)",
          field: "dyfo_gaiz_apply_item.fuhe_biaozhi"
        },
        {
          headerName: "本单经销商需付金额",
          field: "dyfo_gaiz_apply_ba.bendan_jinxiaoshan_price"
        },
        {
          headerName: "复核经销商需付金额(元)",
          field: "dyfo_gaiz_apply_ba.fuhe_jinxiaoshan_price"
        },
        {
          headerName: "复核备注",
          field: "dyfo_gaiz_apply_ba.fuhe_remark"
        },
        {
          headerName: "申请扣款流水号",
          field: "dyfo_gaiz_apply_ba.sqkk_id"
        },
        {
          headerName: "同步BPM状态",
          field: "dyfo_gaiz_apply_ba.bpm_sync_status_desc"
        },
        {
          headerName: "结算状态",
          field: "dyfo_gaiz_apply_ba.transfer_status_desc"
        },
        {
          headerName: "经销商对应改制点信息-联系人",
          field: "dyfo_gaiz_apply_ba.gaiz_addr_contact"
        },
        {
          headerName: "经销商对应改制点信息-联系方式",
          field: "dyfo_gaiz_apply_ba.gaiz_addr_phone"
        },
        {
          headerName: "经销商对应改制点信息-地址",
          field: "dyfo_gaiz_apply_ba.gaiz_addr_info"
        },
        {
          headerName: "改制点名称",
          field: "dyfo_gaiz_apply_ba.gaiz_addr"
        },
        {
          headerName: "申请人员",
          field: "dyfo_gaiz_apply_ba.applicant_name"
        },
        {
          headerName: "申请人电话",
          field: "dyfo_gaiz_apply_ba.applicant_phone"
        },
        {
          headerName: "发起时间",
          field: "startTime",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "经销商售后审核人",
          field: "dyfo_gaiz_apply_ba.distributor_assignee"
        },
        {
          headerName: "经销商售后审核时间",
          field: "dyfo_gaiz_apply_ba.distributor_audit_dt",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        { headerName: "是否接单", field: "dyfo_gaiz_apply_ba.accepted" },
        { headerName: "是否传单", field: "dyfo_gaiz_apply_ba.is_leaflet" },
        { headerName: "接单操作人", field: "dyfo_gaiz_apply_ba.accept_op" },
        {
          headerName: "接单操作时间",
          field: "dyfo_gaiz_apply_ba.accept_time",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "不接单原因",
          field: "dyfo_gaiz_apply_ba.non_accept_reason"
        },
        {
          headerName: "排批时间",
          field: "dyfo_gaiz_apply_ba.scheduling_dt",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        { headerName: "包装人", field: "dyfo_gaiz_apply_ba.packer" },
        {
          headerName: "包装时间",
          field: "dyfo_gaiz_apply_ba.pack_time",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "进仓时间",
          field: "dyfo_gaiz_apply_ba.entry_dt",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        { headerName: "发货人", field: "dyfo_gaiz_apply_ba.shipper" },
        {
          headerName: "发货时间",
          field: "dyfo_gaiz_apply_ba.ship_time",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        { headerName: "发货备注", field: "dyfo_gaiz_apply_ba.ship_notes" },
        { headerName: "客户姓名", field: "dyfo_gaiz_apply_ba.customer_name" },
        { headerName: "客户电话", field: "dyfo_gaiz_apply_ba.customer_phone" },
        { headerName: "客户地址", field: "dyfo_gaiz_apply_ba.customer_addr" },
        { headerName: "板件UPI", field: "dyfo_gaiz_apply_item.board_UPI" },
        { headerName: "原单生产基地", field: "dyfo_gaiz_apply_item.base" },
        {
          headerName: "一级品类",
          field: "dyfo_gaiz_apply_item.fir_category_name"
        },
        {
          headerName: "二级品类",
          field: "dyfo_gaiz_apply_item.sec_category_name"
        },
        { headerName: "部件名称", field: "dyfo_gaiz_apply_item.part_name" },
        {
          headerName: "材料/五金名称(材质)",
          field: "dyfo_gaiz_apply_item.description2"
        },
        {
          headerName: "材料/五金名称(材质)编码",
          field: "dyfo_gaiz_apply_item.description1"
        },
        {
          headerName: "开料尺寸(长,mm毫米)",
          field: "dyfo_gaiz_apply_item.fLength"
        },
        {
          headerName: "开料尺寸(宽,mm毫米)",
          field: "dyfo_gaiz_apply_item.fWidth"
        },
        {
          headerName: "开料尺寸(厚,mm毫米)",
          field: "dyfo_gaiz_apply_item.fThickness"
        },
        {
          headerName: "成型尺寸(长宽厚,mm毫米)",
          field: "dyfo_gaiz_apply_item.size"
        },
        {
          headerName: "封边",
          field: "dyfo_gaiz_apply_item.edge_banding"
        },
        {
          headerName: "贴面纹路值",
          field: "dyfo_gaiz_apply_item.surft_grid"
        },
        {
          headerName: "规则型录",
          field: "dyfo_gaiz_apply_item.order_item_rule_version"
        },
        {
          headerName: "原单工厂合同自编号",
          field: "dyfo_gaiz_apply_ba.production_order_contract_no"
        },
        {
          headerName: "关联内部代传遗留单号",
          field: "dyfo_gaiz_apply_ba.mtds_order_contract_no"
        },
        { headerName: "空间产品", field: "dyfo_gaiz_apply_ba.space_product" },
        {
          headerName: "原单创建人",
          field: "dyfo_gaiz_apply_ba.originalCreator"
        },
        {
          headerName: "设计师",
          field: "dyfo_gaiz_apply_ba.designer"
        },
        { headerName: "商场名称", field: "dyfo_gaiz_apply_ba.org_name" },
        { headerName: "组织编码", field: "dyfo_gaiz_apply_ba.org_no" },
        { headerName: "门店名称", field: "dyfo_gaiz_apply_ba.shop_name" },
        { headerName: "门店编码", field: "dyfo_gaiz_apply_ba.shop_no" },
        {
          headerName: "所属事业线",
          field: "dyfo_gaiz_apply_ba.belong_market_classify_name"
        },
        {
          headerName: "K3客户名称",
          field: "dyfo_gaiz_apply_ba.k3_customer_name"
        },
        {
          headerName: "K3客户编码",
          field: "dyfo_gaiz_apply_ba.k3_customer_code"
        },
        {
          headerName: "期望订单时效",
          field: "dyfo_gaiz_apply_ba.expect_order_timeliness"
        },
        {
          headerName: "期望发货方式",
          field: "dyfo_gaiz_apply_ba.expect_shipping_way"
        },
        {
          headerName: "改制点所属基地",
          field: "dyfo_gaiz_apply_ba.gz_belong_basic"
        }
      ];
      params.exportFileName = "申请改制导出";
      params.exportSheets = [
        {
          sheetName: "申请改制导出",
          headers: exportHeaders
        }
      ];
      // 获取当前年月日 yyyy-MM-dd
      const currentTime = new Date().getTime();
      const dateStr = elementDate.format(currentTime, "yyyy-MM-dd");
      flowCenter.changeSizeExport(params).then(res => {
        downloadFile(res, `申请改制导出${dateStr}.xlsx`);
        loading.value = false;
      });
    }

    // 单个任务处理
    function canDealTask(row) {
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
    }
    function settlement(row) {
      $refs.startSettlement.openDialog(row);
    }
    function dealTask(row) {
      props.handleDealTask(row, props.title);
    }

    // 查看附件
    function viewAttachment(val) {
      const list = JSON.parse(val);
      const urlList = list.map(item => {
        if (item.url.indexOf("http") == 0) return item.url;
        return window.context.oss + item.url;
      });
      ImagePreview({
        urlList
      });
    }

    function showIframeDialog(row) {
      let order = row.dyfo_gaiz_apply_ba.relation_id;
      if (isOppein) {
        vm.proxy.$createOpIframeDialog({
          url: `${process.env.VUE_APP_GROUP}resources/view-order/create-retail-order/${order}?menu=Query&orderType=Retail&serviceOrderId=${row.dyfo_gaiz_apply_ba.service_order_id}&type=check&orderId=${order}&method=view&isReplaceTransmit=1`,
          onMessage: function(e, cb) {},
          title: "查看订单"
        });
      } else {
        vm.proxy.$createOpIframeDialog({
          url: `${process.env.VUE_APP_MTDS}/#/child/microapp-handbill/retail-order/compile-retail-order/${order}?type=compile&generateType=productionOrderSaveFastStoreBuild&orderId=${order}&serviceOrderId=${row.dyfo_gaiz_apply_ba.service_order_id}&method=edit&generateOrderType=PTD&hidden=header,aside,footer&router-post-message=true`,
          onMessage: function(e, cb) {},
          title: "查看订单"
        });
      }
    }
    function showMtdsIframeDialog(row) {
      let orderId = row.dyfo_gaiz_apply_ba.mtds_order_id;
      let serviceOrderId = row.dyfo_gaiz_apply_ba.service_order_id;
      let url = `${process.env.VUE_APP_MTDS}/#/child/microapp-handbill/view-order/create-retail-order/${orderId}?type=check&orderId=${orderId}&serviceOrderId=${serviceOrderId}&method=view&status=0&generateOrderType=PTD&hidden=header,aside,footer`;
      vm.proxy.$createOpIframeDialog({
        url,
        onMessage: function(e, cb) {},
        title: "查看订单"
      });
    }
    function showWindowOpen(row) {
      window.open(
        `${process.env.VUE_APP_VFDP_URL}bpmOrderDetail/107?processId=${row.dyfo_gaiz_apply_ba.mscs_order_no}`
      );
    }
    function toStart() {
      router.push(
        {
          name: "flowStart",
          query: {
            flowKey: "SQGZLC",
            type: "changeSize"
          },
          params: {
            category: FLOW_CATEGORY.AZFK
          }
        },
        { path: "/flowStart/:category", title: "发起改制" }
      );
    }
    function viewAllOrder() {
      let url = `${window.context.mtdsPc}/#/child/microapp-handbill/project-order/all-order`;
      window.open(url);
    }
    function openDraftList() {
      draftList.value.showDialog();
    }
    function getUcInfo() {
      ucApi.getCurrentUser({ platformType: "ASSP_CS" }).then(res => {
        if (res.data.status) {
          res.data.roleList.forEach(item => {
            if (item.code === "assp_cs_install_service_reporter") {
              isInstallServiceReporter.value = true;
            }
          });
        }
      });
    }
    onMounted(() => {
      searchParams.value.apply_gaiz_no = props.no || "";
      if (route.query.type == "overtime") {
        searchParams.value.groupNodeId = "Activity_0lizfe2";
      }
      search();
      getUcInfo();
    });
    return {
      BASES,
      NODES_NAME,
      DELAY_OPTIONS,
      RESPONSE_CATEGORY,
      ROOT_category,
      ROOT_ASSP_CS_liability_category,
      ROOT_ASSP_CS_appearance_category,
      ROOT_ASSP_CS_liability_category_market_category_market_install,

      loading,
      searchParams,
      pageParams,
      statusDic,
      tableHeader,
      tableData,
      search,
      resetSearch,
      exportInfoList,
      handleSelectionChange,
      canDealTask,
      dealTask,
      groupNodeList,
      isOppein,
      isMyData,
      toStart,
      startSettlement,
      viewAllOrder,
      openDraftList,
      draftList,
      viewProductionProgress,
      isShow,
      orderSelfId,
      settlement,
      isInstallServiceReporter
    };
  }
});
</script>
<style type="scss" scoped>
.activeText {
  color: var(--primary-color);
}
</style>
