<template>
  <div v-loading="loading">
    <el-row :gutter="10">
      <el-col :span="3">
        <el-input
          v-model="searchParams.order_no"
          clearable
          placeholder="单号精确查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-input
          v-model="searchParams.name"
          clearable
          placeholder="标题关键字模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-select
          v-model="searchParams.phenom_judgment"
          placeholder="选择现象一级"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in ROOT_ASSP_CS_appearance_category"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="3">
        <el-select
          v-model="searchParams.liability_judgment"
          placeholder="选择责任大类"
          style="width: 100%;"
          clearable
        >
          <el-option
            v-for="item in RESPONSE_CATEGORY"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="3">
        <el-input
          v-model="searchParams.prob_feedback_desc"
          clearable
          placeholder="备注说明关键字模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-input
          v-model="searchParams.board_UPI"
          clearable
          placeholder="板件UPI精确查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-input
          v-model="searchParams.mtds_order_contract_no"
          clearable
          placeholder="关联遗留单号精确查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-input
          v-model="searchParams.mscs_order_no"
          clearable
          placeholder="关联遗留问题判定单号精确查询"
        ></el-input>
      </el-col>
    </el-row>
    <el-row :gutter="10" style="margin: 1em 0;">
      <el-col :span="3">
        <el-input
          v-model="searchParams.production_order_contract_no"
          clearable
          placeholder="工厂合同自编号精确查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-select
          v-model="searchParams.category"
          placeholder="选择品类"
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
        <el-input
          v-model="searchParams.space_product"
          clearable
          placeholder="空间产品模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-input
          v-model="searchParams.org_name"
          clearable
          placeholder="商场名称关键字模糊查询"
        ></el-input>
      </el-col>
      <el-col :span="3">
        <el-input
          v-model="searchParams.customer_phone"
          clearable
          placeholder="客户手机号精确查询"
        ></el-input>
      </el-col>
      <el-col :span="4">
        <el-button type="primary" @click="search">搜索</el-button>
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
          table-id="qualityFeedbackList_spacialList"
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
  </div>
