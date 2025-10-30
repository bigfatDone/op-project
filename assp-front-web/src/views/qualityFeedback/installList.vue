<template>
  <div v-loading="loading">
    <el-row :gutter="10">
      <el-col :span="3">
        <el-select
          v-model="searchParams.nodeName"
          placeholder="请选择节点名称"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in NODES_NAME"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="2">
        <el-select
          v-model="searchParams.brand_first_id"
          placeholder="品类"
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
      <el-col :span="3">
        <el-select
          v-model="searchParams.delayStatus"
          placeholder="是否超时"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in DELAY_OPTIONS"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="3">
        <el-select
          v-model="searchParams.bases"
          placeholder="请选择基地"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in BASES"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="3">
        <el-select
          v-model="searchParams.issueState"
          placeholder="问题发现阶段"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in ROOT_ASSP_CS_liability_category_market_category_market_install"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="3">
        <el-cascader
          style="width: 100%;"
          placeholder="选择现象一级-二级"
          filterable
          v-model="searchParams.appearanceCategory"
          :options="ROOT_ASSP_CS_appearance_category"
          :props="{ checkStrictly: true, multiple: true }"
          clearable
        ></el-cascader>
      </el-col>
      <el-col :span="3">
        <el-cascader
          style="width: 100%;"
          filterable
          placeholder="选择责任大类-一级-二级"
          v-model="searchParams.liabilityCategory"
          :options="ROOT_ASSP_CS_liability_category"
          :props="{ checkStrictly: true, multiple: true }"
          clearable
        ></el-cascader>
      </el-col>
      <el-col :span="3">
        <el-select
          v-model="searchParams.special_apply"
          placeholder="是否遗留申请"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in SPECIAL_APPLY"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
    </el-row>
    <el-row :gutter="10" style="margin: 1em 0;">
      <el-col :span="5">
        <el-input
          v-model="searchParams.productionOrderContractNo"
          clearable
          placeholder="工厂合同自编号模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="6">
        <el-input
          v-model="searchParams.customerTel"
          clearable
          placeholder="客户手机号模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="6">
        <el-input
          v-model="searchParams.name"
          clearable
          placeholder="商场名称/商场编号模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="6">
        <el-input
          v-model="searchParams.starterUserName"
          clearable
          placeholder="问题提出者姓名关键字模糊查询"
        ></el-input>
      </el-col>
    </el-row>
    <el-row :gutter="10" style="margin: 1em 0;">
      <el-col :span="7">
        <div style="display: flex;align-items: center;">
          <div>问题提出时间：</div>
          <el-date-picker
            v-model="searchParams.startTime"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="timestamp"
          >
          </el-date-picker>
        </div>
      </el-col>
      <el-col :span="6">
        <el-input
          v-model="searchParams.desc"
          clearable
          placeholder="问题反馈描述/原因分析/安装现场处理方案 关键字模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-button type="primary" @click="search(true)">搜索</el-button>
        <el-button type="primary" size="small" @click="exportInfoList"
          >导出</el-button
        >
      </el-col>
    </el-row>
    <div>
      <template>
        <op-table
          @selection-change="handleSelectionChange"
          :data="tableData"
          table-id="qualityFeedbackList_installList"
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
            width="100"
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
            </template>
          </op-column>
        </op-table>
      </template>

      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref } from "vue-demi";
import { Message } from "element-ui";
import elementDate from "element-ui/lib/utils/date";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import { getFlowCenterParams } from "@/helper";
import useUserInfo from "@/hooks/useUserInfo";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import flowCenter from "@/api/flowCenter";
import { downloadFile } from "@/helper/tool";
import { BASES, NODES_NAME, DELAY_OPTIONS, SPECIAL_APPLY } from "./constract";
import ImagePreview from "@/components/common/ImagePreview";

