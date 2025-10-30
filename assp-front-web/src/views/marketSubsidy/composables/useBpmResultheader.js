import { defineComponent, ref, computed, watch, h } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import moment from "moment"; //日期格式化插件
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
import { BPM_ORDER_STATUS } from "@/helper/constant";

import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

import { Message } from "element-ui";

const { getDictData, ...dictData } = useDictData([
  "ROOT_ASSP_common_subsidy_project" // 通用补贴项目
]);
// TODO: 这里组件库要更新，getDictData支持增加传入dictType
getDictData();
const specialBearList = [
  {
    key: "0",
    value: "否"
  },
  {
    key: "1",
    value: "是"
  }
];
const costTypeList = [
  {
    key: "hx_YXBT_GG",
    value: "核销广告补贴"
  },
  {
    key: "yf_YXBT_GG",
    value: "预发广告补贴"
  },
  {
    key: "yf_YXBT_YP",
    value: "预发样品补贴"
  },
  {
    key: "yf_YXBT_ZX",
    value: "预发装修补贴"
  },
  {
    key: "hx_YXBT_YP",
    value: "核销样品补贴"
  },
  {
    key: "hx_YXBT_ZX",
    value: "核销装修补贴"
  },
  {
    key: "TZBT_yf_YXBT_YP",
    value: "调整补贴"
  },
  {
    key: "TZBT_yf_YXBT_ZX",
    value: "调整补贴"
  },
  {
    key: "TZBT_hx_YXBT_YP",
    value: "调整补贴"
  },
  {
    key: "TZBT_hx_YXBT_ZX",
    value: "调整补贴"
  },
  {
    key: "TZBT",
    value: "调整补贴"
  },
  {
    key: "YXBT_GG",
    value: "广告补贴"
  },
  {
    key: "YXBT_JTTY",
    value: "通用补贴(集团)"
  },
  {
    key: "YXBT_JXSTY",
    value: "通用补贴(经销商)"
  },
  {
    key: "YXBT_MC",
    value: "卖场补贴"
  },
  {
    key: "YXBT_CD",
    value: "厨电补贴"
  },
  {
    key: "YXBT_YPD",
    value: "样品单补贴"
  },
  {
    key: "YXBT_TSYP",
    value: "特殊样品补贴"
  },
  {
    key: "YXBT_JTTY_YPD",
    value: "通用(集团)样品单补贴"
  }
];
export function useBpmResultheader() {
  const router = useRouter();
  const shopTableHeader = ref([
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
      label: "ASSP流程编号",
      prop: "instId",
      width: 180
    },
    {
      label: "BPM费用补贴单号",
      prop: "bpmOrderNo",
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
                viewBpmBill(props.row);
              }
            }
          },
          props.row.bpmOrderNo
        );
      }
    },
    {
      label: "BPM结算金额",
      prop: "bpmSettlementAmount",
      width: 180
    },
    {
      label: "BPM是否支付完成",
      prop: "bpmOrderStatus",
      width: 180,
      template: (h, props) => {
        let peek = BPM_ORDER_STATUS.find(
          i => i.key == props.row.bpmOrderStatus
        );
        return h("span", peek && peek.value);
      }
    },
    {
      label: "BPM支付时间",
      prop: "bpmOrderEndTime",
      width: 180,
      template: (h, props) => {
        return (
          props.row.bpmOrderEndTime &&
          moment(props.row.bpmOrderEndTime).format("YYYY-MM-DD hh:mm:ss")
        );
      }
    },
    {
      label: "填报项目",
      prop: "projectName",
      width: 180
    },
    {
      label: "补贴类型",
      prop: "subsidyTypeName",
      width: 180
    },
    {
      label: "费用类型",
      prop: "costType",
      width: 180,
      template: (h, props) => {
        let peek = costTypeList.find(i => i.key == props.row.costType);
        return h("span", peek && peek.value);
      }
    },
    {
      label: "ASSP审批金额(元)",
      prop: "amountMoney",
      width: 180
    },
    {
      label: "发放比例(%)",
      prop: "placementRatio",
      width: 180
    },
    {
      label: "补贴项目",
      prop: "subsidyProject",
      width: 180,
      template: (h, props) => {
        let peek = dictData["ROOT_ASSP_common_subsidy_project"].value.find(
          i => i.value == props.row.subsidyProject
        );
        return h("span", peek && peek.label);
      }
    },
    {
      label: "费用物料名称",
      prop: "materielName",
      width: 180
    },
    {
      label: "费用物料编码",
      prop: "materielCode",
      width: 180
    },
    {
      label: "事业部",
      prop: "belongClassifyTypeName",
      width: 180
    },
    {
      label: "客户所属营销线",
      prop: "kehuBelongClassifyTypeName",
      width: 180
    },
    {
      label: "收益承担部门",
      prop: "profitDepartName",
      width: 180
    },
    {
      label: "承担部门组织",
      prop: "profitDepartName",
      width: 180
    },
    {
      label: "是否当年承担",
      prop: "specialBear",
      width: 180,
      template: (h, props) => {
        let peek = specialBearList.find(i => i.key == props.row.specialBear);
        return h("span", peek && peek.value);
      }
    },
    {
      label: "K3客户编码",
      prop: "k3Code",
      width: 180
    },
    {
      label: "K3客户名称",
      prop: "k3Name",
      width: 180
    },
    {
      label: "商场组织编码",
      prop: "orgCode",
      width: 180
    },
    {
      label: "商场名称",
      prop: "orgName",
      width: 180
    },
    {
      label: "法人",
      prop: "legalPerson",
      width: 180
    },
    {
      label: "门店编码",
      prop: "shopCode",
      width: 180
    },
    {
      label: "门店名称",
      prop: "shopName",
      width: 180
    },
    {
      label: "所属线别",
      prop: "belongClassify",
      width: 180
    },
    {
      label: "所属经销部",
      prop: "belongDepartment",
      width: 180
    },
    {
      label: "所属版本号",
      prop: "projectVersion",
      width: 180
    }
  ]);
  const sampleTableHeader = ref([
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
      label: "ASSP流程编号",
      prop: "instId",
      width: 180
    },
    {
      label: "BPM费用补贴单号",
      prop: "bpmOrderNo",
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
                viewBpmBill(props.row);
              }
            }
          },
          props.row.bpmOrderNo
        );
      }
    },
    {
      label: "BPM结算金额",
      prop: "bpmSettlementAmount",
      width: 180
    },
    {
      label: "BPM是否支付完成",
      prop: "bpmOrderStatus",
      width: 180,
      template: (h, props) => {
        let peek = BPM_ORDER_STATUS.find(
          i => i.key == props.row.bpmOrderStatus
        );
        return h("span", peek && peek.value);
      }
    },
    {
      label: "BPM支付时间",
      prop: "bpmOrderEndTime",
      width: 180,
      template: (h, props) => {
        return (
          props.row.bpmOrderEndTime &&
          moment(props.row.bpmOrderEndTime).format("YYYY-MM-DD hh:mm:ss")
        );
      }
    },
    {
      label: "填报项目",
      prop: "projectName",
      width: 180
    },
    {
      label: "补贴类型",
      prop: "subsidyTypeName",
      width: 180
    },
    {
      label: "费用类型",
      prop: "costType",
      width: 180,
      template: (h, props) => {
        let peek = costTypeList.find(i => i.key == props.row.costType);
        return h("span", peek && peek.value);
      }
    },
    {
      label: "合同自编号",
      prop: "contractNo",
      width: 180
    },
    {
      label: "ASSP审批金额(元)",
      prop: "amountMoney",
      width: 180
    },
    {
      label: "发放比例(%)",
      prop: "placementRatio",
      width: 180
    },
    {
      label: "申请金额(元)",
      prop: "subsidyAmount",
      width: 180
    },
    {
      label: "调整金额分摊(元)",
      prop: "adjustAmount",
      width: 180
    },
    {
      label: "费用物料名称",
      prop: "materielName",
      width: 180
    },
    {
      label: "费用物料编码",
      prop: "materielCode",
      width: 180
    },
    {
      label: "事业部",
      prop: "belongClassifyTypeName",
      width: 180
    },
    {
      label: "客户所属营销线",
      prop: "kehuBelongClassifyTypeName",
      width: 180
    },
    {
      label: "收益承担部门",
      prop: "profitDepartName",
      width: 180
    },
    {
      label: "承担部门组织",
      prop: "profitDepartName",
      width: 180
    },
    {
      label: "是否当年承担",
      prop: "specialBear",
      width: 180,
      template: (h, props) => {
        let peek = specialBearList.find(i => i.key == props.row.specialBear);
        return h("span", peek && peek.value);
      }
    },
    {
      label: "K3客户编码",
      prop: "k3Code",
      width: 180
    },
    {
      label: "K3客户名称",
      prop: "k3Name",
      width: 180
    },
    {
      label: "商场组织编码",
      prop: "orgCode",
      width: 180
    },
    {
      label: "商场名称",
      prop: "orgName",
      width: 180
    },
    {
      label: "法人",
      prop: "legalPerson",
      width: 180
    },
    {
      label: "门店编码",
      prop: "shopCode",
      width: 180
    },
    {
      label: "门店名称",
      prop: "shopName",
      width: 180
    },
    {
      label: "所属线别",
      prop: "belongClassify",
      width: 180
    },
    {
      label: "所属经销部",
      prop: "belongDepartment",
      width: 180
    },
    {
      label: "所属版本号",
      prop: "projectVersion",
      width: 180
    }
  ]);

  function viewInfo(row) {
    router.push({
      name: "applyDetail",
      query: {
        instId: row.instId
      },
      params: {
        category: FLOW_CATEGORY && FLOW_CATEGORY.YZTBXM
      }
    });
  }

  function viewBpmBill(row) {
    if (!row.processId) {
      Message.error("缺少ProcessId");
      return;
    }
    window.open(
      `${process.env.VUE_APP_VFDP}?processId=${row.processId}`,
      "_blank"
    );
  }
  const headers = ref([
    {
      headerName: "标题",
      field: "name"
    },
    {
      headerName: "ASSP流程编号",
      field: "instId"
    },
    {
      headerName: "BPM费用补贴单号",
      field: "bpmOrderNo"
    },
    {
      headerName: "BPM结算金额",
      field: "bpmSettlementAmount"
    },
    {
      headerName: "BPM是否支付完成",
      field: "bpmOrderStatus",
      format: {
        type: "DICT",
        enumFormat: BPM_ORDER_STATUS
      }
    },
    {
      headerName: "BPM支付时间",
      field: "bpmOrderEndTime",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "填报项目",
      field: "projectName"
    },
    {
      headerName: "补贴类型",
      field: "subsidyTypeName"
    },
    {
      headerName: "费用类型",
      field: "costType",
      format: {
        type: "DICT",
        enumFormat: costTypeList
      }
    },
    {
      headerName: "ASSP审批金额(元)",
      field: "amountMoney"
    },
    {
      headerName: "申请金额(元)",
      field: "subsidyAmount"
    },
    {
      headerName: "发放比例(%)",
      field: "placementRatio"
    },
    {
      headerName: "补贴项目",
      field: "subsidyProject",
      format: {
        type: "DICT",
        enumFormat: dictData["ROOT_ASSP_common_subsidy_project"].value.map(
          item => {
            return {
              key: item.value,
              value: item.label
            };
          }
        )
      }
    },
    {
      headerName: "调整金额分摊(元)",
      field: "adjustAmount"
    },
    {
      headerName: "费用物料名称",
      field: "materielName"
    },
    {
      headerName: "费用物料编码",
      field: "materielCode"
    },
    {
      headerName: "事业部",
      field: "belongClassifyTypeName"
    },
    {
      headerName: "客户所属营销线",
      field: "kehuBelongClassifyTypeName"
    },
    {
      headerName: "收益承担部门",
      field: "profitDepartName"
    },
    {
      headerName: "承担部门组织",
      field: "profitDepartName"
    },
    {
      headerName: "是否当年承担",
      field: "specialBear",
      format: {
        type: "DICT",
        enumFormat: specialBearList
      }
    },
    {
      headerName: "K3客户编码",
      field: "k3Code"
    },
    {
      headerName: "K3客户名称",
      field: "k3Name"
    },
    {
      headerName: "商场组织编码",
      field: "orgCode"
    },
    {
      headerName: "商场名称",
      field: "orgName"
    },
    {
      headerName: "法人",
      field: "legalPerson"
    },
    {
      headerName: "门店编码",
      field: "shopCode"
    },
    {
      headerName: "门店名称",
      field: "shopName"
    },
    {
      headerName: "所属线别",
      field: "belongClassify"
    },
    {
      headerName: "所属经销部",
      field: "belongDepartment"
    },
    {
      headerName: "所属版本号",
      field: "projectVersion"
    }
  ]);
  function getColumns(tableId) {
    let displayTable = [...headers.value];
    if (localStorage.getItem("OP_TABLE_STORE")) {
      // displayColumnStore有tableId的值
      const OP_TABLE_STORE = JSON.parse(localStorage.getItem("OP_TABLE_STORE"));
      const displayColumnStore = OP_TABLE_STORE.displayColumnStore[tableId];
      if (displayColumnStore) {
        displayTable = headers.value.filter(item => {
          return displayColumnStore.includes(item.field);
        });
      }
      return displayTable;
    }
  }
  function setDefaultColumns(tableId) {
    const tableStore = JSON.parse(localStorage.getItem("OP_TABLE_STORE"));
    if (!tableStore.displayColumnStore[tableId]) {
      tableStore.displayColumnStore[tableId] = headers.value.map(i => i.field);
      localStorage.setItem("OP_TABLE_STORE", JSON.stringify(tableStore));
    }
  }
  return {
    shopTableHeader,
    sampleTableHeader,
    getColumns,
    setDefaultColumns
  };
}
