import { defineComponent, ref, computed, watch, h } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import ImagePreview from "@/components/common/ImagePreview";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";

const REASON = [
  {
    label: "撤店",
    value: "pull_store"
  },
  {
    label: "装修中",
    value: "being_decorated"
  },
  {
    label: "转让中",
    value: "transfer"
  },
  {
    label: "其他活动",
    value: "other_activities"
  }
];
const defaultDisplayColumns = [
  "name",
  "id",
  "status",
  "promo_materials_fill_ba.org_no",
  "promo_materials_fill_ba.org_name",
  "promo_materials_fill_ba.market_level",
  "promo_materials_fill_ba.belong_classify",
  "groupTaskName",
  "groupUserName",
  "startTime"
];
export function useApplyTable() {
  const router = useRouter();

  const attachmentColumns = Array.from({ length: 10 }, (v, i) => {
    return {
      label: `附件${i + 1}`,
      prop: `promo_materials_fill_ba.fill_attachment${i + 1}`,
      width: 100,
      template: (h, props) => {
        if (
          !props.row.promo_materials_fill_ba ||
          !props.row.promo_materials_fill_ba[`fill_attachment${i + 1}`]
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
                    props.row.promo_materials_fill_ba[`fill_attachment${i + 1}`]
                  );
                }
              }
            },
            "查看"
          );
        }
      }
    };
  });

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

  function viewInfo(row) {
    router.push({
      name: "applyDetail",
      query: {
        instId: row.id
      },
      params: {
        category: FLOW_CATEGORY && FLOW_CATEGORY.YZTBXM
      }
    });
  }
  const promoTableHeader = ref([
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
      prop: "status",
      width: 100,
      template: (h, props) => {
        return FLOW_CENTER_STATUS[props.row.status] || "-";
      }
    },
    {
      label: "商场名称",
      prop: "promo_materials_fill_ba.org_name",
      width: 150
    },
    {
      label: "组织编码",
      prop: "promo_materials_fill_ba.org_no",
      width: 140
    },
    {
      label: "店面名称",
      prop: "promo_materials_fill_ba.shop_name",
      width: 150
    },
    {
      label: "店面编码",
      prop: "promo_materials_fill_ba.shop_code",
      width: 140
    },
    {
      label: "所属经销部",
      prop: "promo_materials_fill_ba.belong_department",
      width: 150
    },
    {
      label: "所属线别",
      prop: "promo_materials_fill_ba.belong_classify",
      width: 100
    },
    {
      label: "市场级别",
      prop: "promo_materials_fill_ba.market_level",
      width: 100
    },
    {
      label: "招商渠道",
      prop: "promo_materials_fill_ba.Investment_channel_name",
      width: 160
    },
    {
      label: "门店地址",
      prop: "promo_materials_fill_ba.shop_address",
      width: 200
    },
    {
      label: "门店填报类型",
      prop: "promo_materials_fill_ba.fill_type",
      width: 100
    },
    {
      label: "特殊情况填报原因",
      prop: "promo_materials_fill_ba.special_fill_reason",
      width: 100,
      template: (h, props) => {
        if (
          !props.row.promo_materials_fill_ba ||
          !props.row.promo_materials_fill_ba.special_fill_reason
        ) {
          return "-";
        } else {
          const item = REASON.find(
            item =>
              item.value ===
              props.row.promo_materials_fill_ba.special_fill_reason
          );
          return item ? item.label : "-";
        }
      }
    },
    {
      label: "特殊填报附件",
      prop: "promo_materials_fill_ba.special_fill_attachment",
      width: 100,
      template: (h, props) => {
        if (
          !props.row.promo_materials_fill_ba ||
          !props.row.promo_materials_fill_ba.special_fill_attachment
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
                    props.row.promo_materials_fill_ba.special_fill_attachment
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
      label: "驳回补交图片",
      prop: "promo_materials_fill_ba.rejected_picture",
      width: 100,
      template: (h, props) => {
        if (
          !props.row.promo_materials_fill_ba ||
          !props.row.promo_materials_fill_ba.rejected_picture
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
                    props.row.promo_materials_fill_ba.rejected_picture
                  );
                }
              }
            },
            "查看"
          );
        }
      }
    },
    ...attachmentColumns,
    {
      label: "备注",
      prop: "promo_materials_fill_ba.remarks",
      width: 140
    },
    {
      label: "当前节点",
      prop: "groupTaskName",
      width: 120,
      template: (h, props) => {
        return props.row.groupTaskAliasName || props.row.groupTaskName;
      }
    },
    {
      label: "当前处理人",
      prop: "groupUserName",
      width: 140
    },
    {
      label: "填报提交时间",
      prop: "startTime",
      width: 180,
      type: "date"
    }
  ]);

  // 厨电产品激励填报
  const filedsColumns = Array.from({ length: 20 }, (v, i) => {
    return {
      label: `字段${i + 1}`,
      prop: `promo_materials_fill_ba.fill_string${i + 1}`,
      width: 100,
      template: (h, props) => {
        return props.row.promo_materials_fill_ba && props.row.promo_materials_fill_ba[`fill_string${i + 1}`];
      }
    };
  });
  const cdTableHeader = ref([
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
      prop: "status",
      width: 100,
      template: (h, props) => {
        return FLOW_CENTER_STATUS[props.row.status] || "-";
      }
    },
    {
      label: "商场名称",
      prop: "promo_materials_fill_ba.org_name",
      width: 150
    },
    {
      label: "组织编码",
      prop: "promo_materials_fill_ba.org_no",
      width: 140
    },
    {
      label: "代理商类型",
      prop: "promo_materials_fill_ba.org_type",
      width: 140
    },
    {
      label: "法人",
      prop: "promo_materials_fill_ba.legal_person",
      width: 100
    },
    {
      label: "法人电话",
      prop: "promo_materials_fill_ba.legal_person_phone",
      width: 140
    },
    {
      label: "市场级别",
      prop: "promo_materials_fill_ba.market_level",
      width: 100
    },
    {
      label: "所属线别",
      prop: "promo_materials_fill_ba.belong_classify",
      width: 100
    },
    {
      label: "所属营销中心",
      prop: "promo_materials_fill_ba.belong_market_center",
      width: 100
    },
    {
      label: "省份",
      prop: "promo_materials_fill_ba.provinces",
      width: 160
    },
    {
      label: "所属经销部",
      prop: "promo_materials_fill_ba.belong_department",
      width: 150
    },
    {
      label: "申请时间",
      prop: "promo_materials_fill_ba.applicant_time",
      width: 200,
      type: "date"
    },
    {
      label: "附件",
      prop: "promo_materials_fill_ba.special_fill_attachment",
      width: 100,
      template: (h, props) => {
        if (
          !props.row.promo_materials_fill_ba ||
          !props.row.promo_materials_fill_ba.special_fill_attachment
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
                    props.row.promo_materials_fill_ba.special_fill_attachment
                  );
                }
              }
            },
            "查看"
          );
        }
      }
    },
    ...filedsColumns,
    {
      label: "当前节点",
      prop: "groupTaskName",
      width: 120,
      template: (h, props) => {
        return props.row.groupTaskAliasName || props.row.groupTaskName;
      }
    },
    {
      label: "当前处理人",
      prop: "groupUserName",
      width: 140
    },
    {
      label: "填报提交时间",
      prop: "startTime",
      width: 180,
      type: "date"
    }
  ]);
  const bbTableHeader = ref([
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
      prop: "status",
      width: 100,
      template: (h, props) => {
        return FLOW_CENTER_STATUS[props.row.status] || "-";
      }
    },
    {
      label: "报备号",
      prop: "dyfo_gov_ent_internal_purchase.recordNumber",
      width: 160
    },
    {
      label: "组织编码",
      prop: "dyfo_fill_base.org_no",
      width: 140
    },
    {
      label: "商场名称",
      prop: "dyfo_fill_base.org_name",
      width: 150
    },
    {
      label: "所属经销部",
      prop: "dyfo_fill_base.belong_department",
      width: 150
    },
    {
      label: "市场级别",
      prop: "dyfo_fill_base.market_level",
      width: 100
    },
    {
      label: "所属事业部",
      prop: "dyfo_fill_base.belong_classify_type_name",
      width: 150
    },
    {
      label: "店面名称",
      prop: "dyfo_fill_base.shop_name",
      width: 150
    },
    {
      label: "所属线别",
      prop: "dyfo_fill_base.belong_classify",
      width: 100
    },
    {
      label: "发布时间",
      prop: "dyfo_gov_ent_internal_purchase.publishTime",
      width: 150,
      type: "date"
    },
    {
      label: "政企名称(全称)",
      prop: "dyfo_gov_ent_internal_purchase.govEnterpriseName",
      width: 150
    },
    {
      label: "政企性质",
      prop: "dyfo_gov_ent_internal_purchase.enterpriseNature",
      width: 150
    },
    {
      label: "其他性质",
      prop: "dyfo_gov_ent_internal_purchase.otherNature",
      width: 150
    },
    {
      label: "政企人数(参保人数)",
      prop: "dyfo_gov_ent_internal_purchase.insuredEmployeeCount",
      width: 150
    },
    {
      label: "发布普及分支/部门",
      prop: "dyfo_gov_ent_internal_purchase.publishDepartment",
      width: 150
    },
    {
      label: "政企部门",
      prop: "dyfo_gov_ent_internal_purchase.govEnterpriseDepartment",
      width: 150
    },
    {
      label: "发布形式",
      prop: "dyfo_gov_ent_internal_purchase.publishMethod",
      width: 150
    },
    {
      label: "政企地址",
      prop: "dyfo_gov_ent_internal_purchase.govEnterpriseAddress",
      width: 150
    },
    {
      label: "附件(含发布政策截图、参保人数截图、对该企业宣传的内购政策等)",
      prop: "dyfo_gov_ent_internal_purchase.attachments",
      width: 150,
      type: "atta",
      template: (h, props) => {
        if (
          !props.row.dyfo_gov_ent_internal_purchase ||
          !props.row.dyfo_gov_ent_internal_purchase.attachments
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
                    props.row.dyfo_gov_ent_internal_purchase.attachments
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
      label: "是否首次立项单位",
      prop: "dyfo_gov_ent_internal_purchase.isFirstProjectUnit",
      width: 150
    },
    {
      label: "申请时间",
      prop: "dyfo_fill_base.applicant_time",
      width: 200,
      type: "date"
    },
    {
      label: "当前节点",
      prop: "groupTaskName",
      width: 120,
      template: (h, props) => {
        return props.row.groupTaskAliasName || props.row.groupTaskName;
      }
    },
    {
      label: "当前处理人",
      prop: "groupUserName",
      width: 140
    },
    {
      label: "填报提交时间",
      prop: "startTime",
      width: 180,
      type: "date"
    }
  ]);
  const zjbbTableHeader = ref([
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
      prop: "status",
      width: 100,
      template: (h, props) => {
        return FLOW_CENTER_STATUS[props.row.status] || "-";
      }
    },
    {
      label: "报备号",
      prop: "dyfo_agency_reporting_ba.recordNumber",
      width: 160
    },
    {
      label: "组织编码",
      prop: "dyfo_fill_base.org_no",
      width: 140
    },
    {
      label: "商场名称",
      prop: "dyfo_fill_base.org_name",
      width: 150
    },
    {
      label: "市场级别",
      prop: "dyfo_fill_base.market_level",
      width: 100
    },
    {
      label: "所属经销部",
      prop: "dyfo_fill_base.belong_department",
      width: 150
    },
    {
      label: "所属事业部",
      prop: "dyfo_fill_base.belong_classify_type_name",
      width: 150
    },
    {
      label: "门店名称",
      prop: "dyfo_fill_base.shop_name",
      width: 150
    },
    {
      label: "所属线别",
      prop: "dyfo_fill_base.belong_classify",
      width: 100
    },
    {
      label: "经销商类型",
      prop: "dyfo_fill_base.org_type",
      width: 100
    },
    {
      label: "合作中介品牌名称",
      prop: "dyfo_agency_reporting_ba.cooperativeBrandName",
      width: 150
    },
    {
      label: "合作中介品牌负责人",
      prop: "dyfo_agency_reporting_ba.brandResponsiblePerson",
      width: 150
    },
    {
      label: "负责人联系方式",
      prop: "dyfo_agency_reporting_ba.responsiblePersonPhone",
      width: 150
    },
    {
      label: "合作中介品牌公司地址",
      prop: "dyfo_agency_reporting_ba.brandCompanyAddress",
      width: 150
    },
    {
      label: "中介门店数量",
      prop: "dyfo_agency_reporting_ba.branchStoreCount",
      width: 150
    },
    {
      label: "中介门店经纪人数量",
      prop: "dyfo_agency_reporting_ba.branchAgentCount",
      width: 150
    },
    {
      label: "年度房源(二手房/新房)交易数量",
      prop: "dyfo_agency_reporting_ba.annualTransaction",
      width: 150
    },
    {
      label: "品牌市场占有率(%)",
      prop: "dyfo_agency_reporting_ba.brandMarketShare",
      width: 150
    },
    {
      label: "合作模式",
      prop: "dyfo_agency_reporting_ba.cooperationMode",
      width: 150
    },
    {
      label: "合作期限（开始）",
      prop: "dyfo_agency_reporting_ba.cooperationStartDate",
      width: 150,
      type: "date"
    },
    {
      label: "合作期限（结束）",
      prop: "dyfo_agency_reporting_ba.cooperationEndDate",
      width: 150,
      type: "date"
    },
    {
      label: "申请时间",
      prop: "dyfo_fill_base.applicant_time",
      width: 200,
      type: "date"
    },
    {
      label: "当前节点",
      prop: "groupTaskName",
      width: 120,
      template: (h, props) => {
        return props.row.groupTaskAliasName || props.row.groupTaskName;
      }
    },
    {
      label: "当前处理人",
      prop: "groupUserName",
      width: 140
    },
    {
      label: "填报提交时间",
      prop: "startTime",
      width: 180,
      type: "date"
    }
  ]);
  const zytgnbbTableHeader = ref([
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
      prop: "status",
      width: 100,
      template: (h, props) => {
        return FLOW_CENTER_STATUS[props.row.status] || "-";
      }
    },
    {
      label: "组织编码",
      prop: "dyfo_fill_base.org_no",
      width: 140
    },
    {
      label: "商场名称",
      prop: "dyfo_fill_base.org_name",
      width: 150
    },
    {
      label: "市场级别",
      prop: "dyfo_fill_base.market_level",
      width: 100
    },
    {
      label: "所属经销部",
      prop: "dyfo_fill_base.belong_department",
      width: 150
    },
    {
      label: "报备号",
      prop: "dyfo_direct_group_report.report_no",
      width: 200
    },
    {
      label: "所属事业部",
      prop: "dyfo_fill_base.belong_classify_type_name",
      width: 150
    },
    {
      label: "发起人姓名",
      prop: "dyfo_direct_group_report.sender_name",
      width: 120
    },
    {
      label: "发起人工号",
      prop: "dyfo_direct_group_report.sender_no",
      width: 120
    },
    {
      label: "门店名称",
      prop: "dyfo_fill_base.shop_name",
      width: 180
    },
    {
      label: "所属线别",
      prop: "dyfo_fill_base.belong_classify",
      width: 120
    },
    {
      label: "经销商类型",
      prop: "dyfo_fill_base.org_type",
      width: 120
    },
    {
      label: "报备类型",
      prop: "dyfo_direct_group_report.report_type",
      width: 120
    },
    {
      label: "立项组别",
      prop: "dyfo_direct_group_report.project_group",
      width: 200
    },
    {
      label: "项目名称",
      prop: "dyfo_direct_group_report.project_name",
      width: 200
    },
    {
      label: "项目地址",
      prop: "dyfo_direct_group_report.project_address",
      width: 200
    },
    {
      label: "项目有效期（开始）",
      prop: "dyfo_direct_group_report.project_effective_start",
      width: 200,
      type: "date"
    },
    {
      label: "项目有效期（结束）",
      prop: "dyfo_direct_group_report.project_effective_end",
      width: 200,
      type: "date"
    },
    {
      label: "项目团款政策",
      prop: "dyfo_direct_group_report.project_group_policy",
      width: 200
    },
    {
      label: "关键业主服务号",
      prop: "dyfo_direct_group_report.key_account_service_no",
      width: 200
    },
    {
      label: "关键业主姓名、电话",
      prop: "dyfo_direct_group_report.key_account_contact",
      width: 200
    },
    {
      label: "关键业主返点费用",
      prop: "dyfo_direct_group_report.key_account_rebate_cost",
      width: 200
    },
    {
      label: "关键业主赠送产品折扣/价值",
      prop: "dyfo_direct_group_report.key_account_product",
      width: 200
    },
    {
      label: "关键业主优先样板间意向",
      prop: "dyfo_direct_group_report.key_account_sample_visit",
      width: 200
    },
    {
      label: "团购群人数",
      prop: "dyfo_direct_group_report.group_people_count",
      width: 200
    },
    {
      label: "小区已成交客户",
      prop: "dyfo_direct_group_report.community_project_count",
      width: 200
    },
    {
      label: "样板间有/无费用",
      prop: "dyfo_direct_group_report.sample_room_fee",
      width: 200
    },
    {
      label: "政企性质",
      prop: "dyfo_direct_group_report.gov_property",
      width: 200
    },
    {
      label: "其他性质",
      prop: "dyfo_direct_group_report.gov_property_other",
      width: 200
    },
    {
      label: "政企人数（参保人数）",
      prop: "dyfo_direct_group_report.gov_people_count",
      width: 200
    },
    {
      label: "发布普及分支/部门",
      prop: "dyfo_direct_group_report.publish_department",
      width: 200
    },
    {
      label: "发布形式",
      prop: "dyfo_direct_group_report.publish_type",
      width: 200
    },
    {
      label: "项目性质",
      prop: "dyfo_direct_group_report.project_property",
      width: 200
    },
    {
      label: "附件",
      prop: "dyfo_direct_group_report.attachment",
      width: 100,
      template: (h, props) => {
        return h(
          "el-link",
          {
            props: {
              type: "primary"
            },
            on: {
              click: () => {
                viewAttachment(props.row.dyfo_direct_group_report.attachment);
              }
            }
          },
          "查看"
        );
      }
    },
    {
      label: "申请时间",
      prop: "dyfo_fill_base.applicant_time",
      width: 200,
      type: "date"
    },
    {
      label: "当前节点",
      prop: "groupTaskName",
      width: 120,
      template: (h, props) => {
        return props.row.groupTaskAliasName || props.row.groupTaskName;
      }
    },
    {
      label: "当前处理人",
      prop: "groupUserName",
      width: 140
    },
    {
      label: "填报提交时间",
      prop: "startTime",
      width: 180,
      type: "date"
    }
  ]);
  function setDefaultColumns(modelKey) {
    const tableId = "promotionalMaterial_" + modelKey;
    let tableStore = JSON.parse(localStorage.getItem("OP_TABLE_STORE"));
    if (!tableStore) {
      tableStore = {
        displayColumnStore: {}
      };
    }
    if (!tableStore.displayColumnStore[tableId]) {
      let copyDefaultDisplayColumns = JSON.parse(JSON.stringify(defaultDisplayColumns));
      if (["ZQNGBB", "ZJBB", "ZYTGNGBBLC"].includes(modelKey)) {
        copyDefaultDisplayColumns = copyDefaultDisplayColumns.map(item => {
          if (item.includes("promo_materials_fill_ba")) {
            return item.replace("promo_materials_fill_ba", "dyfo_fill_base");
          }
          return item;
        });
      }
      tableStore.displayColumnStore[tableId] = copyDefaultDisplayColumns;
      localStorage.setItem("OP_TABLE_STORE", JSON.stringify(tableStore));
    }
  }
  function getDefaultColumns() {
    return promoTableHeader.value.filter(i =>
      defaultDisplayColumns.includes(i.prop)
    );
  }
  return {
    promoTableHeader,
    cdTableHeader,
    bbTableHeader,
    zjbbTableHeader,
    zytgnbbTableHeader,
    getDefaultColumns,
    setDefaultColumns
  };
}
