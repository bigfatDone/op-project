import { BPM_STATUS, BPM_ORDER_STATUS } from "@/helper/constant";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

const {
  getDictData,
  ROOT_ASSP_ad_subsidy_project,
  ROOT_ASSP_common_subsidy_classify,
  ROOT_ASSP_common_subsidy_project,
  ROOT_ASSP_market_subsidy_project,
  ROOT_ASSP_ad_location,
  ROOT_ASSP_decoration_sample_subsidy_project,
  ROOT_ASSP_subsidy_calculate,
  ROOT_ASSP_reform_type,
  ROOT_ASSP_shop_type,
  ROOT_ASSP_shop_channel,
  ROOT_ASSP_shop_location,
  ROOT_ASSP_market_type,
  ROOT_ASSP_maket_arrangement,
  ROOT_ASSP_customer_properties,
  ROOT_ASSP_production_classification,
  ROOT_category
} = useDictData([
  "ROOT_ASSP_ad_subsidy_project", // 广告补贴：广告类型
  "ROOT_ASSP_common_subsidy_classify", // 补贴分类
  "ROOT_ASSP_common_subsidy_project", // 通用补贴项目
  "ROOT_ASSP_market_subsidy_project", // 卖场补贴项目
  "ROOT_ASSP_ad_location", // 广告补贴：广告位置
  "ROOT_ASSP_decoration_sample_subsidy_project", // 申请补贴项目
  "ROOT_ASSP_subsidy_calculate", // 补贴计算方式
  "ROOT_ASSP_reform_type", // 整改类型
  "ROOT_ASSP_shop_type", // 店面性质
  "ROOT_ASSP_shop_channel",
  "ROOT_ASSP_shop_location", // 店面位置
  "ROOT_ASSP_market_type", // 卖场类型
  "ROOT_ASSP_maket_arrangement",
  "ROOT_ASSP_customer_properties",
  "ROOT_ASSP_production_classification", // 产品类别
  "ROOT_category" // 品类
]);
getDictData();

function getMutipleDictLabel(val, dict) {
  if (!val) {
    return "";
  }
  const arr = val.split(",");
  return arr
    .map(item => {
      const label = dict.find(dictItem => dictItem.value === item);
      return label ? label.label : "";
    })
    .join(",");
}