export default defineComponent({
  props: {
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
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const {
      userId,
      allBelongClassify,
      isOppein,
      hasAuthority,
      orgNo
    } = useUserInfo();

    const flowStatusOptions = Object.keys(FLOW_CENTER_STATUS).map(key => {
      return {
        label: FLOW_CENTER_STATUS[key],
        value: key
      };
    });
    const selection = ref({
      classifyCode: "",
      businessType: ""
    });

    // 搜索参数
    const searchParams = ref({
      id: "",
      name: "",
      desc: "",
      nodeName: "ALL",
      delayStatus: "",
      status: "",
      brand_first_id: "",
      bases: "",
      issueState: "",
      appearanceCategory: "",
      liabilityCategory: "",
      special_apply: "",
      productionOrderContractNo: "",
      customerTel: "",
      starterUserName: "",
      startTime: []
    });

    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });
    function viewInfo(row) {
      props.handleViewInfo(row, props.title);
    }
    let ROOT_ASSP_CS_appearance_category = ref([]);
    let ROOT_ASSP_CS_liability_category = ref([]);
    // 搜索
    const {
      getDictData,
      getTreeDictData,
      ROOT_category,
      ROOT_ASSP_CS_liability_category_market_category_market_install
    } = useDictData([
      "ROOT_ASSP_CS_liability_category_market_category_market_install",
      "ROOT_category" // 品类
    ]);
    getDictData();
    function getMutipleDictLabel(val, dict) {
      if (!val) {
        return "";
      } else if (val.indexOf("基地") > -1) {
        return val;
      }
      const arr = val.split(",");
      return arr
        .map(item => {
          const label = dict.find(dictItem => dictItem.value === item);
          return label ? label.label : "";
        })
        .join(",");
    }

    const loading = ref(false);
    const tableData = ref([]);
    const tableHeader = ref([
      {
        label: "单号",
        prop: "order_no",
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
                  viewInfo(props.row);
                }
              }
            },
            props.row.dyfo_installation_feedback.order_no
          );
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
        label: "问题反馈描述",
        prop: "dyfo_installation_feedback.prob_feedback_desc",
        width: 200
      },
      {
        label: "现象一级",
        prop: "dyfo_installation_feedback.phenom_first",
        width: 120
      },
      {
        label: "现象二级",
        prop: "dyfo_installation_feedback.phenom_second",
        width: 120
      },
      {
        label: "责任大类",
        prop: "dyfo_installation_feedback.response_first",
        width: 120
      },
      {
        label: "责任一级",
        prop: "dyfo_installation_feedback.response_second",
        width: 120
      },
      {
        label: "责任二级",
        prop: "dyfo_installation_feedback.response_third",
        width: 120
      },
      {
        label: "附件上传",
        prop: "dyfo_installation_feedback.attachments",
        width: 200,
        template: (h, props) => {
          if (
            !props.row.dyfo_installation_feedback ||
            !props.row.dyfo_installation_feedback.attachments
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
                    viewAttachment(
                      props.row.dyfo_installation_feedback.attachments
                    );
                  }
                }
              },
              "查看"
            );
          }
        }
      },
      {
        label: "原因分析",
        prop: "dyfo_installation_feedback.cause_analysis",
        width: 200
      },
      {
        label: "改善措施",
        prop: "dyfo_installation_feedback.improvements",
        width: 150
      },
      {
        label: "跟进结果",
        prop: "dyfo_installation_feedback.follow_results",
        width: 150
      },
      {
        label: "问题类型",
        prop: "dyfo_installation_feedback.question_type",
        width: 100
      },
      {
        label: "问题发现阶段",
        prop: "dyfo_installation_feedback.prob_stage",
        width: 100,
        template: (h, props) => {
          if (!props.row.dyfo_installation_feedback.prob_stage) {
            return "";
          }
          return getMutipleDictLabel(
            props.row.dyfo_installation_feedback.prob_stage,
            ROOT_ASSP_CS_liability_category_market_category_market_install.value
          );
        }
      },
      {
        label: "一级品类",
        prop: "dyfo_installation_feedback.brand_first_name",
        width: 100
      },
      {
        label: "二级品类",
        prop: "dyfo_installation_feedback.product_type_name",
        width: 100
      },
      {
        label: "部件名称",
        prop: "dyfo_installation_feedback.part_name",
        width: 120
      },
      {
        label: "基地",
        prop: "dyfo_installation_feedback.bases",
        width: 100,
        template: (h, props) => {
          if (props.row.dyfo_installation_feedback.bases) {
            return getMutipleDictLabel(
              props.row.dyfo_installation_feedback.bases,
              BASES
            );
          } else {
            return "";
          }
        }
      },
      {
        label: "工厂",
        prop: "dyfo_installation_feedback.factory",
        width: 100
      },
      {
        label: "车间",
        prop: "dyfo_installation_feedback.prod_workshop",
        width: 180
      },
      {
        label: "工厂合同自编号",
        prop: "dyfo_installation_feedback.production_order_contract_no",
        width: 160
      },
      {
        label: "是否申请遗留",
        prop: "dyfo_installation_feedback.special_apply",
        width: 100,
        template: (h, props) => {
          let peek = SPECIAL_APPLY.find(
            i => i.value === props.row.dyfo_installation_feedback.special_apply
          );
          if (peek) {
            return peek.label;
          } else {
            return "";
          }
        }
      },
      {
        label: "问题提出者",
        prop: "starterUserName",
        width: 120
      },
      {
        label: "问题提出时间",
        prop: "startTime",
        width: 160,
        type: "date"
      },
      {
        label: "问题处理人",
        prop: "dyfo_installation_feedback.prob_handler",
        width: 120
      },
      {
        label: "问题处理时间",
        prop: "dyfo_installation_feedback.prob_handling_time",
        width: 160,
        type: "date"
      },
      {
        label: "问题改善建议",
        prop: "dyfo_installation_feedback.treatment_plan",
        width: 200
      },
      {
        label: "改善节点处理人",
        prop: "dyfo_installation_feedback.prob_improv_person_name",
        width: 120
      },
      {
        label: "改善责任部门",
        prop: "dyfo_installation_feedback.prob_improv_dept",
        width: 150
      },
      {
        label: "改善节点处理时间",
        prop: "dyfo_installation_feedback.prob_improv_time",
        width: 140,
        type: "date"
      },
      {
        label: "软件改善处理人",
        prop: "dyfo_installation_feedback.soft_improve_prob_handle",
        width: 150
      },
      {
        label: "软件改善节点处理时间",
        prop: "dyfo_installation_feedback.soft_improve_time",
        width: 150,
        type: "date"
      },
      {
        label: "问题闭环处理人",
        prop: "dyfo_installation_feedback.closed_loop_prob_handler",
        width: 140
      },
      {
        label: "问题闭环时间",
        prop: "dyfo_installation_feedback.closed_loop_time",
        width: 140,
        type: "date"
      },
      {
        label: "商场名称",
        prop: "dyfo_installation_feedback.org_name",
        width: 140
      },
      {
        label: "商场组织编码",
        prop: "dyfo_installation_feedback.org_no",
        width: 120
      },
      {
        label: "所属事业线",
        prop: "dyfo_installation_feedback.belong_market_classify_name",
        width: 160
      }
    ]);

    // 处理工作流接口所需的参数
    async function handleParams(config = {}) {
      let formParams = {
        like: {},
        eq: {}
      };

      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          modelKey: {
            value: ["AZFKLC"],
            queryType: "IN"
          }
        },
        formTableParam: []
      };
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
      if (searchParams.value.starterUserName) {
        params.processInstanceParam.starterUserName = {
          value: [searchParams.value.starterUserName],
          queryType: "LIKE"
        };
      }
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
      // 节点名称
      if (
        searchParams.value.nodeName &&
        searchParams.value.nodeName !== "ALL" &&
        searchParams.value.nodeName !== "END"
      ) {
        params.processInstanceParam.groupTaskName = {
          value: [searchParams.value.nodeName],
          queryType: "EQ"
        };
      } else if (searchParams.value.nodeName === "END") {
        params.processInstanceParam.status = {
          value: ["END"],
          queryType: "EQ"
        };
      }

      //品类搜索
      if (searchParams.value.brand_first_id) {
        formParams.eq.brand_first_id = searchParams.value.brand_first_id;
      }

      // 基地搜索
      if (searchParams.value.bases) {
        formParams.eq.bases = searchParams.value.bases;
      }

      // 问题发现阶段
      if (searchParams.value.issueState) {
        formParams.eq.prob_stage = searchParams.value.issueState;
      }
      // 是否遗留申请
      if (
        searchParams.value.special_apply === 0 ||
        searchParams.value.special_apply
      ) {
        formParams.eq.special_apply = searchParams.value.special_apply;
      }
      // 合同自编号搜索
      if (searchParams.value.productionOrderContractNo) {
        formParams.like.production_order_contract_no =
          searchParams.value.productionOrderContractNo;
      }
      // 客户手机号搜索
      if (searchParams.value.customerTel) {
        formParams.like.customer_phone = searchParams.value.customerTel;
      }

      // 超时逻辑搜索
      if (searchParams.value.delayStatus) {
        formParams.lt = {};
        // 两个工作日
        const times = 2 * 24 * 60 * 60 * 1000;
        // const times = 10 * 60 * 1000;
        if (searchParams.value.delayStatus === "noDeal") {
          // 问题发起时间小于 当前时间 - 两个工作日
          params.processInstanceParam.startTime = {
            value: [new Date().getTime() - times],
            queryType: "LT"
          };
          // params.processInstanceParam.groupTaskName = {
          //   value: ["问题处理"],
          //   queryType: "EQ"
          // };
        } else if (searchParams.value.delayStatus === "noImprove") {
          // 问题处理时间 小于 当前时间 - 两个工作日
          formParams.lt.prob_handling_time = new Date().getTime() - times;
          // params.processInstanceParam.groupTaskName = {
          //   value: ["问题改善"],
          //   queryType: "EQ"
          // };
        } else if (searchParams.value.delayStatus === "noClose") {
          // 问题改善时间 小于 当前时间 - 两个工作日
          formParams.lt.prob_improv_time = new Date().getTime() - times;
          // params.processInstanceParam.groupTaskName = {
          //   value: ["问题闭环"],
          //   queryType: "EQ"
          // };
        }

        params.processInstanceParam.finished = {
          value: [0],
          queryType: "EQ"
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
      params.formTableParam = [
        getFlowCenterParams("dyfo_installation_feedback", formParams)
      ];
      let phenomCombs = {
        formTableName: "dyfo_installation_feedback",
        selectFieldList: [
          {
            selectFieldList: [],
            queryType: "OR"
          },
          {
            selectFieldList: [],
            queryType: "OR"
          }
        ]
      };
      // 现象搜索
      if (
        searchParams.value.appearanceCategory &&
        searchParams.value.appearanceCategory.length > 0
      ) {
        searchParams.value.appearanceCategory.forEach(item => {
          phenomCombs.selectFieldList[0].selectFieldList.push({
            fieldName: "phenom_comb_code",
            queryType: "LIKE",
            value: [item.join("\\|")]
          });
        });
      }
      // 责任分类搜索
      if (
        searchParams.value.liabilityCategory &&
        searchParams.value.liabilityCategory.length > 0
      ) {
        searchParams.value.liabilityCategory.forEach(item => {
          phenomCombs.selectFieldList[1].selectFieldList.push({
            fieldName: "response_comb_code",
            queryType: "LIKE",
            value: [item.join("\\|")]
          });
        });
      }
      params.formTableParam.push(phenomCombs);
      // 描述搜索
      if (searchParams.value.desc) {
        params.formTableParam.push(
          getFlowCenterParams(
            "dyfo_installation_feedback",
            {
              prob_feedback_desc: searchParams.value.desc,
              cause_analysis: searchParams.value.desc,
              treatment_plan: searchParams.value.desc
            },
            "OR"
          )
        );
      }

      if (!config.noPage) {
        params.pageSize = pageParams.value.pageSize;
        params.pageNo = pageParams.value.pageNo;
      }
      return params;
    }

    // 搜索
    async function search(status) {
      if (status) pageParams.value.pageNo = 1;
      const params = await handleParams();
      loading.value = true;
      const res = await flowCenter.getFlowInstListByEs(params);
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
        { headerName: "标题", field: "name" },
        { headerName: "单号", field: "dyfo_installation_feedback.order_no" },
        {
          headerName: "当前节点",
          field: "groupTaskName"
        },
        {
          headerName: "当前节点处理人",
          field: "groupUserName"
        },
        {
          headerName: "问题反馈描述",
          field: "dyfo_installation_feedback.prob_feedback_desc"
        },
        {
          headerName: "现象一级",
          field: "dyfo_installation_feedback.phenom_first"
        },
        {
          headerName: "现象二级",
          field: "dyfo_installation_feedback.phenom_second"
        },
        {
          headerName: "责任大类",
          field: "dyfo_installation_feedback.response_first"
        },
        {
          headerName: "责任一级",
          field: "dyfo_installation_feedback.response_second"
        },
        {
          headerName: "责任二级",
          field: "dyfo_installation_feedback.response_third"
        },
        {
          headerName: "是否申请遗留",
          field: "dyfo_installation_feedback.special_apply",
          width: 100,
          format: {
            type: "DICT",
            enumFormat: SPECIAL_APPLY.map(item => {
              return {
                value: item.label,
                key: item.value
              };
            })
          }
        },
        {
          headerName: "原因分析",
          field: "dyfo_installation_feedback.cause_analysis"
        },
        {
          headerName: "改善措施",
          field: "dyfo_installation_feedback.improvements"
        },
        {
          headerName: "是否需软件改善",
          field: "dyfo_installation_feedback.need_soft_improvement"
        },
        {
          headerName: "防错等级",
          field: "dyfo_installation_feedback.error_level"
        },
        {
          headerName: "防错类别",
          field: "dyfo_installation_feedback.error_type"
        },
        {
          headerName: "具体防错内容",
          field: "dyfo_installation_feedback.error_content"
        },
        {
          headerName: "跟进结果",
          field: "dyfo_installation_feedback.follow_results"
        },
        {
          headerName: "问题类型",
          field: "dyfo_installation_feedback.question_type"
        },
        {
          headerName: "改善类型",
          field: "dyfo_installation_feedback.improvement_type"
        },
        {
          headerName: "问题改善建议",
          field: "dyfo_installation_feedback.treatment_plan"
        },
        {
          headerName: "问题发现阶段",
          field: "dyfo_installation_feedback.prob_stage",
          format: {
            type: "DICT",
            enumFormat: ROOT_ASSP_CS_liability_category_market_category_market_install.value.map(
              item => {
                return {
                  value: item.label,
                  key: item.value
                };
              }
            )
          }
        },
        {
          headerName: "一级品类",
          field: "dyfo_installation_feedback.brand_first_name"
        },
        {
          headerName: "二级品类",
          field: "dyfo_installation_feedback.product_type_name"
        },

        {
          headerName: "部件名称",
          field: "dyfo_installation_feedback.part_name"
        },
        {
          headerName: "基地",
          field: "dyfo_installation_feedback.bases",
          width: 100,
          format: {
            type: "DICT",
            enumFormat: BASES.map(item => {
              return {
                value: item.label,
                key: item.value
              };
            })
          }
        },
        {
          headerName: "工厂",
          field: "dyfo_installation_feedback.factory"
        },
        {
          headerName: "板件UPI",
          field: "dyfo_installation_feedback.board_UPI"
        },
        {
          headerName: "自动化尺寸检测",
          field: "dyfo_installation_feedback.auto_dimensional_inspection"
        },
        {
          headerName: "自动化封边检测",
          field: "dyfo_installation_feedback.auto_edge_inspection"
        },
        {
          headerName: "工厂合同自编号",
          field: "dyfo_installation_feedback.production_order_contract_no"
        },
        {
          headerName: "问题提出者",
          field: "starterUserName"
        },
        {
          headerName: "问题提出时间",
          field: "startTime",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "问题处理人",
          field: "dyfo_installation_feedback.prob_handler"
        },
        {
          headerName: "问题处理时间",
          field: "dyfo_installation_feedback.prob_handling_time",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "改善节点处理人",
          field: "dyfo_installation_feedback.prob_improv_person_name"
        },
        {
          headerName: "改善责任部门",
          field: "dyfo_installation_feedback.prob_improv_dept"
        },
        {
          headerName: "改善节点处理时间",
          field: "dyfo_installation_feedback.prob_improv_time",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "软件改善处理人",
          field: "dyfo_installation_feedback.soft_improve_prob_handle"
        },
        {
          headerName: "软件改善节点处理时间",
          field: "dyfo_installation_feedback.soft_improve_time",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "问题闭环处理人",
          field: "dyfo_installation_feedback.closed_loop_prob_handler"
        },
        {
          headerName: "问题闭环时间",
          field: "dyfo_installation_feedback.closed_loop_time",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "商场名称",
          field: "dyfo_installation_feedback.org_name"
        },
        {
          headerName: "商场组织编码",
          field: "dyfo_installation_feedback.org_no"
        },
        {
          headerName: "所属事业线",
          field: "dyfo_installation_feedback.belong_market_classify_name"
        },
        {
          headerName: "虚拟门店名称",
          field: "dyfo_installation_feedback.shop_name"
        },
        {
          headerName: "门店编码",
          field: "dyfo_installation_feedback.shop_code"
        },
        {
          headerName: "客户名称",
          field: "dyfo_installation_feedback.customer_name"
        },
        {
          headerName: "客户手机号",
          field: "dyfo_installation_feedback.customer_phone"
        },
        {
          headerName: "客户地址",
          field: "dyfo_installation_feedback.customer_address"
        }
      ];
      params.exportFileName = "安装反馈明细";
      params.exportSheets = [
        {
          sheetName: "反馈明细",
          headers: exportHeaders
        }
      ];
      // 获取当前年月日 yyyy-MM-dd
      const currentTime = new Date().getTime();
      const dateStr = elementDate.format(currentTime, "yyyy-MM-dd");
      flowCenter.exportInstListV2NoAuth(params).then(res => {
        downloadFile(res, `安装反馈记录${dateStr}.xlsx`);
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
    function dealTask(row) {
      props.handleDealTask(row, props.title);
    }

    // 查看附件
    function viewAttachment(val) {
      const list = JSON.parse(val);
      const urlList = list.map(item => {
        return item.url;
      });
      ImagePreview({
        urlList
      });
    }
    function getTreeData() {
      flowCenter.getPhenomTree({}).then(res => {
        if (res.status) {
          ROOT_ASSP_CS_appearance_category.value = res.data[0].children;
        }
      });
      flowCenter.getResponseTree({}).then(res => {
        if (res.status) {
          ROOT_ASSP_CS_liability_category.value = res.data[0].children;
        }
      });
    }
    getTreeData();
    search();
    return {
      BASES,
      NODES_NAME,
      DELAY_OPTIONS,
      ROOT_category,
      ROOT_ASSP_CS_liability_category,
      ROOT_ASSP_CS_appearance_category,
      ROOT_ASSP_CS_liability_category_market_category_market_install,
      SPECIAL_APPLY,

      loading,
      selection,
      flowStatusOptions,
      searchParams,
      pageParams,

      tableHeader,
      tableData,
      search,
      exportInfoList,
      handleSelectionChange,

      canDealTask,
      dealTask
    };
  }
});
</script>
