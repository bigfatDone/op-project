<template>
  <div class="acticity-list" v-loading="loading">
    <div class="buttonSection">
      <el-row :gutter="10">
        <el-col :span="4">
          <el-select
            style="width:100%"
            clearable
            placeholder="选择事业线"
            v-model="selection.businessOnlineId"
            @input="handleSelectChange($event, 'businessOnlineId')"
          >
            <el-option
              v-for="item of getSortClassify(classifyList)"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4" v-if="mergeCategoryList.length > 0">
          <el-select
            style="width:100%"
            placeholder="选择品类"
            v-model="mergeCategoryCode"
            clearable
            @input="handleSelectChange($event, 'category')"
          >
            <el-option
              v-for="item of mergeCategoryList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            style="width:100%"
            clearable
            placeholder="选择补贴类型"
            v-model="selection.businessType"
            @input="handleSelectChange($event, 'businessType')"
          >
            <el-option
              v-for="item of subsidyTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            style="width:100%"
            placeholder="选择年份"
            v-model="selection.year"
            clearable
            @input="handleSelectChange($event, 'year')"
          >
            <el-option
              v-for="item of yeasList"
              :key="item.year"
              :label="item.year"
              :value="item.year"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            style="width:100%"
            placeholder="选择状态"
            v-model="searchParams.status"
            clearable
          >
            <el-option
              v-for="item of flowStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            style="width:100%"
            placeholder="选择bpm创建状态"
            v-model="searchParams.bpmStatus"
            clearable
          >
            <el-option
              v-for="item of bpmStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-tooltip
            effect="dark"
            content="需单选中'补贴类型',查询才生效"
            placement="top"
          >
            <el-input
              v-model="searchParams.accPersonName"
              clearable
              placeholder="请输入经办模糊查询"
            >
            </el-input>
          </el-tooltip>
        </el-col>
        <el-col :span="4">
          <el-input
            v-model="searchParams.shopCode"
            clearable
            placeholder="请输入门店编码"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <el-input
            v-model="searchParams.shopName"
            clearable
            placeholder="请输入门店名称"
          ></el-input>
        </el-col>
        <el-col :span="6">
          <el-input
            v-model="searchParams.id"
            clearable
            placeholder="输入编号精确查询"
          ></el-input>
        </el-col>
        <el-col :span="6">
          <el-input
            v-model="searchParams.name"
            clearable
            placeholder="输入标题关键字查询"
          ></el-input>
        </el-col>
        <el-col :span="8">
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button type="primary" size="small" @click="exportInfoList"
            >导出</el-button
          >
          <el-button type="primary" size="small" @click="exportDuration"
            >导出流程耗时</el-button
          >
        </el-col>
      </el-row>
      <el-row :gutter="10">
        <el-col :span="6" v-if="hasPermission('is_batch_operate')">
          <span class="isAll">批量操作：</span>
          <el-tooltip
            effect="dark"
            content="当前处理人为当前账号，才能批量审批"
            placement="top"
          >
            <el-switch
              @change="handleBatchOperateChange"
              v-model="batchOperate"
              active-text="是"
              inactive-text="否"
            >
            </el-switch>
          </el-tooltip>
          <el-button
            type="primary"
            size="mini"
            style="margin-left: 20px;"
            :disabled="!canBatch"
            v-show="batchOperate"
            @click="handleBatchDeal"
            >批量通过</el-button
          >
        </el-col>
        <el-col :span="8">
          <span class="isAll">是否通用补贴(集团)：</span>
          <el-tooltip
            effect="dark"
            content="若要查通用补贴(集团)数据，需切换为是"
            placement="top"
          >
            <el-switch
              v-model="isCommon"
              active-text="是"
              inactive-text="否"
              @change="handleCommonChange"
            >
            </el-switch>
          </el-tooltip>
          <el-button
            type="text"
            size="mini"
            style="margin-left: 20px;"
            @click="jumpPage()"
            >点击查看通用补贴明细</el-button
          >
        </el-col>
        <el-col :span="5">
          <el-tooltip
            effect="dark"
            content="需单选中'补贴类型',查询才生效"
            placement="top"
          >
            <i class="el-icon-question"></i>
          </el-tooltip>
          <span>bpm我经办的：</span>
          <el-switch v-model="isApply" active-text="是" inactive-text="否">
          </el-switch>
        </el-col>
      </el-row>
    </div>
    <div>
      <template>
        <op-table
          @selection-change="handleSelectionChange"
          :data="tableData"
          table-id="reportDetailList"
          route-name-id
        >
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
          <op-column
            label="操作"
            width="200"
            fixed="right"
            init-displayed-column
          >
            <template slot-scope="scope">
              <el-button
                type="text"
                v-if="canDealTask(scope.row)"
                @click="dealTask(scope.row)"
                >处理</el-button
              >
              <el-button type="text" size="small" @click="viewInfo(scope.row)"
                >查看</el-button
              >
              <el-button
                type="text"
                size="small"
                v-if="
                  scope.row.dyfo_subsidy_bpm_item &&
                    scope.row.dyfo_subsidy_bpm_item.length
                "
                @click="viewBpmList(scope.row)"
                >BPM明细</el-button
              >
              <el-button
                type="text"
                size="small"
                v-if="
                  hasPermission('start_adjust_form') &&
                    canStartAdjust(scope.row)
                "
                @click="startAdjustForm(scope.row)"
                >发起调整单</el-button
              >
            </template>
          </op-column>
        </op-table>
      </template>

      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <bpm-list-dialog ref="bpmListDialog" @onUpdate="search" />
    <customerServiceRobot sessionAsk="查补贴"></customerServiceRobot>
  </div>