export const tableKeyList = [
  {
    business_type: "4",
    business_type_name: ["广告补贴"],
    year: ["2022", "2023"],
    headers: [
      { prop: "id", label: "流程编号", width: 180 },
      {
        prop: "dyfo_ad_subsidy_assp_ba.org_name",
        label: "商场名称",
        width: 150
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.org_code",
        label: "商场组织编码",
        width: 140
      },
      { prop: "dyfo_ad_subsidy_assp_ba.province", label: "省份" },
      {
        prop: "dyfo_ad_subsidy_assp_ba.market_level",
        label: "市场级别",
        width: 100
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_department",
        label: "所属经销部",
        width: 150
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.activity_name",
        label: "关联填报活动",
        width: 200
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_classify",
        label: "所属线别",
        width: 100
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.project_name",
        label: "制度名称",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.applicant_time",
        label: "申请时间",
        width: 180,
        type: "date"
      },
      {
        prop: "dyfo_ad_subsidy_assp_biz.ad_all_amount",
        label: "广告合计金额"
      },
      {
        prop: "dyfo_ad_subsidy_assp_biz.jituan_zhanbi",
        label: "集团承担占比"
      },
      {
        prop: "dyfo_ad_subsidy_assp_biz.jingxiaoshang_zhanbi",
        label: "经销商承担占比"
      },
      {
        prop: "dyfo_ad_subsidy_assp_biz.amount_limit",
        label: "补贴金额上限"
      },
      {
        prop: "dyfo_ad_subsidy_assp_biz.jituan_adjust_amount",
        label: "集团承担审批金额"
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.tepi",
        label: "是否特批",
        template: (h, params) => {
          if (params.row["dyfo_ad_subsidy_assp_ba"]) {
            return (
              <span>{`${
                params.row["dyfo_ad_subsidy_assp_ba"].tepi == 1 ? "是" : "否"
              }`}</span>
            );
          } else {
            return <span>-</span>;
          }
        }
      },
      {
        prop: "dyfo_subsidy_bpm.bpmStatus",
        label: "是否已同步bpm",
        template: (h, params) => {
          if (params.row["dyfo_subsidy_bpm"]) {
            const value = params.row["dyfo_subsidy_bpm"].bpmStatus;
            return <span>{`${BPM_STATUS[value || 0]}`}</span>;
          } else {
            return <span>-</span>;
          }
        }
      }
    ]
  },
  {
    business_type: "5",
    business_type_name: ["装修/样品补贴"],
    year: ["2022", "2023"],
    headers: [
      { prop: "id", label: "流程编号", width: 180 },
      {
        prop: "dyfo_ad_subsidy_assp_ba.org_name",
        label: "商场名称",
        width: 150
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.org_code",
        label: "商场组织编码",
        width: 140
      },
      { prop: "dyfo_ad_subsidy_assp_ba.province", label: "省份" },
      {
        prop: "dyfo_ad_subsidy_assp_ba.market_level",
        label: "市场级别",
        width: 100
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_department",
        label: "所属经销部",
        width: 150
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.shop_name",
        label: "店面名称",
        width: 150
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.shop_code",
        label: "店面编码",
        width: 150
      },
      {
        prop: "dyfo_subsidy_apply_info_assp_ba.dian_mian_lei_xing",
        label: "店面类型",
        width: 150,
        template: (h, props) => {
          if (props.row.dyfo_subsidy_apply_info_assp_ba) {
            const text = getMutipleDictLabel(
              props.row.dyfo_subsidy_apply_info_assp_ba.dian_mian_lei_xing,
              ROOT_ASSP_shop_type.value
            );
            return <span>{text}</span>;
          } else {
            return "";
          }
        }
      },
      {
        prop: "dyfo_subsidy_apply_info_assp_ba.dian_mian_qu_dao",
        label: "店面渠道",
        width: 150,
        template: (h, props) => {
          if (props.row.dyfo_subsidy_apply_info_assp_ba) {
            const text = getMutipleDictLabel(
              props.row.dyfo_subsidy_apply_info_assp_ba.dian_mian_qu_dao,
              ROOT_ASSP_shop_channel.value
            );
            return <span>{text}</span>;
          }
        }
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.activity_name",
        label: "关联填报活动",
        width: 200
      },
      {
        prop: "dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu",
        label: "补贴项目",
        width: 180,
        template: (h, props) => {
          if (props.row.dyfo_subsidy_apply_info_assp_ba) {
            const text = getMutipleDictLabel(
              props.row.dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu,
              ROOT_ASSP_decoration_sample_subsidy_project.value
            );
            return <span>{text}</span>;
          }
        }
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.applicant_time",
        label: "申请时间",
        width: 170,
        type: "date"
      },
      {
        prop: "dyfo_subsidy_bpm.amountMoney",
        label: "实际补贴总金额",
        width: 130
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.tepi",
        label: "是否特批",
        template: (h, params) => {
          if (params.row["dyfo_ad_subsidy_assp_ba"]) {
            return (
              <span>{`${
                params.row["dyfo_ad_subsidy_assp_ba"].tepi == 1 ? "是" : "否"
              }`}</span>
            );
          } else {
            return <span>-</span>;
          }
        }
      }
    ]
  },
  {
    business_type: "6",
    business_type_name: ["卖场补贴"],
    year: ["2022", "2023"],
    headers: [
      { prop: "id", label: "流程编号", width: 180 },
      {
        prop: "dyfo_ad_subsidy_assp_ba.org_name",
        label: "商场名称",
        width: 150
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.org_code",
        label: "商场组织编码",
        width: 140
      },
      { prop: "dyfo_ad_subsidy_assp_ba.province", label: "省份" },
      {
        prop: "dyfo_ad_subsidy_assp_ba.market_level",
        label: "市场级别",
        width: 100
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_department",
        label: "所属经销部",
        width: 150
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.shop_name",
        label: "店面名称",
        width: 200
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.shop_code",
        label: "店面编码",
        width: 150
      },
      {
        prop: "dyfo_subsidy_apply_info_assp_ba.dian_mian_lei_xing",
        label: "店面类型",
        width: 150,
        template: (h, props) => {
          if (props.row.dyfo_subsidy_apply_info_assp_ba) {
            const text = getMutipleDictLabel(
              props.row.dyfo_subsidy_apply_info_assp_ba.dian_mian_lei_xing,
              ROOT_ASSP_shop_type.value
            );
            return <span>{text}</span>;
          } else {
            return "";
          }
        }
      },
      {
        prop: "dyfo_subsidy_apply_info_assp_ba.dian_mian_qu_dao",
        label: "店面渠道",
        width: 150,
        template: (h, props) => {
          if (props.row.dyfo_subsidy_apply_info_assp_ba) {
            const text = getMutipleDictLabel(
              props.row.dyfo_subsidy_apply_info_assp_ba.dian_mian_qu_dao,
              ROOT_ASSP_shop_channel.value
            );
            return <span>{text}</span>;
          }
        }
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.activity_name",
        label: "关联填报活动",
        width: 200
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.project_name",
        label: "补贴项目",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.applicant_time",
        label: "申请时间",
        width: 180,
        type: "date"
      },
      {
        prop: "dyfo_subsidy_bpm.amountMoney",
        label: "实际补贴总金额"
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.tepi",
        label: "是否特批",
        template: (h, params) => {
          if (params.row["dyfo_ad_subsidy_assp_ba"]) {
            return (
              <span>{`${
                params.row["dyfo_ad_subsidy_assp_ba"].tepi == 1 ? "是" : "否"
              }`}</span>
            );
          } else {
            return <span>-</span>;
          }
        }
      }
    ]
  },
  {
    business_type: "11",
    business_type_name: ["通用补贴", "通用补贴(集团)"],
    year: ["2022", "2023"],
    headers: [
      { prop: "id", label: "流程编号", width: 180 },
      {
        prop: "dyfo_ad_subsidy_assp_ba.activity_name",
        label: "关联填报活动",
        width: 200
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
        label: "所属事业部",
        width: 180
      },
      {
        prop: "dyfo_general_subsidy_ba.ke_hu_belong_classify_name",
        label: "客户所属事业线",
        width: 180
      },
      {
        prop: "dyfo_subsidy_bpm.materielName",
        label: "费用物料名称",
        width: 180
      },
      {
        prop: "dyfo_subsidy_bpm.applyPersonName",
        label: "经办人（姓名）",
        width: 180
      },
      {
        prop: "dyfo_subsidy_bpm.applyDeptName",
        label: "经办部门名称",
        width: 180
      },
      {
        prop: "dyfo_subsidy_bpm.specialBear",
        label: "专项承担",
        template: (h, params) => {
          if (params.row["dyfo_subsidy_bpm"]) {
            return (
              <span>{`${
                params.row["dyfo_subsidy_bpm"].specialBear == 1 ? "是" : "否"
              }`}</span>
            );
          } else {
            return <span>-</span>;
          }
        }
      },
      {
        prop: "dyfo_subsidy_bpm.accPersonName",
        label: "财务审核人（姓名）",
        width: 180
      },
      {
        label: "同步BPM状态",
        prop: "dyfo_subsidy_bpm.bpmStatus",
        template: (h, params) => {
          if (params.row["dyfo_subsidy_bpm"]) {
            const value = params.row["dyfo_subsidy_bpm"].bpmStatus;
            return <span>{`${BPM_STATUS[value || 0]}`}</span>;
          } else {
            return <span>-</span>;
          }
        }
      },
      {
        label: "对应BPM单号",
        prop: "dyfo_subsidy_bpm.bpmOrderNo"
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.applicant_time",
        label: "申请时间",
        width: 180,
        type: "date"
      },
      {
        prop: "dyfo_subsidy_bpm.amountMoney",
        label: "合计实际补贴总金额"
      }
    ]
  },
  {
    business_type: "12",
    business_type_name: ["通用补贴(经销商)"],
    year: ["2022", "2023"],
    headers: [
      { prop: "id", label: "流程编号", width: 180 },
      {
        prop: "dyfo_ad_subsidy_assp_ba.activity_name",
        label: "关联填报活动",
        width: 200
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
        label: "所属事业部",
        width: 180
      },
      {
        prop: "dyfo_general_subsidy_ba.ke_hu_belong_classify_name",
        label: "客户所属营销线",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_department",
        label: "所属经销部",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.market_level",
        label: "市场级别",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_classify",
        label: "所属线别",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.org_name",
        label: "商场名称",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.org_code",
        label: "商场组织编码",
        width: 180
      },
      {
        prop: "dyfo_subsidy_bpm.materielName",
        label: "费用物料名称",
        width: 180
      },
      {
        label: "同步BPM状态",
        prop: "dyfo_subsidy_bpm.bpmStatus",
        template: (h, props) => {
          return BPM_STATUS[props.row.dyfo_subsidy_bpm.bpmStatus];
        }
      },
      {
        label: "对应BPM单号",
        prop: "dyfo_subsidy_bpm.bpmOrderNo"
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.applicant_time",
        label: "申请时间",
        width: 180,
        type: "date"
      },
      {
        prop: "dyfo_subsidy_bpm.amountMoney",
        label: "合计补贴金额"
      }
    ]
  },
  {
    business_type: "13",
    business_type_name: ["调整补贴"],
    year: ["2022", "2023"],
    headers: [
      { prop: "id", label: "流程编号", width: 180 },
      {
        prop: "dyfo_ad_subsidy_assp_ba.business_year",
        label: "所属年份",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
        label: "所属事业部",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_department",
        label: "所属经销部",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.market_level",
        label: "市场级别",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_classify",
        label: "所属线别",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.org_name",
        label: "商场名称",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.org_code",
        label: "商场组织编码",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.shop_name",
        label: "店面名称",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.shop_code",
        label: "店面编码",
        width: 180
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.applicant_time",
        label: "申请时间",
        width: 180,
        type: "date"
      },
      {
        prop: "dyfo_tzdbt_biz.he_ji_bu_tie_jin_er",
        label: "合计补贴金额"
      }
    ]
  }
];
export const exportSheets = [
  {
    business_type: "4",
    business_type_name: ["广告补贴"],
    year: ["2022", "2023"],
    sheets: [
      {
        sheetName: "商场申报明细",
        headers: [
          { headerName: "流程编号", field: "id" },
          {
            headerName: "所属事业线",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
          },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          { headerName: "当前处理人", field: "groupUserName" },
          {
            headerName: "商场名称",
            field: "dyfo_ad_subsidy_assp_ba.org_name"
          },
          {
            headerName: "商场组织编码",
            field: "dyfo_ad_subsidy_assp_ba.org_code"
          },
          {
            headerName: "省份",
            field: "dyfo_ad_subsidy_assp_ba.org_address"
          },
          {
            headerName: "市场级别",
            field: "dyfo_ad_subsidy_assp_ba.market_level"
          },
          {
            headerName: "所属线别",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify"
          },
          {
            headerName: "所属经销部",
            field: "dyfo_ad_subsidy_assp_ba.belong_department"
          },
          {
            headerName: "关联填报活动",
            field: "dyfo_ad_subsidy_assp_ba.activity_name"
          },
          {
            headerName: "关联制度版本号",
            field: "dyfo_ad_subsidy_assp_ba.project_version"
          },
          {
            headerName: "申请人",
            field: "dyfo_ad_subsidy_assp_ba.applicant"
          },
          {
            headerName: "申请人电话",
            field: "dyfo_ad_subsidy_assp_ba.applicant_phone"
          },
          {
            headerName: "申请时间",
            field: "dyfo_ad_subsidy_assp_ba.applicant_time",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "广告补贴项目",
            field: "dyfo_ad_subsidy_assp_biz.ad_type",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_ad_subsidy_project.value
            }
          },
          {
            headerName: "广告位置",
            field: "dyfo_ad_subsidy_assp_biz.ad_location",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_ad_location.value
            }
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
            headerName: "店面类型",
            field: "dyfo_ad_subsidy_assp_biz.shop_nature",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_shop_type.value
            }
          },
          {
            headerName: "整改类型",
            field: "dyfo_ad_subsidy_assp_biz.reform_type",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_reform_type.value
            }
          },
          {
            headerName: "验收面积S（㎡）",
            field: "dyfo_ad_subsidy_assp_biz.check_area"
          },
          {
            headerName: "广告合计金额",
            field: "dyfo_ad_subsidy_assp_biz.ad_all_amount"
          },
          {
            headerName: "集团承担占比",
            field: "dyfo_ad_subsidy_assp_biz.jituan_zhanbi"
          },
          {
            headerName: "经销商承担占比",
            field: "dyfo_ad_subsidy_assp_biz.jingxiaoshang_zhanbi"
          },
          {
            headerName: "补贴金额上限",
            field: "dyfo_ad_subsidy_assp_biz.amount_limit"
          },
          {
            headerName: "集团承担金额",
            field: "dyfo_ad_subsidy_assp_biz.jituan_amount"
          },
          {
            headerName: "经销商承担金额",
            field: "dyfo_ad_subsidy_assp_biz.jingxiaoshang_amount"
          },
          {
            headerName: "集团承担审批金额",
            field: "dyfo_ad_subsidy_assp_biz.jituan_adjust_amount"
          },
          {
            headerName: "是否特批",
            field: "dyfo_ad_subsidy_assp_ba.tepi",
            format: {
              type: "DICT",
              enumFormat: [
                {
                  value: "是",
                  key: "1"
                },
                {
                  value: "否",
                  key: "0"
                },
                {
                  value: "否",
                  key: ""
                }
              ]
            }
          },
          {
            headerName: "是否已同步bpm",
            field: "dyfo_subsidy_bpm.bpmStatus",
            format: {
              type: "DICT",
              enumFormat: BPM_STATUS.map((key, index) => {
                return {
                  value: key,
                  key: index
                };
              })
            }
          },
          {
            headerName: "对应BPM单号",
            field: "dyfo_subsidy_bpm.bpmOrderNo"
          },
          {
            headerName: "BPM是否支付完成",
            field: "dyfo_subsidy_bpm.bpmOrderStatus",
            format: {
              type: "DICT",
              enumFormat: BPM_ORDER_STATUS
            }
          },
          {
            headerName: "K3客户编码",
            field: "dyfo_subsidy_bpm.k3Code"
          },
          {
            headerName: "K3客户名称",
            field: "dyfo_subsidy_bpm.k3Name"
          },
          {
            headerName: "实际补贴金额",
            field: "dyfo_subsidy_bpm.amountMoney"
          },
          {
            headerName: "收益/承担部门组织编码",
            field: "dyfo_subsidy_bpm.profitOrgCode"
          },
          {
            headerName: "收益/承担部门组织名称",
            field: "dyfo_subsidy_bpm.profitOrgName"
          },
          {
            headerName: "收益/承担部门编码",
            field: "dyfo_subsidy_bpm.profitDepartCode"
          },
          {
            headerName: "收益/承担部门名称",
            field: "dyfo_subsidy_bpm.profitDepartName"
          },
          {
            headerName: "经办人（工号）",
            field: "dyfo_subsidy_bpm.applyPersonNo"
          },
          {
            headerName: "经办人（姓名）",
            field: "dyfo_subsidy_bpm.applyPersonName"
          },
          {
            headerName: "经办部门编码",
            field: "dyfo_subsidy_bpm.applyDeptCode"
          },
          {
            headerName: "经办部门名称",
            field: "dyfo_subsidy_bpm.applyDeptName"
          },
          {
            headerName: "专项承担",
            field: "dyfo_subsidy_bpm.specialBear",
            format: {
              type: "DICT",
              enumFormat: [
                {
                  value: "是",
                  key: "1"
                },
                {
                  value: "否",
                  key: "0"
                }
              ]
            }
          }
        ]
      },
      {
        sheetName: "广告位明细",
        headers: [
          { headerName: "流程编号", field: "id" },
          {
            headerName: "商场名称",
            field: "dyfo_ad_subsidy_assp_ba.org_name"
          },
          {
            headerName: "商场组织编码",
            field: "dyfo_ad_subsidy_assp_ba.org_code"
          },
          {
            headerName: "所属经销部",
            field: "dyfo_ad_subsidy_assp_ba.belong_department"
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
            headerName: "申请时间",
            field: "dyfo_ad_subsidy_assp_ba.applicant_time",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "广告位置",
            field: "dyfo_ad_subsidy_assp_biz.ad_location",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_ad_location.value
            }
          },
          {
            headerName: "广告合计金额",
            field: "dyfo_ad_subsidy_assp_biz.ad_all_amount"
          },
          {
            headerName: "集团承担占比",
            field: "dyfo_ad_subsidy_assp_biz.jituan_zhanbi"
          },
          {
            headerName: "经销商承担占比",
            field: "dyfo_ad_subsidy_assp_biz.jingxiaoshang_zhanbi"
          },
          {
            headerName: "补贴金额上限",
            field: "dyfo_ad_subsidy_assp_biz.amount_limit"
          },
          {
            headerName: "集团承担金额",
            field: "dyfo_ad_subsidy_assp_biz.jituan_amount"
          },
          {
            headerName: "集团承担审批金额",
            field: "dyfo_ad_subsidy_assp_biz.jituan_adjust_amount"
          },
          {
            headerName: "实际补贴金额",
            field: "dyfo_subsidy_bpm.amountMoney"
          }
        ],
        subHeaders: [
          {
            headerName: "广告公司名称",
            field: "dyfo_ad_item_info.ad_company_name",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "广告公司联系方式",
            field: "dyfo_ad_item_info.ad_company_phone",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "位置及周边环境文字描述",
            field: "dyfo_ad_item_info.location_remark",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "广告长度",
            field: "dyfo_ad_item_info.ad_width",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "广告宽度",
            field: "dyfo_ad_item_info.ad_height",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "广告面积",
            field: "dyfo_ad_item_info.ad_area",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "投放开始时间",
            field: "dyfo_ad_item_info.ad_start_time",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss",
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "投放结束时间",
            field: "dyfo_ad_item_info.ad_end_time",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss",
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "广告数量",
            field: "dyfo_ad_item_info.ad_count",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "广告小计金额",
            field: "dyfo_ad_item_info.ad_amount",
            format: {
              colorFormat: "YELLOW"
            }
          }
        ]
      }
    ]
  },
  {
    business_type: "5",
    business_type_name: ["装修/样品补贴"],
    year: ["2022", "2023"],
    sheets: [
      {
        sheetName: "商场申报明细",
        headers: [
          { headerName: "流程编号", field: "id" },
          {
            headerName: "所属事业线",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
          },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          { headerName: "当前处理人", field: "groupUserName" },
          {
            headerName: "商场名称",
            field: "dyfo_ad_subsidy_assp_ba.org_name"
          },
          {
            headerName: "商场组织编码",
            field: "dyfo_ad_subsidy_assp_ba.org_code"
          },
          {
            headerName: "省份",
            field: "dyfo_ad_subsidy_assp_ba.province"
          },
          {
            headerName: "市场级别",
            field: "dyfo_ad_subsidy_assp_ba.market_level"
          },
          {
            headerName: "所属线别",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify"
          },
          {
            headerName: "所属经销部",
            field: "dyfo_ad_subsidy_assp_ba.belong_department"
          },
          {
            headerName: "关联填报活动",
            field: "dyfo_ad_subsidy_assp_ba.activity_name"
          },
          {
            headerName: "关联制度版本号",
            field: "dyfo_ad_subsidy_assp_ba.project_version"
          },
          {
            headerName: "申请人",
            field: "dyfo_ad_subsidy_assp_ba.applicant"
          },
          {
            headerName: "申请人电话",
            field: "dyfo_ad_subsidy_assp_ba.applicant_phone"
          },
          {
            headerName: "申请时间",
            field: "dyfo_ad_subsidy_assp_ba.applicant_time",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "申请补贴项目",
            field: "dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_decoration_sample_subsidy_project.value
            }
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
            headerName: "店面类型",
            field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_lei_xing",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_shop_type.value
            }
          },
          {
            headerName: "店面渠道",
            field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_qu_dao",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_shop_channel.value
            }
          },
          {
            headerName: "整改类型",
            field: "dyfo_subsidy_apply_info_assp_ba.zheng_gai_lei_xing",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_reform_type.value
            }
          },
          {
            headerName: "店面位置",
            field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_wei_zhi",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_shop_location.value
            }
          },
          {
            headerName: "卖场类型",
            field: "dyfo_subsidy_apply_info_assp_ba.mai_chang_lei_xing",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_market_type.value
            }
          },
          {
            headerName: "卖场布局",
            field: "dyfo_subsidy_apply_info_assp_ba.mai_chang_bu_ju",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_maket_arrangement.value
            }
          },
          {
            headerName: "客户性质",
            field: "dyfo_subsidy_apply_info_assp_ba.ke_hu_xing_zhi",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_customer_properties.value
            }
          },
          {
            headerName: "店面总面积（㎡）",
            field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_zong_mian_ji"
          },
          {
            headerName: "预发-拟验收面积(㎡)",
            field: "dyfo_yf_subsidy_assp.ni_yan_shou_mian_ji"
          },
          {
            headerName: "预发装修-拟补贴面积(㎡)",
            field: "dyfo_yf_subsidy_assp.ni_bu_tie_mian_ji"
          },
          {
            headerName: "预发装修-预发补贴金额(元)",
            field: "dyfo_yf_subsidy_assp.zx_yu_fa_bu_tie_jin_e"
          },
          {
            headerName: "预发样品-预发补贴金额(元)",
            field: "dyfo_yf_subsidy_assp.yp_yu_fa_bu_tie_jin_e"
          },
          {
            headerName: "预发厨电-预发补贴金额(元)",
            field: "dyfo_yf_subsidy_assp.cd_yu_fa_bu_tie_jin_e"
          },
          {
            headerName: "样板房-预发补贴金额(元)",
            field: "dyfo_yf_subsidy_assp.ybf_yu_fa_bu_tie_jin_e"
          },
          {
            headerName: "验收面积（㎡）",
            field: "dyfo_hx_subsidy_assp.yan_shou_mian_ji"
          },
          {
            headerName: "验收结果",
            field: "dyfo_hx_subsidy_assp.yan_shou_jie_guo"
          },
          {
            headerName: "补贴面积",
            field: "dyfo_hx_subsidy_assp.zx_bu_tie_mian_ji"
          },
          {
            headerName: "核销装修-核销需发补贴(元)",
            field: "dyfo_hx_subsidy_assp.zx_he_xiao_xu_fa_bu_tie"
          },
          {
            headerName: "核销样品-核销需发补贴金额(元)",
            field: "dyfo_hx_subsidy_assp.yp_he_xiao_xu_fa_bu_tie_jin_e"
          },
          {
            headerName: "核销厨电-需发补贴金额(元)",
            field: "dyfo_hx_subsidy_assp.cd_xu_fa_bu_tie_jin_e"
          },
          {
            headerName: "样板房-核销需发补贴金额(元)",
            field: "dyfo_hx_subsidy_assp.ybf_he_xiao_xu_fa_bu_tie_jin_e"
          },
          {
            headerName: "实际补贴总金额",
            field: "dyfo_subsidy_bpm.amountMoney"
          },
          {
            headerName: "预发是否特批",
            field: "dyfo_yf_subsidy_assp.tepi",
            format: {
              type: "DICT",
              enumFormat: [
                {
                  value: "是",
                  key: "1"
                },
                {
                  value: "否",
                  key: "0"
                },
                {
                  value: "否",
                  key: ""
                }
              ]
            }
          },
          {
            headerName: "核销是否特批",
            field: "dyfo_ad_subsidy_assp_ba.tepi",
            format: {
              type: "DICT",
              enumFormat: [
                {
                  value: "是",
                  key: "1"
                },
                {
                  value: "否",
                  key: "0"
                },
                {
                  value: "否",
                  key: ""
                }
              ]
            }
          },
          {
            headerName: "是否已同步bpm",
            field: "dyfo_subsidy_bpm.bpmStatus",
            format: {
              type: "DICT",
              enumFormat: BPM_STATUS.map((key, index) => {
                return {
                  value: key,
                  key: index
                };
              })
            }
          }
        ]
      },
      {
        sheetName: "样品子表明细",
        headers: [
          {
            headerName: "流程编号",
            field: "id"
          },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          {
            headerName: "商场名称",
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
          }
        ],
        verticalMergerTable: [
          "dyfo_yf_subsidy_item_assp",
          "dyfo_hx_subsidy_item_assp"
        ],
        subHeaders: [
          {
            headerName: "类型",
            field: "dyfo_yf_subsidy_item_assp.gong_chang_he_tong_zi_bian_hao",
            value: "预发",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "工厂合同自编号",
            field: "dyfo_yf_subsidy_item_assp.gong_chang_he_tong_zi_bian_hao",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "下单日期",
            field: "dyfo_yf_subsidy_item_assp.xia_dan_ri_qi",
            format: {
              colorFormat: "YELLOW",
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "型号",
            field: "dyfo_yf_subsidy_item_assp.xing_hao",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "数量",
            field: "dyfo_yf_subsidy_item_assp.shu_liang",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "订单属性",
            field: "dyfo_yf_subsidy_item_assp.ding_dan_shu_xing",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "产品类别",
            field: "dyfo_yf_subsidy_item_assp.chan_pin_lei_bie",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: ROOT_ASSP_production_classification.value
            }
          },
          {
            headerName: "品类",
            field: "dyfo_yf_subsidy_item_assp.yang_pin_pin_lei",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: ROOT_category.value
            }
          },
          {
            headerName: "是否标准样品",
            field: "dyfo_yf_subsidy_item_assp.yang_pin_lei_xing",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "标准销售价(元)",
            field: "dyfo_yf_subsidy_item_assp.biao_zhun_xiao_shou_jia",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "结算价(元)",
            field: "dyfo_yf_subsidy_item_assp.jie_suan_jia",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "样品备注说明",
            field: "dyfo_yf_subsidy_item_assp.yang_pin_bei_zhu_shuo_ming",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "补贴计算方式",
            field: "dyfo_yf_subsidy_item_assp.bu_tie_ji_suan_fang_shi",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: ROOT_ASSP_subsidy_calculate.value
            }
          },
          {
            headerName: "上样系数",
            field: "dyfo_yf_subsidy_item_assp.shang_yang_xi_shu",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "补贴系数",
            field: "dyfo_yf_subsidy_item_assp.bu_tie_xi_shu",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "补贴要求说明",
            field: "dyfo_yf_subsidy_item_assp.bu_tie_yao_qiu_shuo_ming",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "补贴金额(元)",
            field: "dyfo_yf_subsidy_item_assp.yang_pin_bu_tie_jin_e",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "类型",
            field: "dyfo_hx_subsidy_item_assp.gong_chang_he_tong_zi_bian_hao",
            value: "核销",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "工厂合同自编号",
            field: "dyfo_hx_subsidy_item_assp.gong_chang_he_tong_zi_bian_hao",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "下单日期",
            field: "dyfo_hx_subsidy_item_assp.xia_dan_ri_qi",
            format: {
              colorFormat: "YELLOW",
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "型号",
            field: "dyfo_hx_subsidy_item_assp.xing_hao",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "数量",
            field: "dyfo_hx_subsidy_item_assp.shu_liang",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "订单属性",
            field: "dyfo_hx_subsidy_item_assp.ding_dan_shu_xing",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "产品类别",
            field: "dyfo_hx_subsidy_item_assp.chan_pin_lei_bie",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: ROOT_ASSP_production_classification.value
            }
          },
          {
            headerName: "品类",
            field: "dyfo_hx_subsidy_item_assp.yang_pin_pin_lei",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: ROOT_category.value
            }
          },
          {
            headerName: "是否标准样品",
            field: "dyfo_hx_subsidy_item_assp.yang_pin_lei_xing",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "标准销售价(元)",
            field: "dyfo_hx_subsidy_item_assp.biao_zhun_xiao_shou_jia",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "结算价(元)",
            field: "dyfo_hx_subsidy_item_assp.jie_suan_jia",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "样品备注说明",
            field: "dyfo_hx_subsidy_item_assp.yang_pin_bei_zhu_shuo_ming",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "补贴计算方式",
            field: "dyfo_hx_subsidy_item_assp.bu_tie_ji_suan_fang_shi",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: ROOT_ASSP_subsidy_calculate.value
            }
          },
          {
            headerName: "上样系数",
            field: "dyfo_hx_subsidy_item_assp.shang_yang_xi_shu",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "补贴系数",
            field: "dyfo_hx_subsidy_item_assp.bu_tie_xi_shu",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "补贴要求说明",
            field: "dyfo_hx_subsidy_item_assp.bu_tie_yao_qiu_shuo_ming",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "补贴金额(元)",
            field: "dyfo_hx_subsidy_item_assp.yang_pin_bu_tie_jin_e",
            format: {
              colorFormat: "YELLOW"
            }
          }
        ]
      },
      {
        sheetName: "BPM子表明细",
        headers: [
          {
            headerName: "流程编号",
            field: "id"
          },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          {
            headerName: "商场名称",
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
          }
        ],
        subHeaders: [
          {
            headerName: "费用类型",
            field: "dyfo_subsidy_bpm_item.costTypeName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "K3客户编码",
            field: "dyfo_subsidy_bpm_item.k3Code",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "K3客户名称",
            field: "dyfo_subsidy_bpm_item.k3Name",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "费用物料名称",
            field: "dyfo_subsidy_bpm_item.materielName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "费用物料编码",
            field: "dyfo_subsidy_bpm_item.materielCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益/承担部门组织编码",
            field: "dyfo_subsidy_bpm_item.profitOrgCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益/承担部门组织名称",
            field: "dyfo_subsidy_bpm_item.profitOrgName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益/承担部门编码",
            field: "dyfo_subsidy_bpm_item.profitDepartCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益/承担部门名称",
            field: "dyfo_subsidy_bpm_item.profitDepartName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "经办人（工号）",
            field: "dyfo_subsidy_bpm_item.applyPersonNo",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "经办人（姓名）",
            field: "dyfo_subsidy_bpm_item.applyPersonName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "经办部门编码",
            field: "dyfo_subsidy_bpm_item.applyDeptCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "经办部门名称",
            field: "dyfo_subsidy_bpm_item.applyDeptName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "专项承担",
            field: "dyfo_subsidy_bpm_item.specialBear",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: [
                {
                  value: "是",
                  key: "1"
                },
                {
                  value: "否",
                  key: "0"
                }
              ]
            }
          },
          {
            headerName: "财务审核人（工号）",
            field: "dyfo_subsidy_bpm_item.accPersonNo",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "财务审核人（姓名）",
            field: "dyfo_subsidy_bpm_item.accPersonName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "业务日期",
            field: "dyfo_subsidy_bpm_item.applyDate",
            format: {
              colorFormat: "YELLOW",
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "实际补贴金额",
            field: "dyfo_subsidy_bpm_item.amountMoney",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "同步BPM状态",
            field: "dyfo_subsidy_bpm_item.bpmStatus",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: BPM_STATUS.map((key, index) => {
                return {
                  value: key,
                  key: index
                };
              })
            }
          },
          {
            headerName: "对应BPM单号",
            field: "dyfo_subsidy_bpm_item.bpmOrderNo",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "BPM是否支付完成",
            field: "dyfo_subsidy_bpm_item.bpmOrderStatus",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: BPM_ORDER_STATUS
            }
          }
        ]
      }
    ]
  },
  {
    business_type: "6",
    business_type_name: ["卖场补贴"],
    year: ["2022", "2023"],
    sheets: [
      {
        sheetName: "申报数据统计明细导出",
        headers: [
          { headerName: "流程编号", field: "id" },
          {
            headerName: "所属事业线",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
          },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          { headerName: "当前处理人", field: "groupUserName" },
          {
            headerName: "商场名称",
            field: "dyfo_ad_subsidy_assp_ba.org_name"
          },
          {
            headerName: "商场组织编码",
            field: "dyfo_ad_subsidy_assp_ba.org_code"
          },
          {
            headerName: "省份",
            field: "dyfo_ad_subsidy_assp_ba.org_address"
          },
          {
            headerName: "市场级别",
            field: "dyfo_ad_subsidy_assp_ba.market_level"
          },
          {
            headerName: "所属线别",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify"
          },
          {
            headerName: "所属经销部",
            field: "dyfo_ad_subsidy_assp_ba.belong_department"
          },
          {
            headerName: "关联填报活动",
            field: "dyfo_ad_subsidy_assp_ba.activity_name"
          },
          {
            headerName: "关联制度版本号",
            field: "dyfo_ad_subsidy_assp_ba.project_version"
          },
          {
            headerName: "申请人",
            field: "dyfo_ad_subsidy_assp_ba.applicant"
          },
          {
            headerName: "申请人电话",
            field: "dyfo_ad_subsidy_assp_ba.applicant_phone"
          },
          {
            headerName: "申请时间",
            field: "dyfo_ad_subsidy_assp_ba.applicant_time",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "申请补贴项目",
            field: "dyfo_ad_subsidy_assp_ba.project_name"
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
            headerName: "店面类型",
            field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_lei_xing",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_shop_type.value
            }
          },
          {
            headerName: "店面渠道",
            field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_qu_dao",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_shop_channel.value
            }
          },
          {
            headerName: "整改类型",
            field: "dyfo_subsidy_apply_info_assp_ba.zheng_gai_lei_xing",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_reform_type.value
            }
          },
          {
            headerName: "店面位置",
            field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_wei_zhi",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_shop_location.value
            }
          },
          {
            headerName: "卖场类型",
            field: "dyfo_subsidy_apply_info_assp_ba.mai_chang_lei_xing",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_market_type.value
            }
          },
          {
            headerName: "店面所在卖场名称",
            field: "dyfo_subsidy_apply_info_assp_ba.mai_chang_ming_cheng"
          },
          {
            headerName: "卖场布局",
            field: "dyfo_subsidy_apply_info_assp_ba.mai_chang_bu_ju",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_maket_arrangement.value
            }
          },
          {
            headerName: "客户性质",
            field: "dyfo_subsidy_apply_info_assp_ba.ke_hu_xing_zhi",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_customer_properties.value
            }
          },
          {
            headerName: "补贴项目",
            field: "dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu",
            format: {
              type: "DICT",
              enumFormat: ROOT_ASSP_market_subsidy_project.value
            }
          },
          {
            headerName: "备注",
            field: "dyfo_ad_subsidy_assp_ba.remark"
          },
          {
            headerName: "验收面积（㎡）",
            field: "dyfo_mcbt_biz.yan_shou_mian_ji"
          },
          {
            headerName: "验收结果",
            field: "dyfo_mcbt_biz.yan_shou_jie_guo"
          },
          {
            headerName: "验收时间",
            field: "dyfo_mcbt_biz.yan_shou_shi_jian",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "进驻时间",
            field: "dyfo_mcbt_biz.jin_zhu_shi_shi_jian",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "应发补贴金额(元)",
            field: "dyfo_mcbt_biz.ying_fa_bu_tie_jin_e"
          },
          {
            headerName: "样品单号",
            field: "dyfo_mcbt_biz.yang_ping_dan_hao"
          },

          {
            headerName: "首次下样时间",
            field: "dyfo_mcbt_biz.shou_ci_xia_yang_shi_jian",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "K3客户编码",
            field: "dyfo_subsidy_bpm.k3Code"
          },
          {
            headerName: "K3客户名称",
            field: "dyfo_subsidy_bpm.k3Name"
          },
          {
            headerName: "费用物料名称",
            field: "dyfo_subsidy_bpm.materielName"
          },
          {
            headerName: "费用物料编码",
            field: "dyfo_subsidy_bpm.materielCode"
          },
          // {
          //   headerName: "收益/承担部门组织编码",
          //   field: "dyfo_subsidy_bpm.profitOrgCode"
          // },
          // {
          //   headerName: "收益/承担部门组织名称",
          //   field: "dyfo_subsidy_bpm.profitOrgName"
          // },
          {
            headerName: "收益/承担部门编码",
            field: "dyfo_subsidy_bpm.profitDepartCode"
          },
          {
            headerName: "收益/承担部门名称",
            field: "dyfo_subsidy_bpm.profitDepartName"
          },
          {
            headerName: "经办人（姓名）",
            field: "dyfo_subsidy_bpm.applyPersonName"
          },
          {
            headerName: "经办人（工号）",
            field: "dyfo_subsidy_bpm.applyPersonNo"
          },
          {
            headerName: "经办部门编码",
            field: "dyfo_subsidy_bpm.applyDeptCode"
          },
          {
            headerName: "经办部门名称",
            field: "dyfo_subsidy_bpm.applyDeptName"
          },
          {
            headerName: "专项承担",
            field: "dyfo_subsidy_bpm.specialBear",
            format: {
              type: "DICT",
              enumFormat: [
                {
                  value: "是",
                  key: "1"
                },
                {
                  value: "否",
                  key: "0"
                }
              ]
            }
          },
          {
            headerName: "财务审核人（工号）",
            field: "dyfo_subsidy_bpm.accPersonNo"
          },
          {
            headerName: "财务审核人（姓名）",
            field: "dyfo_subsidy_bpm.accPersonName"
          },
          {
            headerName: "业务日期",
            field: "dyfo_subsidy_bpm.applyDate",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "实际补贴金额",
            field: "dyfo_subsidy_bpm.amountMoney"
          },
          {
            headerName: "同步bpm状态",
            field: "dyfo_subsidy_bpm.bpmStatus",
            format: {
              type: "DICT",
              enumFormat: BPM_STATUS.map((key, index) => {
                return {
                  value: key,
                  key: index
                };
              })
            }
          },
          {
            headerName: "对应BPM单号",
            field: "dyfo_subsidy_bpm.bpmOrderNo"
          },
          {
            headerName: "BPM是否支付完成",
            field: "dyfo_subsidy_bpm.bpmOrderStatus",
            format: {
              type: "DICT",
              enumFormat: BPM_ORDER_STATUS
            }
          },
          {
            headerName: "是否特批",
            field: "dyfo_ad_subsidy_assp_ba.tepi",
            format: {
              type: "DICT",
              enumFormat: [
                {
                  value: "是",
                  key: "1"
                },
                {
                  value: "否",
                  key: "0"
                },
                {
                  value: "否",
                  key: ""
                }
              ]
            }
          }
        ]
      }
    ]
  },
  {
    business_type: "11",
    business_type_name: ["通用补贴", "通用补贴(集团)"],
    year: ["2022", "2023"],
    sheets: [
      {
        sheetName: "通用补贴主表",
        headers: [
          { headerName: "流程编号", field: "id" },
          {
            headerName: "所属事业线",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
          },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          { headerName: "当前处理人", field: "groupUserName" },
          {
            headerName: "申请人",
            field: "dyfo_ad_subsidy_assp_ba.applicant"
          },
          {
            headerName: "申请人电话",
            field: "dyfo_ad_subsidy_assp_ba.applicant_phone"
          },
          {
            headerName: "申请时间",
            field: "dyfo_ad_subsidy_assp_ba.applicant_time",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "所属事业部",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
          },
          {
            headerName: "客户所属事业线",
            field: "dyfo_general_subsidy_ba.ke_hu_belong_classify_type"
          },
          {
            headerName: "费用物料名称",
            field: "dyfo_subsidy_bpm.materielName"
          },
          {
            headerName: "费用物料编码",
            field: "dyfo_subsidy_bpm.materielCode"
          },
          {
            headerName: "业务日期",
            field: "dyfo_subsidy_bpm.applyDate",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "经办人（工号）",
            field: "dyfo_subsidy_bpm.applyPersonNo"
          },
          {
            headerName: "经办人（姓名）",
            field: "dyfo_subsidy_bpm.applyPersonName"
          },
          {
            headerName: "经办部门编码",
            field: "dyfo_subsidy_bpm.applyDeptCode"
          },
          {
            headerName: "经办部门名称",
            field: "dyfo_subsidy_bpm.applyDeptName"
          },
          {
            headerName: "专项承担",
            field: "dyfo_subsidy_bpm.specialBear",
            format: {
              type: "DICT",
              enumFormat: [
                {
                  value: "是",
                  key: "1"
                },
                {
                  value: "否",
                  key: "0"
                }
              ]
            }
          },
          {
            headerName: "财务审核人（工号）",
            field: "dyfo_subsidy_bpm.accPersonNo"
          },
          {
            headerName: "财务审核人（姓名）",
            field: "dyfo_subsidy_bpm.accPersonName"
          },
          {
            headerName: "同步BPM状态",
            field: "dyfo_subsidy_bpm.bpmStatus",
            format: {
              type: "DICT",
              enumFormat: BPM_STATUS.map((key, index) => {
                return {
                  value: key,
                  key: index
                };
              })
            }
          },
          {
            headerName: "对应BPM单号",
            field: "dyfo_subsidy_bpm.bpmOrderNo"
          },
          {
            headerName: "BPM是否支付完成",
            field: "dyfo_subsidy_bpm.bpmOrderStatus",
            format: {
              type: "DICT",
              enumFormat: BPM_ORDER_STATUS
            }
          },
          {
            headerName: "合计实际补贴金额",
            field: "dyfo_subsidy_bpm.amountMoney"
          },
          {
            headerName: "业务会签审核人（可多个）",
            field: "dyfo_general_subsidy_ba.ye_wu_hui_qian_shen_he_ren"
          },
          {
            headerName: "总经理审批人",
            field: "dyfo_general_subsidy_ba.zong_jing_li_shen_pi_ren"
          },
          {
            headerName: "营销总裁审批人",
            field: "dyfo_general_subsidy_ba.ying_xiao_zong_cai_shen_pi_ren"
          },
          {
            headerName: "总经理助理审批人",
            field: "dyfo_general_subsidy_ba.zong_jing_li_zhu_li"
          },
          {
            headerName: "分管副总审批人",
            field: "dyfo_general_subsidy_ba.fen_guan_fu_zong_shen_pi_ren"
          }
        ]
      },
      {
        sheetName: "商场补贴明细",
        headers: [
          { headerName: "流程编号", field: "id" },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          {
            headerName: "所属事业部",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
          },
          {
            headerName: "客户所属事业线",
            field: "dyfo_general_subsidy_ba.ke_hu_belong_classify_name"
          }
        ],
        subHeaders: [
          {
            headerName: "商场名称",
            field: "dyfo_general_subsidy_apply_info_biz.org_name",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "组织编码",
            field: "dyfo_general_subsidy_apply_info_biz.org_code",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "代理商类型",
            field: "dyfo_general_subsidy_apply_info_biz.org_type",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "法人",
            field: "dyfo_general_subsidy_apply_info_biz.legal_person",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "法人电话",
            field: "dyfo_general_subsidy_apply_info_biz.legal_person_phone",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "加盟时间",
            field: "dyfo_general_subsidy_apply_info_biz.join_time",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "省份",
            field: "dyfo_general_subsidy_apply_info_biz.province",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "商场地址",
            field: "dyfo_general_subsidy_apply_info_biz.org_address",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "市场级别",
            field: "dyfo_general_subsidy_apply_info_biz.market_level",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "所属线别",
            field: "dyfo_general_subsidy_apply_info_biz.belong_classify",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "所属经销部",
            field: "dyfo_general_subsidy_apply_info_biz.belong_department",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "补贴分类",
            field: "dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: ROOT_ASSP_common_subsidy_classify.value
            }
          },
          {
            headerName: "申请补贴项目",
            field: "dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: ROOT_ASSP_common_subsidy_project.value
            }
          },
          {
            headerName: "K3客户编码",
            field: "dyfo_general_subsidy_apply_info_biz.k3Code",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "K3客户名称",
            field: "dyfo_general_subsidy_apply_info_biz.k3Name",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "实际补贴金额",
            field: "dyfo_general_subsidy_apply_info_biz.amountMoney",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "备注",
            field: "dyfo_general_subsidy_apply_info_biz.bei_zhu",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "承担部门组织编码",
            field: "dyfo_general_subsidy_apply_info_biz.profitOrgCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "承担部门组织名称",
            field: "dyfo_general_subsidy_apply_info_biz.profitOrgName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益承担部门编码",
            field: "dyfo_general_subsidy_apply_info_biz.profitDepartCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益承担部门名称",
            field: "dyfo_general_subsidy_apply_info_biz.profitDepartName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "BPM是否支付完成",
            field: "dyfo_subsidy_bpm.bpmOrderStatus",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: BPM_ORDER_STATUS
            }
          }
        ]
      }
    ]
  },
  {
    business_type: "12",
    business_type_name: ["通用补贴(经销商)"],
    year: ["2022", "2023"],
    sheets: [
      {
        sheetName: "通用补贴(经销商)主表",
        headers: [
          { headerName: "流程编号", field: "id" },
          {
            headerName: "所属事业线",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
          },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          { headerName: "当前处理人", field: "groupUserName" },
          {
            headerName: "客户所属事业线",
            field: "dyfo_general_subsidy_ba.ke_hu_belong_classify_type"
          },
          {
            headerName: "商场名称",
            field: "dyfo_ad_subsidy_assp_ba.org_name"
          },
          {
            headerName: "商场组织编码",
            field: "dyfo_ad_subsidy_assp_ba.org_code"
          },
          {
            headerName: "市场级别",
            field: "dyfo_ad_subsidy_assp_ba.market_level"
          },
          {
            headerName: "所属经销部",
            field: "dyfo_ad_subsidy_assp_ba.belong_department"
          },
          {
            headerName: "所属线别",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify"
          },
          {
            headerName: "费用物料名称",
            field: "dyfo_subsidy_bpm.materielName"
          },
          {
            headerName: "费用物料编码",
            field: "dyfo_subsidy_bpm.materielCode"
          },
          {
            headerName: "业务日期",
            field: "dyfo_subsidy_bpm.applyDate",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "经办人（工号）",
            field: "dyfo_subsidy_bpm.applyPersonNo"
          },
          {
            headerName: "经办人（姓名）",
            field: "dyfo_subsidy_bpm.applyPersonName"
          },
          {
            headerName: "经办部门编码",
            field: "dyfo_subsidy_bpm.applyDeptCode"
          },
          {
            headerName: "经办部门名称",
            field: "dyfo_subsidy_bpm.applyDeptName"
          },
          {
            headerName: "是否当年承担",
            field: "dyfo_subsidy_bpm.specialBear",
            format: {
              type: "DICT",
              enumFormat: [
                {
                  value: "是",
                  key: "1"
                },
                {
                  value: "否",
                  key: "0"
                }
              ]
            }
          },
          {
            headerName: "财务审核人（工号）",
            field: "dyfo_subsidy_bpm.accPersonNo"
          },
          {
            headerName: "财务审核人（姓名）",
            field: "dyfo_subsidy_bpm.accPersonName"
          },
          {
            headerName: "同步BPM状态",
            field: "dyfo_subsidy_bpm.bpmStatus",
            format: {
              type: "DICT",
              enumFormat: BPM_STATUS.map((key, index) => {
                return {
                  value: key,
                  key: index
                };
              })
            }
          },
          {
            headerName: "对应BPM单号",
            field: "dyfo_subsidy_bpm.bpmOrderNo"
          },
          {
            headerName: "BPM是否支付完成",
            field: "dyfo_subsidy_bpm.bpmOrderStatus",
            format: {
              type: "DICT",
              enumFormat: BPM_ORDER_STATUS
            }
          },
          {
            headerName: "合计补贴金额",
            field: "dyfo_subsidy_bpm.amountMoney"
          },
          {
            headerName: "业务会签审核人（可多个）",
            field: "dyfo_general_subsidy_ba.ye_wu_hui_qian_shen_he_ren"
          }
        ]
      },
      {
        sheetName: "通用补贴(经销商)子表-补贴明细",
        headers: [
          { headerName: "流程编号", field: "id" },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          {
            headerName: "客户所属事业线",
            field: "dyfo_general_subsidy_ba.ke_hu_belong_classify_name"
          },
          {
            headerName: "商场名称",
            field: "dyfo_ad_subsidy_assp_ba.org_name"
          },
          {
            headerName: "组织编码",
            field: "dyfo_ad_subsidy_assp_ba.org_code"
          },
          {
            headerName: "市场级别",
            field: "dyfo_ad_subsidy_assp_ba.market_level"
          },
          {
            headerName: "所属线别",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify"
          },
          {
            headerName: "所属经销部",
            field: "dyfo_ad_subsidy_assp_ba.belong_department"
          }
        ],
        subHeaders: [
          {
            headerName: "申请补贴项目",
            field: "dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: ROOT_ASSP_common_subsidy_project.value
            }
          },
          {
            headerName: "K3客户名称",
            field: "dyfo_general_subsidy_apply_info_biz.k3Name",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "K3客户编码",
            field: "dyfo_general_subsidy_apply_info_biz.k3Code",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "补贴金额",
            field: "dyfo_general_subsidy_apply_info_biz.amountMoney",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "备注",
            field: "dyfo_general_subsidy_apply_info_biz.bei_zhu",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "承担部门组织编码",
            field: "dyfo_general_subsidy_apply_info_biz.profitOrgCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益/承担部门组织编码",
            field: "dyfo_general_subsidy_apply_info_biz.profitOrgName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益承担部门编码",
            field: "dyfo_general_subsidy_apply_info_biz.profitDepartCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益承担部门名称",
            field: "dyfo_general_subsidy_apply_info_biz.profitDepartName",
            format: {
              colorFormat: "YELLOW"
            }
          }
        ]
      }
    ]
  },
  {
    business_type: "13",
    business_type_name: ["调整补贴"],
    year: ["2022", "2023"],
    sheets: [
      {
        sheetName: "补贴金额调整主表",
        headers: [
          { headerName: "流程编号", field: "id" },
          {
            headerName: "所属事业线",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
          },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          { headerName: "当前处理人", field: "groupUserName" },
          {
            headerName: "商场名称",
            field: "dyfo_ad_subsidy_assp_ba.org_name"
          },
          {
            headerName: "组织编码",
            field: "dyfo_ad_subsidy_assp_ba.org_code"
          },
          {
            headerName: "代理商类型",
            field: "dyfo_ad_subsidy_assp_ba.org_type"
          },
          {
            headerName: "法人",
            field: "dyfo_ad_subsidy_assp_ba.legal_person"
          },
          {
            headerName: "法人电话",
            field: "dyfo_ad_subsidy_assp_ba.legal_person_phone"
          },
          {
            headerName: "加盟时间",
            field: "dyfo_ad_subsidy_assp_ba.join_time"
          },
          {
            headerName: "省份",
            field: "dyfo_ad_subsidy_assp_ba.province"
          },
          {
            headerName: "商场地址",
            field: "dyfo_ad_subsidy_assp_ba.org_address"
          },
          {
            headerName: "市场级别",
            field: "dyfo_ad_subsidy_assp_ba.market_level"
          },
          {
            headerName: "所属线别",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify"
          },
          {
            headerName: "所属经销部",
            field: "dyfo_ad_subsidy_assp_ba.belong_department"
          },
          {
            headerName: "所属事业部",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
          },
          {
            headerName: "填报项目",
            field: "dyfo_ad_subsidy_assp_ba.project_name"
          },
          {
            headerName: "所属年份",
            field: "dyfo_ad_subsidy_assp_ba.business_year"
          },
          {
            headerName: "申请人",
            field: "dyfo_ad_subsidy_assp_ba.applicant"
          },
          {
            headerName: "申请人电话",
            field: "dyfo_ad_subsidy_assp_ba.applicant_phone"
          },
          {
            headerName: "申请时间",
            field: "dyfo_ad_subsidy_assp_ba.applicant_time",
            format: {
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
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
            headerName: "原单单号",
            field: "dyfo_ad_subsidy_assp_ba.order_id"
          },
          {
            headerName: "对调整的原因进行说明",
            field: "dyfo_tzdbt_biz.dui_tiao_zhen_dan_yuan_yin_shuo_ming"
          },
          {
            headerName: "申请附件",
            field: "dyfo_subsidy_apply_info_assp_ba.fu_jian"
          },
          {
            headerName: "合计补贴金额",
            field: "dyfo_tzdbt_biz.he_ji_bu_tie_jin_er"
          },
          {
            headerName: "同步BPM状态",
            field: "dyfo_subsidy_bpm.bpmStatus",
            format: {
              type: "DICT",
              enumFormat: BPM_STATUS.map((key, index) => {
                return {
                  value: key,
                  key: index
                };
              })
            }
          }
        ]
      },
      {
        sheetName: "补贴金额调整子表-补贴明细",
        headers: [
          { headerName: "流程编号", field: "id" },
          { headerName: "审核状态", field: "status" },
          { headerName: "当前节点", field: "groupTaskAliasName" },
          {
            headerName: "所属事业部",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
          },
          {
            headerName: "市场级别",
            field: "dyfo_ad_subsidy_assp_ba.market_level"
          },
          {
            headerName: "所属线别",
            field: "dyfo_ad_subsidy_assp_ba.belong_classify"
          },
          {
            headerName: "所属经销部",
            field: "dyfo_ad_subsidy_assp_ba.belong_department"
          },
          {
            headerName: "商场名称",
            field: "dyfo_ad_subsidy_assp_ba.org_name"
          },
          {
            headerName: "组织编码",
            field: "dyfo_ad_subsidy_assp_ba.org_code"
          },
          {
            headerName: "店面名称",
            field: "dyfo_ad_subsidy_assp_ba.shop_name"
          },
          {
            headerName: "店面编码",
            field: "dyfo_ad_subsidy_assp_ba.shop_code"
          }
        ],
        subHeaders: [
          {
            headerName: "申请补贴项目",
            field: "dyfo_subsidy_bpm_item.costTypeName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "本次实际补贴金额",
            field: "dyfo_subsidy_bpm_item.amountMoney",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "K3客户编码",
            field: "dyfo_subsidy_bpm_item.k3Code",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "K3客户名称",
            field: "dyfo_subsidy_bpm_item.k3Name",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "费用物料名称",
            field: "dyfo_subsidy_bpm_item.materielName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "费用物料编码",
            field: "dyfo_subsidy_bpm_item.materielCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益/承担部门组织编码",
            field: "dyfo_subsidy_bpm_item.profitOrgCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益/承担部门组织名称",
            field: "dyfo_subsidy_bpm_item.profitOrgName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益/承担部门编码",
            field: "dyfo_subsidy_bpm_item.profitDepartCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "收益/承担部门名称",
            field: "dyfo_subsidy_bpm_item.profitDepartName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "业务日期",
            field: "dyfo_subsidy_bpm_item.applyDate",
            format: {
              colorFormat: "YELLOW",
              type: "TIME",
              timeFormat: "yyyy-MM-dd HH:mm:ss"
            }
          },
          {
            headerName: "同步BPM状态",
            field: "dyfo_subsidy_bpm_item.bpmOrderNo",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: BPM_STATUS.map((key, index) => {
                return {
                  value: key,
                  key: index
                };
              })
            }
          },
          {
            headerName: "对应BPM单号",
            field: "dyfo_subsidy_bpm_item.bpmOrderNo",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "BPM是否支付完成",
            field: "dyfo_subsidy_bpm_item.bpmOrderStatus",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: BPM_ORDER_STATUS
            }
          },
          {
            headerName: "经办人（工号）",
            field: "dyfo_subsidy_bpm_item.applyPersonNo",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "经办人（姓名）",
            field: "dyfo_subsidy_bpm_item.applyPersonName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "经办部门编码",
            field: "dyfo_subsidy_bpm_item.applyDeptCode",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "经办部门名称",
            field: "dyfo_subsidy_bpm_item.applyDeptName",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "是否当年承担",
            field: "dyfo_subsidy_bpm_item.specialBear",
            format: {
              colorFormat: "YELLOW",
              type: "DICT",
              enumFormat: [
                {
                  value: "是",
                  key: "1"
                },
                {
                  value: "否",
                  key: "0"
                }
              ]
            }
          },
          {
            headerName: "财务审核人（工号）",
            field: "dyfo_subsidy_bpm_item.accPersonNo",
            format: {
              colorFormat: "YELLOW"
            }
          },
          {
            headerName: "财务审核人（姓名）",
            field: "dyfo_subsidy_bpm_item.accPersonName",
            format: {
              colorFormat: "YELLOW"
            }
          }
        ]
      }
    ]
  }
];

// 获取可选补贴类型
export function getBusinessTypeList() {
  const labelList = tableKeyList.reduce((pre, cur) => {
    return [...pre, ...cur.business_type_name];
  }, []);

  return labelList.map(item => ({
    label: item,
    value: item
  }));
}