</template>
<script>
import { defineComponent, ref, getCurrentInstance } from "vue-demi";
import { Message } from "element-ui";
import elementDate from "element-ui/lib/utils/date";
import { getFlowCenterParams } from "@/helper";
import useUserInfo from "@/hooks/useUserInfo";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import flowCenter from "@/api/flowCenter";
import { downloadFile } from "@/helper/tool";
import {
  SPECIAL_APPLY,
  BASES,
  NODES_NAME,
  DELAY_OPTIONS,
  RESPONSE_CATEGORY
} from "./constract";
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
    const {
      userId,
      allBelongClassify,
      isOppein,
      hasAuthority,
      orgNo
    } = useUserInfo();
    const vm = getCurrentInstance();

    // 搜索参数
    const searchParams = ref({
      order_no: "",
      name: "",
      phenom_judgment: "",
      liability_judgment: "",
      prob_feedback_desc: "",
      board_UPI: "",
      mtds_order_contract_no: "",
      mscs_order_no: "",
      production_order_contract_no: "",
      category: "",
      space_product: "",
      org_name: "",
      customer_phone: ""
    });

    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });
    function viewInfo(row) {
      props.handleViewInfo(row, props.title);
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
            props.row.dyfo_special_apply.order_no
          );
        }
      },
      {
        label: "标题",
        prop: "name",
        width: 180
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
        label: "责任大类",
        prop: "dyfo_installation_feedback.liability_judgment_desc",
        width: 200
      },
      {
        label: "现象一级",
        prop: "dyfo_installation_feedback.phenom_judgment_desc",
        width: 120
      },
      {
        label: "备注说明",
        prop: "dyfo_installation_feedback.prob_feedback_desc",
        width: 120
      },
      {
        label: "板件UPI",
        prop: "dyfo_installation_feedback.board_UPI",
        width: 120
      },
      {
        label: "缺陷照片/视频",
        prop: "dyfo_installation_feedback.attachments",
        width: 200,
        template: (h, props) => {
          if (
            !props.row.dyfo_installation_feedback.attachments ||
            props.row.dyfo_installation_feedback.attachments == "[]"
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
        label: "扫码/手选工厂合同自编号",
        prop: "dyfo_special_apply.production_order_contract_no",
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
                  showIframeDialog(props.row, true);
                }
              }
            },
            props.row.dyfo_special_apply.production_order_contract_no
          );
        }
      },
      {
        label: "订单编号",
        prop: "dyfo_special_apply.mtds_no",
        width: 150
      },
      {
        label: "品类",
        prop: "dyfo_special_apply.category_name",
        width: 150
      },
      {
        label: "空间产品",
        prop: "dyfo_special_apply.space_product",
        width: 100
      },
      {
        label: "申请人员",
        prop: "dyfo_special_apply.applicants",
        width: 100
      },
      {
        label: "联系电话",
        prop: "dyfo_special_apply.phone",
        width: 100
      },
      {
        label: "附件1：拆包照片",
        prop: "dyfo_special_apply.attachments_one",
        width: 200,
        template: (h, props) => {
          if (
            !props.row.dyfo_special_apply.attachments_one ||
            props.row.dyfo_special_apply.attachments_one == "[]"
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
                      props.row.dyfo_special_apply.attachments_one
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
        label: "附件2：场景照片",
        prop: "dyfo_special_apply.attachments_two",
        width: 200,
        template: (h, props) => {
          if (
            !props.row.dyfo_special_apply.attachments_two ||
            props.row.dyfo_special_apply.attachments_two == "[]"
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
                      props.row.dyfo_special_apply.attachments_two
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
        label: "附件3：板件标签/台面批次号照片",
        prop: "attachments_three",
        width: 200,
        template: (h, props) => {
          if (
            !props.row.attachments_three ||
            props.row.attachments_three == "[]"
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
                    viewAttachment(props.row.attachments_three);
                  }
                }
              },
              "查看"
            );
          }
        }
      },
      {
        label: "关联遗留单号",
        prop: "dyfo_special_apply.mtds_order_contract_no",
        width: 180,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  showIframeDialog(props.row, false);
                }
              }
            },
            props.row.dyfo_special_apply.mtds_order_no ||
              props.row.dyfo_special_apply.mtds_order_contract_no
          );
        }
      },
      {
        label: "关联遗留问题判定单号",
        prop: "dyfo_special_apply.mscs_order_no",
        width: 180,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  window.open(props.row.dyfo_special_apply.mscs_order_url);
                }
              }
            },
            props.row.dyfo_special_apply.mscs_order_no
          );
        }
      },
      {
        label: "商场名称",
        prop: "dyfo_special_apply.org_name",
        width: 100
      },
      {
        label: "组织编码",
        prop: "dyfo_special_apply.org_no",
        width: 180
      },
      {
        label: "所属事业线",
        prop: "dyfo_special_apply.belong_market_classify_name",
        width: 160
      },
      {
        label: "门店名称",
        prop: "dyfo_special_apply.shop_name",
        width: 120
      },
      {
        label: "门店编码",
        prop: "dyfo_special_apply.shop_no",
        width: 160
      },
      {
        label: "客户姓名",
        prop: "dyfo_special_apply.customer_name",
        width: 120
      },
      {
        label: "客户电话",
        prop: "dyfo_special_apply.customer_phone",
        width: 160
      }
    ]);

    // 处理工作流接口所需的参数
    async function handleParams(config = {}) {
      let formParams = {
        like: {},
        eq: {}
      };
      let subFormParams = {
        like: {},
        eq: {}
      };

      const params = {
        processInstanceParam: {
          modelKey: {
            value: ["YLSQLC"],
            queryType: "IN"
          },
          tenantId: {
            value: ["ASSP"],
            queryType: "EQ"
          }
        },
        formTableParam: [],
        unwinds: ["dyfo_installation_feedback"]
      };
      // 标题
      if (searchParams.value.name) {
        params.processInstanceParam.name = {
          value: [searchParams.value.name],
          queryType: "LIKE"
        };
      }

      //责任大类
      if (searchParams.value.liability_judgment) {
        subFormParams.eq.liability_judgment =
          searchParams.value.liability_judgment;
      }
      //现象一级
      if (searchParams.value.phenom_judgment) {
        subFormParams.eq.phenom_judgment = searchParams.value.phenom_judgment;
      }
      //备注说明
      if (searchParams.value.prob_feedback_desc) {
        subFormParams.eq.prob_feedback_desc =
          searchParams.value.prob_feedback_desc;
      }
      //板件UPI
      if (searchParams.value.board_UPI) {
        subFormParams.eq.board_UPI = searchParams.value.board_UPI;
      }

      //单号搜索
      if (searchParams.value.order_no) {
        formParams.eq.order_no = searchParams.value.order_no;
      }
      //商场名称
      if (searchParams.value.org_name) {
        formParams.eq.org_name = searchParams.value.org_name;
      }
      //客户手机号
      if (searchParams.value.customer_phone) {
        formParams.eq.customer_phone = searchParams.value.customer_phone;
      }
      // 关联遗留单号
      if (searchParams.value.mtds_order_contract_no) {
        formParams.eq.mtds_order_contract_no =
          searchParams.value.mtds_order_contract_no;
      }
      // 关联遗留问题判定单号
      if (searchParams.value.mscs_order_no) {
        formParams.eq.mscs_order_no = searchParams.value.mscs_order_no;
      }
      // 工厂合同自编号
      if (searchParams.value.production_order_contract_no) {
        formParams.eq.production_order_contract_no =
          searchParams.value.production_order_contract_no;
      }
      // 品类
      if (searchParams.value.category) {
        formParams.eq.category = searchParams.value.category;
      }
      // 空间产品
      if (searchParams.value.space_product) {
        formParams.like.space_product = searchParams.value.space_product;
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
        getFlowCenterParams("dyfo_special_apply", formParams)
      );
      params.formTableParam.push(
        getFlowCenterParams("dyfo_installation_feedback", subFormParams)
      );

      if (!config.noPage) {
        params.pageSize = pageParams.value.pageSize;
        params.pageNo = pageParams.value.pageNo;
      }
      return params;
    }

    // 搜索
    async function search() {
      const params = await handleParams();
      loading.value = true;
      const res = await flowCenter.getSpecialApplyList(params);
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
        { headerName: "单号", field: "dyfo_special_apply.order_no" },
        { headerName: "标题", field: "name" },
        {
          headerName: "所属事业线",
          field: "dyfo_special_apply.belong_market_classify_name"
        },
        {
          headerName: "订单编号",
          field: "dyfo_special_apply.mtds_no"
        },
        {
          headerName: "扫码/手选工厂合同自编号",
          field: "dyfo_special_apply.production_order_contract_no"
        },
        {
          headerName: "空间产品",
          field: "dyfo_special_apply.space_product"
        },
        {
          headerName: "是否遗留单",
          field: "dyfo_special_apply.special_apply",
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
          headerName: "品类",
          field: "dyfo_special_apply.category_name"
        },
        {
          headerName: "商场名称",
          field: "dyfo_special_apply.org_name"
        },
        {
          headerName: "组织编码",
          field: "dyfo_special_apply.org_no"
        },
        {
          headerName: "门店名称",
          field: "dyfo_special_apply.shop_name"
        },
        {
          headerName: "门店编码",
          field: "dyfo_special_apply.shop_no"
        },
        {
          headerName: "订单类别",
          field: "dyfo_special_apply.order_category_name"
        },
        {
          headerName: "订单类型",
          field: "dyfo_special_apply.order_type_name"
        },
        {
          headerName: "产品类别",
          field: "dyfo_special_apply.product_category_name"
        },
        {
          headerName: "申请人员",
          field: "dyfo_special_apply.applicants"
        },
        {
          headerName: "联系电话",
          field: "dyfo_special_apply.phone"
        },
        {
          headerName: "申请时间",
          field: "dyfo_special_apply.application_dt",
          format: {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          }
        },
        {
          headerName: "线别",
          field: "dyfo_special_apply.org_belong_classify_name"
        },
        {
          headerName: "客户姓名",
          field: "dyfo_special_apply.customer_name"
        },
        {
          headerName: "客户电话",
          field: "dyfo_special_apply.customer_phone"
        },
        {
          headerName: "客户地址",
          field: "dyfo_special_apply.customer_address"
        },
        {
          headerName: "板件UPI",
          field: "dyfo_installation_feedback.board_UPI"
        },
        {
          headerName: "二级品类",
          field: "dyfo_installation_feedback.product_type_name"
        },
        {
          headerName: "责任大类",
          field: "dyfo_installation_feedback.liability_judgment_desc"
        },
        {
          headerName: "现象一级",
          field: "dyfo_installation_feedback.phenom_judgment_desc"
        },
        {
          headerName: "备注说明",
          field: "dyfo_installation_feedback.prob_feedback_desc"
        },
        {
          headerName: "申请人补充内容备注",
          field: "dyfo_installation_feedback.apply_remark"
        },
        {
          headerName: "关联遗留单号",
          field: "dyfo_special_apply.mtds_order_no"
        },
        {
          headerName: "关联遗留问题判定单号",
          field: "dyfo_special_apply.mscs_order_no"
        },
        {
          headerName: "关联单号备注",
          field: "dyfo_special_apply.sync_remark"
        }
      ];
      params.exportFileName = "申请遗留导出";
      params.exportSheets = [
        {
          sheetName: "申请遗留导出",
          headers: exportHeaders
        }
      ];
      // 获取当前年月日 yyyy-MM-dd
      const currentTime = new Date().getTime();
      const dateStr = elementDate.format(currentTime, "yyyy-MM-dd");
      flowCenter.specialApplyexport(params).then(res => {
        downloadFile(res, `申请遗留导出${dateStr}.xlsx`);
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
        return window.context.oss + item.url;
      });
      ImagePreview({
        urlList
      });
    }

    function showIframeDialog(row, isOrigin = false) {
      let order = isOrigin
        ? row.dyfo_special_apply.relation_id
        : row.dyfo_special_apply.mtds_order_id;
      if (isOppein) {
        vm.proxy.$createOpIframeDialog({
          url: `${process.env.VUE_APP_GROUP}resources/view-order/create-retail-order/${order}?menu=Query&orderType=Retail&serviceOrderId=${row.dyfo_special_apply.service_order_id}&type=check&orderId=${order}&method=view&isReplaceTransmit=1`,
          onMessage: function(e, cb) {},
          title: "查看订单"
        });
      } else {
        vm.proxy.$createOpIframeDialog({
          url: `${process.env.VUE_APP_MTDS}/#/child/microapp-handbill/retail-order/compile-retail-order/${order}?type=compile&generateType=productionOrderSaveFastStoreBuild&orderId=${order}&serviceOrderId=${row.dyfo_special_apply.service_order_id}&method=edit&generateOrderType=PTD&hidden=header,aside,footer&router-post-message=true`,
          onMessage: function(e, cb) {},
          title: "查看订单"
        });
      }
    }
    function showWindowOpen(row) {
      window.open(
        `${process.env.VUE_APP_VFDP_URL}bpmOrderDetail/107?processId=${row.dyfo_special_apply.mscs_order_no}`
      );
    }
    search();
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