</template>
<script>
import { Message } from "element-ui";
import BpmListDialog from "@/views/marketSubsidy/components/BpmListDialog";

import { getFlowCenterParams } from "@/helper";
import { downloadFile } from "@/helper/tool";
import { FLOW_CENTER_STATUS, BPM_STATUS } from "@/helper/constant";

import flowCenter from "@/api/flowCenter";
import Permission from "@/mixins/permission";

import { computed, defineComponent, onMounted, ref } from "vue-demi";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import useUserInfo from "@/hooks/useUserInfo";
import { useSystemSelect } from "./composables/useProject";
import { useMergeCategory } from "./composables/useMergeClassify";
import { useMergeClassify } from "./composables/useMergeClassify";
import { BUTIE_TYPE } from "@/helper/constant";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
import customerServiceRobot from "@/components/customerServiceRobot/index";

export default defineComponent({
  mixins: [Permission],
  name: "StatList",
  components: {
    BpmListDialog,
    customerServiceRobot
  },
  setup(props) {
    const route = useRoute();
    const router = useRouter();
    const { userId, account } = useUserInfo();
    // 流程选择模块
    const { selection, classifyList, yeasList } = useSystemSelect();
    const { getSortClassify } = useMergeClassify();

    const {
      mergeSelection,
      mergeCategoryCode,
      mergeCategoryList,
      mergeSubsidyTypes
    } = useMergeCategory(selection);
    // 是否可以请求数据
    const canGetData = computed(() => {
      let status = true;
      let message = "";
      // 如果选了品类，就必须选择年份才给搜索
      if (mergeCategoryCode.value) {
        status =
          mergeSelection.value.businessType &&
          mergeSelection.value.businessOnlineId &&
          mergeSelection.value.year;
        message = "请先选择品类 + 补贴类型 + 年份";
      }
      return {
        status,
        message
      };
    });
    const subsidyTypes = computed(() => {
      const origin = Object.keys(BUTIE_TYPE).map(key => {
        key = {
          value: Number(key),
          label: BUTIE_TYPE[key]
        };
        return key;
      });

      // 通用补贴swtich逻辑，先检查当前选项是否有通用补贴(集团)
      if (isCommon.value) {
        if (!origin.find(item => item.value == "11")) {
          origin.push({
            label: "通用补贴(集团)",
            value: 11
          });
        }
      }
      return origin;
    });

    // 快速搜索通用补贴，当补贴类型选择是通用补贴（集团） 时，也设置成true
    const isCommon = ref(false);
    function handleCommonChange(val) {
      if (val) {
        selection.value.businessType = 11;
      } else {
        selection.value.businessType = "";
      }
      search();
    }

    /**
     * 事业线、品类、年份、补贴类型选择后触发事件处理
     */
    async function handleSelectChange(val, type) {
      if (type === "businessOnlineId") {
        selection.value.businessType = "";
        selection.value.year = "";
        mergeCategoryCode.value = "";
      }
      if (type === "category") {
        selection.value.year = "";
        selection.value.businessType = "";
        loading.value = true;
        loading.value = false;
      }
      if (type === "businessType") {
        selection.value.year = "";
        if (val == "11") {
          isCommon.value = true;
        } else {
          isCommon.value = false;
        }
      }
      if (type === "year") {
        loading.value = true;
        loading.value = false;
      }
    }

    // 操作按钮

    /**
     *  查看详情
     */
    function viewInfo(row) {
      router.push({
        name: "applyDetail",
        query: {
          instId: row.id
        },
        params: {
          category: FLOW_CATEGORY.YXBT
        }
      });
    }

    /**
     * 单独审批操作，当前数据必须只有一个groupTaskId才可以操作
     */
    function dealTask(row) {
      const ids = row.groupTaskId.split(";");
      if (ids.length > 1) {
        Message.warning("该明细同时存在多个任务，请到代办任务处理");
      } else {
        router.push({
          name: "groupTask",
          query: {
            taskId: row.groupTaskId,
            instId: row.id
          }
        });
      }
    }
    /**
     * 判断当前数据是否可以审批
     */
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

    // 搜索逻辑
    const activeId = ref("");
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    const searchParams = ref({
      id: "",
      name: "",
      shopCode: "",
      shopName: "",
      bpmStatus: "",
      accPersonName: "",
      status: ""
    });
    const isApply = ref(false);
    const flowStatusOptions = Object.keys(FLOW_CENTER_STATUS).map(key => {
      return {
        label: FLOW_CENTER_STATUS[key],
        value: key
      };
    });
    const bpmStatusOptions = BPM_STATUS.map((key, index) => {
      return {
        label: key,
        value: index + ""
      };
    });

    /**
     * 处理搜索参数
     */
    function handleParams(config = {}) {
      const baSearchParams = {};
      // 如果从活动管理跳转过来，就带上活动id
      if (activeId.value) {
        baSearchParams.activity_id = activeId.value;
      }

      // 处理表单相关参数
      // 1、选择了事业线就用事业线code搜索
      // 2、没有选择事业线则用事业线选项的全部code搜索
      if (selection.value.businessOnlineId) {
        baSearchParams.belong_classify_type = selection.value.businessOnlineId;
      } else {
        baSearchParams.in = {
          belong_classify_type: classifyList.value.reduce((prev, cur) => {
            prev.push(cur.value);
            return prev;
          }, [])
        };
      }
      if (selection.value.businessType) {
        baSearchParams.eq = {};
        baSearchParams.eq.business_type_code =
          selection.value.businessType + "";
      }
      if (selection.value.year) {
        baSearchParams.business_year = selection.value.year;
      }
      if (searchParams.value.shopCode) {
        baSearchParams.shop_code = searchParams.value.shopCode;
      }
      if (searchParams.value.shopName) {
        baSearchParams.shop_name = searchParams.value.shopName;
      }
      const params = {
        tyBt: isCommon.value,
        processInstanceParam: {},
        formTableParam: [
          getFlowCenterParams("dyfo_ad_subsidy_assp_ba", baSearchParams)
        ]
      };
      // bpm状态
      if (searchParams.value.bpmStatus) {
        params.formTableParam.push(
          getFlowCenterParams("dyfo_subsidy_bpm", {
            bpmStatus: searchParams.value.bpmStatus
          })
        );
      }

      // 处理流程相关参数
      if (searchParams.value.status) {
        params.processInstanceParam.status = {
          value: [searchParams.value.status],
          queryType: "EQ"
        };
      } else {
        params.processInstanceParam.status = {
          value: Object.keys(FLOW_CENTER_STATUS).map(key => key),
          queryType: "IN"
        };
      }
      if (searchParams.value.id) {
        params.processInstanceParam.id = {
          value: [searchParams.value.id],
          queryType: "EQ"
        };
      }
      if (searchParams.value.name) {
        params.processInstanceParam.name = {
          value: [searchParams.value.name],
          queryType: "LIKE"
        };
      }
      if (mergeSelection.value.modelKey) {
        params.processInstanceParam.modelKey = {
          value: [...mergeSelection.value.modelKey],
          queryType: "IN"
        };
      }
      if (!config.noPage) {
        params.pageSize = pageParams.value.pageSize;
        params.pageNo = pageParams.value.pageNo;
      }

      // 如果可以批量操作
      if (batchOperate.value) {
        params.processInstanceParam.groupUserId = {
          value: [userId.value],
          // value: ['882045505838776320'],
          queryType: "EQ"
        };
        // TODO: 这里暂时先限制财务审批和事业部负责人批准可以批量操作
        params.processInstanceParam.groupTaskName = {
          value: ["财务审批", "财务审核", "事业部负责人批准"],
          queryType: "IN"
        };
      }

      // 我经办的搜索逻辑
      if (isApply.value) {
        if (
          ["4", "6", "11", "12"].some(x => x == selection.value.businessType)
        ) {
          params.formTableParam.push(
            getFlowCenterParams("dyfo_subsidy_bpm", {
              applyPersonNo: account.value
            })
          );
        } else if (["9", "13"].some(x => x == selection.value.businessType)) {
          params.formTableParam.push(
            getFlowCenterParams("dyfo_subsidy_bpm_item", {
              applyPersonNo: account.value
            })
          );
        }
      }
      // 输入经办的模糊搜索逻辑
      if (searchParams.value.accPersonName) {
        if (
          ["4", "6", "11", "12"].some(x => x == selection.value.businessType)
        ) {
          params.formTableParam.push(
            getFlowCenterParams("dyfo_subsidy_bpm", {
              accPersonName: searchParams.value.accPersonName,
              NE: {
                amountMoney: ["", null, 0, "0"]
              }
            })
          );
        } else if (["9", "13"].some(x => x == selection.value.businessType)) {
          params.formTableParam.push(
            getFlowCenterParams("dyfo_subsidy_bpm_item", {
              accPersonName: searchParams.value.accPersonName,
              NE: {
                amountMoney: ["", null, 0, "0"]
              }
            })
          );
        }
      }
      return params;
    }

    /**
     * 搜索明细数据
     */
    function search() {
      const params = handleParams();
      // if (!canGetData.value.status) {
      //   Message.warning(canGetData.value.message);
      //   return;
      // }
      loading.value = true;
      flowCenter
        .getInstListByAuthASSP(params)
        .then(res => {
          tableData.value = res.records.map(item => {
            item.statusName = FLOW_CENTER_STATUS[item.status];
            // 2023年的软装广告补贴有核销预发逻辑，这就意味着软装2023年广告补贴的bpm信息有子表逻辑
            if (item.dyfo_ad_subsidy_assp_ba) {
              if (
                item.dyfo_ad_subsidy_assp_ba.business_type === "广告补贴" &&
                (!item.dyfo_subsidy_bpm_item ||
                  item.dyfo_subsidy_bpm_item.length === 0)
              ) {
                item.dyfo_subsidy_bpm.costTypeName = "广告补贴";
                item.dyfo_subsidy_bpm.costType = "YXBT_GG";
                item.dyfo_subsidy_bpm_item = [item.dyfo_subsidy_bpm];
              }
              // 解决子表数据变成object情况
              if (
                item.dyfo_ad_subsidy_assp_ba.business_type === "调整补贴" &&
                !Array.isArray(item.dyfo_subsidy_bpm_item)
              ) {
                item.dyfo_subsidy_bpm_item = [item.dyfo_subsidy_bpm_item];
                item.dyfo_subsidy_bpm.costTypeName = "调整补贴";
                item.dyfo_subsidy_bpm.costType = "TZBT";
                return item;
              }
            }

            // 除广告补贴外，BPM子表没有信息的，统一取主表的BPM信息塞到子表里，并且取主表的 补贴类型 costType 和 costTypeName
            if (
              (!item.dyfo_subsidy_bpm_item ||
                !item.dyfo_subsidy_bpm_item.length) &&
              item.dyfo_subsidy_bpm
            ) {
              item.dyfo_subsidy_bpm.costTypeName =
                item.dyfo_ad_subsidy_assp_ba.business_type;
              item.dyfo_subsidy_bpm.costType =
                item.dyfo_ad_subsidy_assp_ba.business_type === "广告补贴"
                  ? "YXBT_GG"
                  : "YXBT_MC";
              item.dyfo_subsidy_bpm_item = [item.dyfo_subsidy_bpm];
            }
            // item.belong_classify_type = this.transfer(
            //   item.belong_classify_type,
            //   this.marketClassify
            // );
            return item;
          });
          pageParams.value.total = res.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }

    // 列表数据逻辑
    const loading = ref(false);
    const tableHeader = ref([
      {
        label: "标题",
        prop: "name",
        width: 400,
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
            props.row.name
          );
        }
      },
      {
        label: "流程编号",
        prop: "id",
        width: 180
      },
      {
        label: "审核状态",
        prop: "statusName",
        width: 100
      },
      {
        label: "申请商场",
        prop: "dyfo_ad_subsidy_assp_ba.org_name",
        width: 150
      },
      {
        label: "商场组织编码",
        prop: "dyfo_ad_subsidy_assp_ba.org_code",
        width: 140
      },
      {
        label: "店面名称",
        prop: "dyfo_ad_subsidy_assp_ba.shop_name",
        template: (h, props) => {
          if (props.row.dyfo_tpsq_biz) {
            return props.row.dyfo_tpsq_biz.dian_mian_min_chen;
          }
          return (
            props.row.dyfo_ad_subsidy_assp_ba &&
            props.row.dyfo_ad_subsidy_assp_ba.shop_name
          );
        },
        width: 150
      },
      {
        label: "店面编码",
        prop: "dyfo_ad_subsidy_assp_ba.shop_code",
        template: (h, props) => {
          if (props.row.dyfo_tpsq_biz) {
            return props.row.dyfo_tpsq_biz.dian_mian_bian_ma;
          }
          return (
            props.row.dyfo_ad_subsidy_assp_ba &&
            props.row.dyfo_ad_subsidy_assp_ba.shop_code
          );
        },
        width: 140
      },
      {
        label: "所属事业部",
        prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
        width: 150
      },
      {
        label: "所属线别",
        prop: "dyfo_ad_subsidy_assp_ba.belong_classify",
        width: 100
      },
      {
        label: "当前节点",
        prop: "groupTaskName",
        width: 180,
        template: (h, props) => {
          return props.row.groupTaskAliasName || props.row.groupTaskName;
        }
      },
      {
        label: "关联活动",
        prop: "dyfo_ad_subsidy_assp_ba.activity_name",
        width: 200
      },
      {
        label: "当前处理人",
        prop: "groupUserName",
        width: 180
      },
      {
        label: "经办人",
        prop: "dyfo_subsidy_bpm.accPersonName",
        width: 120,
        template: (h, props) => {
          let txt = "";
          if (!props.row.dyfo_ad_subsidy_assp_ba) {
            return txt;
          }
          if (
            ["4", "6", "11", "12"].some(
              x => x == props.row.dyfo_ad_subsidy_assp_ba.business_type_code
            )
          ) {
            if (
              !["", null, 0, "0"].some(
                x => x == props.row.dyfo_subsidy_bpm.amountMoney
              )
            ) {
              txt = props.row.dyfo_subsidy_bpm.applyPersonName;
            }
          } else if (
            ["9", "13"].some(
              x => x == props.row.dyfo_ad_subsidy_assp_ba.business_type_code
            )
          ) {
            props.row.dyfo_subsidy_bpm_item.forEach((item, index) => {
              if (
                !["", null, 0, "0"].some(x => x == item.amountMoney) &&
                item.applyPersonName
              ) {
                txt += `${txt ? "," : ""}${item.applyPersonName}`;
              }
            });
          }
          return txt;
        }
      },
      {
        label: "填报提交时间",
        prop: "startTime",
        width: 180,
        type: "date"
      },
      {
        label: "bpm创建",
        prop: "dyfo_subsidy_bpm.bpmStatus",
        width: 120,
        template: (h, props) => {
          if (props.row.dyfo_subsidy_bpm) {
            return BPM_STATUS[props.row.dyfo_subsidy_bpm.bpmStatus];
          } else {
            return " - ";
          }
        }
      }
    ]);
    const tableData = ref([]);

    // 数据导出逻辑
    function exportInfoList() {
      if (!canGetData.value.status) {
        Message.warning(canGetData.value.message);
        return;
      }
      const params = handleParams({ noPage: true });
      const exportHeaders = [
        { headerName: "标题", field: "name" },
        { headerName: "流程编号", field: "id" },
        { headerName: "审核状态", field: "status" },
        { headerName: "申请商场", field: "dyfo_ad_subsidy_assp_ba.org_name" },
        {
          headerName: "商场组织编码",
          field: "dyfo_ad_subsidy_assp_ba.org_code"
        },
        {
          headerName: "店面名称",
          field:
            selection.value.businessType == 14
              ? "dyfo_tpsq_biz.dian_mian_min_chen"
              : "dyfo_ad_subsidy_assp_ba.shop_name"
        },
        {
          headerName: "店面编码",
          field:
            selection.value.businessType == 14
              ? "dyfo_tpsq_biz.dian_mian_bian_ma"
              : "dyfo_ad_subsidy_assp_ba.shop_code"
        },
        {
          headerName: "所属事业部",
          field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
        },
        {
          headerName: "所属线别",
          field: "dyfo_ad_subsidy_assp_ba.belong_classify"
        },
        { headerName: "当前节点", field: "groupTaskAliasName" },
        {
          headerName: "关联活动",
          field: "dyfo_ad_subsidy_assp_ba.activity_name"
        },
        { headerName: "当前处理人", field: "groupUserName" },
        {
          headerName: "填报提交时间",
          field: "startTime",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "填报完成时间",
          field: "endTime",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        }
      ];
      params.exportFileName = "申请明细";
      params.exportSheets = [
        {
          sheetName: "申请明细",
          headers: exportHeaders
        }
      ];
      params.exportFileName = "申请明细";
      params.exportSheets = [
        {
          sheetName: "申请明细",
          headers: exportHeaders
        }
      ];
      flowCenter.exportAsspInstList(params).then(res => {
        downloadFile(res, "申请明细.xlsx");
      });
    }
    function exportDuration() {
      if (!canGetData.value.status) {
        Message.warning(canGetData.value.message);
        return;
      }
      const params = handleParams({ noPage: true });
      loading.value = true;
      const exportHeaders = [
        {
          headerName: "标题",
          field: "name"
        },
        {
          headerName: "流程编号",
          field: "id"
        },
        {
          headerName: "审核状态",
          field: "status"
        },
        {
          headerName: "申请商场",
          field: "dyfo_ad_subsidy_assp_ba.org_name"
        },
        {
          headerName: "商场组织编码",
          field: "dyfo_ad_subsidy_assp_ba.org_code"
        },
        {
          headerName: "店面名称",
          field: "dyfo_ad_subsidy_assp_ba.shop_name"
        },
        {
          headerName: "店面编码",
          field: "dyfo_ad_subsidy_assp_ba.shop_code"
        },
        {
          headerName: "所属事业部",
          field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
        },
        {
          headerName: "所属线别",
          field: "dyfo_ad_subsidy_assp_ba.belong_classify"
        },
        {
          headerName: "填报提交时间",
          field: "startTime",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "填报完成时间",
          field: "endTime",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "流程耗时工作日(按7.25小时核算)",
          field: "proc_inst_duration"
        }
      ];
      params.exportFileName = "流程耗时";
      params.exportSheets = [
        {
          sheetName: "流程耗时",
          headers: exportHeaders
        }
      ];
      flowCenter.exportProcInstDuration(params).then(res => {
        loading.value = false;
        downloadFile(res, "流程耗时.xlsx");
      });
    }
    /**
     * 批量审批相关逻辑，必须在Puma中配置批量审批节点，并且是当前处理人才能审批
     */
    const batchOperate = ref(false);
    function handleBatchOperateChange(val) {
      if (val) {
        tableHeader.value.unshift({
          type: "selection"
        });
      } else {
        tableHeader.value = tableHeader.value.filter(
          item => item.type !== "selection"
        );
      }
      search();
    }
    const handleSelectionChange = val => {
      selectedList.value = val;
    };
    const selectedList = ref([]);

    async function handleBatchDeal() {
      loading.value = true;
      if (selectedList.value.length === 0) {
        Message.warning("请先选择要操作的明细单据！");
        return;
      }
      // TODO: 这里要加校验，grouppTaskId必须是只有一项
      const res = await flowCenter
        .massOperatie({
          taskList: selectedList.value.map(item => {
            return {
              processInstanceId: item.id,
              taskId: item.groupTaskId
            };
          })
        })
        .catch(() => {
          loading.value = false;
        });
      if (res.status) {
        Message.success("批量操作成功！");
        setTimeout(() => {
          loading.value = false;
          search();
        }, 2000);
      }
    }
    const canBatch = computed(() => {
      return batchOperate.value && selectedList.value.length > 0;
    });

    /**
     * 调整单发起逻辑
     */
    function startAdjustForm(row) {
      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      queryOb["user"] = user;
      sessionStorage.setItem(
        "flowQueryOb",
        Base64.encode(JSON.stringify(queryOb))
      );
      router.push({
        name: "flowStart",
        query: {
          flowKey: "TDZZBT",
          instId: row.id
        },
        params: {
          category: FLOW_CATEGORY.YXBT
        }
      });
    }

    function canStartAdjust(row) {
      return (
        row.status == "END" &&
        row.dyfo_ad_subsidy_assp_ba &&
        ["4", "10", "9"].some(
          item => item == row.dyfo_ad_subsidy_assp_ba.business_type_code
        )
      );
    }

    /**
     * bpm查看逻辑
     */
    const bpmListDialog = ref(null);
    function viewBpmList(row) {
      bpmListDialog.value.show(row);
    }
    function jumpPage() {
      router.push({
        path: "/marketSubsidyGeneralDetailList"
      });
    }
    onMounted(() => {
      // FIXME: 这里有异步的问题，要想办法等classifyList有值才能请求
      if (route.query.isApplySend) {
        isApply.value = true;
        selection.value.businessType = Number(route.query.type);
        searchParams.value.bpmStatus = "3";
      }
      loading.value = true;
      setTimeout(() => {
        search();
      }, 500);
    });

    return {
      activeId,
      loading,
      isApply,
      flowStatusOptions,
      bpmStatusOptions,

      selection,
      classifyList,
      subsidyTypes,
      yeasList,
      handleSelectChange,
      isCommon,
      handleCommonChange,
      getSortClassify,

      viewInfo,
      dealTask,
      canDealTask,

      mergeCategoryCode,
      mergeCategoryList,

      searchParams,
      pageParams,
      canGetData,
      search,

      batchOperate,
      handleBatchDeal,
      selectedList,
      canBatch,
      handleSelectionChange,
      handleBatchOperateChange,

      tableData,
      tableHeader,
      exportInfoList,
      exportDuration,

      startAdjustForm,
      canStartAdjust,

      bpmListDialog,
      viewBpmList,
      jumpPage
    };
  },
  created() {
    this.activeId = this.$route.query.activeId;
  }
});
</script>
<style lang="scss" scoped>
.tableSeciton {
  margin-top: 10px;
  margin-bottom: 30px;
}
.buttonSection {
  margin-top: 10px;
}
::v-deep {
  .el-pagination {
    text-align: right;
  }
  .el-switch {
    line-height: 16px;
  }
}
.isAllHint {
  color: red;
  margin-top: 5px;
}
::v-deep .el-col {
  margin-bottom: 20px;
}
</style>
