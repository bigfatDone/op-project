import { useProjectSelect } from "./useProject";
import {
  BPM_STATUS,
  BPM_ORDER_STATUS,
  FLOW_CENTER_STATUS
} from "@/helper/constant";
import { getByPath } from "@/helper/tool";
import { useFormConfig } from "./useFormConfig";
import { useTimeout } from "@vueuse/core";
import { ref } from "vue-demi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

const { getDictData, ...dictData } = useDictData([
  "ROOT_ASSP_ad_subsidy_project", // 广告补贴：广告类型
  "ROOT_ASSP_common_subsidy_classify", // 补贴分类
  "ROOT_ASSP_common_subsidy_project", // 通用补贴项目
  "ROOT_ASSP_market_subsidy_project", // 卖场补贴项目
  "ROOT_market_classify",
  "ROOT_ASSP_ad_location", // 广告补贴：广告位置
  "ROOT_ASSP_decoration_sample_subsidy_project", // 申请补贴项目
  "ROOT_ASSP_subsidy_calculate", // 补贴计算方式
  "ROOT_ASSP_reform_type", // 整改类型
  "ROOT_ASSP_shop_type", // 店面性质
  "ROOT_ASSP_new_shop_type",
  "ROOT_ASSP_shop_channel",
  "ROOT_ASSP_shop_location", // 店面位置
  "ROOT_ASSP_market_type", // 卖场类型
  "ROOT_ASSP_maket_arrangement",
  "ROOT_ASSP_customer_properties",
  "ROOT_ASSP_production_classification", // 产品类别
  "ROOT_category" // 品类
]);
// TODO: 这里组件库要更新，getDictData支持增加传入dictType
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
let systemHeaders = [
  { prop: "id", label: "流程编号", width: 180 },
  { prop: "name", label: "标题", width: 200 },
  {
    prop: "status",
    label: "状态",
    width: 80,
    template: (h, props) => {
      if (props.row.status) {
        return FLOW_CENTER_STATUS[props.row.status];
      } else {
        return " - ";
      }
    },
    enumFormat: Object.entries(FLOW_CENTER_STATUS).map(([key, value]) => {
      return {
        key,
        value
      };
    })
  },
  { prop: "startTime", label: "填报提交时间", width: 160, type: "date" },
  { prop: "endTime", label: "流程结束时间", width: 160, type: "date" }
];

const baseTableHeaders = [
  ...systemHeaders,
  {
    prop: "dyfo_ad_subsidy_assp_ba.business_year",
    label: "所属年份",
    width: 100
  },
  {
    prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
    label: "所属事业部",
    width: 180
  },
  {
    prop: "dyfo_ad_subsidy_assp_ba.belong_department",
    label: "所属经销部",
    width: 140
  },
  {
    prop: "dyfo_ad_subsidy_assp_ba.market_level",
    label: "市场级别",
    width: 80
  },
  {
    prop: "dyfo_ad_subsidy_assp_ba.belong_classify",
    label: "所属线别",
    width: 80
  },
  {
    prop: "dyfo_ad_subsidy_assp_ba.org_name",
    label: "商场名称",
    width: 140
  },
  {
    prop: "dyfo_ad_subsidy_assp_ba.org_code",
    label: "商场组织编码",
    width: 120
  },
  {
    prop: "dyfo_ad_subsidy_assp_ba.shop_name",
    label: "店面名称",
    width: 120
  },
  {
    prop: "dyfo_ad_subsidy_assp_ba.shop_code",
    label: "店面编码",
    width: 120
  },
  {
    prop: "dyfo_ad_subsidy_assp_ba.applicant_time",
    label: "申请时间",
    width: 160,
    type: "date"
  }
];
const TZBTSubSheets = [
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
];

/**
 * 处理表格头部和导出头部方法
 *
 * 1、先根据所属事业线 + 年份 + 补贴类型获取制度项目数据
 *
 * 2、再通过制度项目Id获取表单配置
 *
 * 3、根据表单配置处理options和类型
 *
 * 4、主表表头根据tableHeader.value获取，并根据localStorage的OP_TABLE_STORE处理表头字段数量
 *
 * 5、子表根据curTableInfo.value分sheet,表头根据curSubFields.value获取
 *
 * 6、调整补贴需要特殊处理
 *
 * @param {*} selection 可确定唯一制度的事业线、年份、补贴类型
 * @returns
 */
export function useHeaders(selection) {
  const { ready, start } = useTimeout(200, { controls: true });

  const tableHeader = ref([]);
  const curMainFields = ref([]);
  const curSubFields = ref([]);
  const curTableInfo = ref([]);
  // 根据所属事业线 + 年份 + 补贴类型获取制度项目数据
  const { getSubsidiesProjectData } = useProjectSelect(selection);
  const { getFormConfigByProjectId } = useFormConfig(selection);

  // 根据表单配置处理options和类型
  // 如果存在字典或者下拉选项，将给item增加enumFormat和template
  // 如果是日期类型，将给item增加type = date
  function handleOptions(obj, item) {
    // 非attachment类型的字段才会显示在表格中
    if (
      (obj.ctrlType === "select" && obj.options.fromDicType) ||
      obj.ctrlType === "dic"
    ) {
      // 如果有配置字典，则使用字段选项
      const path = obj.fieldPath;
      const dictType = obj.options.fromDicType || obj.options.dic;
      const options = dictData[dictType] ? dictData[dictType].value : [];
      if (options.length === 0) {
        console.log(obj);
      }
      // 提前准备好导出需要的字段
      item.enumFormat = options.map(item => {
        return {
          key: item.value,
          value: item.label
        };
      });
      item.template = (h, props) => {
        const _val = getByPath(props.row, path);
        if (_val) {
          const text = getMutipleDictLabel(_val, options);
          return h("span", {}, text);
        } else {
          return "";
        }
      };
    }
    if (obj.ctrlType === "select" && !obj.options.fromDicType) {
      // 如果没有，则直接用options翻译
      const options = obj.options.options;
      const path = obj.fieldPath;
      item.enumFormat = options;
      item.template = (h, props) => {
        const _val = getByPath(props.row, path);
        const item = options.find(item => item.key == _val);
        if (item) {
          return item.value;
        } else {
          return "";
        }
      };
    }
    if (obj.ctrlType === "date" || obj.columnType === "date") {
      item.type = "date";
    }
    return item;
  }
  async function getMainFieldHeadersByFormConfig() {
    start();
    const projectData = await getSubsidiesProjectData();
    // 再通过制度项目Id获取表单配置
    if (projectData) {
      const {
        mainFields,
        subFields,
        tableInfo
      } = await getFormConfigByProjectId(projectData.id);
      curMainFields.value = mainFields;
      curSubFields.value = subFields;
      curTableInfo.value = tableInfo;
      tableHeader.value = mainFields.reduce((acc, cur) => {
        // 非attachment类型的字段才会显示在表格中
        if (cur.ctrlType === "attachment") {
          return acc;
        }
        if (!cur.title) {
          return acc;
        }
        const baseItem = {
          label: cur.title,
          prop: cur.fieldPath,
          width: 180
        };
        handleOptions(cur, baseItem);
        acc.push(baseItem);
        return acc;
      }, systemHeaders);

      // 查看tableHeader是否已经有主表的bpmStatus
      const hasBpmStatus = tableHeader.value.find(
        item => item.prop === "dyfo_subsidy_bpm.bpmStatus"
      );
      if (!hasBpmStatus) {
        tableHeader.value.push({
          prop: "dyfo_subsidy_bpm.bpmStatus",
          label: "是否已同步bpm",
          width: 120,
          enumFormat: BPM_STATUS.map((item, index) => {
            return {
              key: index,
              value: item
            };
          }),
          template: (h, props) => {
            const _val = getByPath(props.row, "dyfo_subsidy_bpm.bpmStatus");
            if (_val) {
              const text = BPM_STATUS[_val];
              return h("span", {}, text);
            } else {
              return "-";
            }
          }
        });
      }
    } else {
      tableHeader.value = baseTableHeaders;

      // 调整补贴特殊推入调整合计补贴金额
      if (selection.value.businessType == "13") {
        tableHeader.value.push({
          prop: "dyfo_tzdbt_biz.he_ji_bu_tie_jin_er",
          label: "合计补贴金额",
          width: 180
        });
      }
    }
    return tableHeader.value;
  }

  function getMainFieldExportSheets(tableId) {
    // 获取locationStorage的OP_TABLE_STORE
    let displayTable = [...tableHeader.value];
    if (localStorage.getItem("OP_TABLE_STORE")) {
      // displayColumnStore有tableId的值
      const OP_TABLE_STORE = JSON.parse(localStorage.getItem("OP_TABLE_STORE"));
      const displayColumnStore = OP_TABLE_STORE.displayColumnStore[tableId];
      if (displayColumnStore) {
        displayTable = displayTable.filter(item => {
          return displayColumnStore.includes(item.prop);
        });
      }
    }
    const sheets = [];

    // 处理主表表头
    const mainSheetHeader = displayTable.map(item => {
      const _i = {
        headerName: item.label,
        field: item.prop
      };
      if (item.enumFormat) {
        _i.format = {
          type: "DICT",
          enumFormat: item.enumFormat
        };
      }
      if (item.type === "date") {
        _i.format = {
          type: "TIME",
          timeFormat: "yyyy-MM-dd HH:mm:ss"
        };
      }
      return _i;
    });
    sheets.push({
      sheetName: "商场申报明细",
      headers: mainSheetHeader
    });

    // 处理子表表头
    // 调整补贴需要特殊处理，他是所有selection组合都固定sheet和表头
    if (selection.value.businessType == "13") {
      sheets.push(...TZBTSubSheets);
      return sheets;
    }
    // console.log(curSubFields.value);
    // console.log(curTableInfo.value);
    const subRelateMainTable = [{ headerName: "流程编号", field: "id" }];
    const subSheetMap = {};
    curTableInfo.value.forEach(item => {
      if (!subSheetMap[item.name]) {
        // 特殊处理一下预发和核销的子表名称
        let _name = "";
        if (item.name.indexOf("_yf_") > -1) {
          _name = "预发";
        } else if (item.name.indexOf("_hx_") > -1) {
          _name = "核销";
        }
        subSheetMap[item.name] = {
          sheetName: _name + item.desc,
          headers: [...subRelateMainTable],
          subHeaders: []
        };
      }
    });
    curSubFields.value.forEach(item => {
      const _i = {
        headerName: item.title || item.desc,
        field: item.permissionPath,
        format: {
          colorFormat: "YELLOW"
        }
      };
      handleOptions(item, _i);
      // 处理表头需要的数据
      if (_i.enumFormat) {
        _i.format = Object.assign(_i.format, {
          type: "DICT",
          enumFormat: _i.enumFormat
        });
      }
      if (_i.type === "date") {
        _i.format = Object.assign(_i.format, {
          type: "TIME",
          timeFormat: "yyyy-MM-dd HH:mm:ss"
        });
      }
      if (subSheetMap[item.tableName] && item.ctrlType !== "attachment") {
        subSheetMap[item.tableName].subHeaders.push(_i);
      }
    });
    const subSheets = Object.values(subSheetMap);
    sheets.push(...subSheets);
    return sheets;
  }
  function setSheetHeader(sheets = []) {
    // 处理主表表头
    const sheetHeader = sheets.map(item => {
      const _i = {
        headerName: item.label,
        field: item.prop
      };
      if (item.enumFormat) {
        _i.format = {
          type: "DICT",
          enumFormat: item.enumFormat
        };
      }
      if (item.type === "date") {
        _i.format = {
          type: "TIME",
          timeFormat: "yyyy-MM-dd HH:mm:ss"
        };
      }
      return _i;
    });
    return sheetHeader;
  }
  function resetData() {
    systemHeaders = [
      { prop: "id", label: "流程编号", width: 180 },
      { prop: "name", label: "标题", width: 200 },
      {
        prop: "status",
        label: "状态",
        width: 80,
        template: (h, props) => {
          if (props.row.status) {
            return FLOW_CENTER_STATUS[props.row.status];
          } else {
            return " - ";
          }
        },
        enumFormat: Object.entries(FLOW_CENTER_STATUS).map(([key, value]) => {
          return {
            key,
            value
          };
        })
      },
      { prop: "startTime", label: "填报提交时间", width: 160, type: "date" },
      { prop: "endTime", label: "流程结束时间", width: 160, type: "date" }
    ];
    tableHeader.value = [];
  }
  return {
    ready,
    getMainFieldHeadersByFormConfig,
    getMainFieldExportSheets,
    resetData,
    setSheetHeader
  };
}
