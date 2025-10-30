import { defineComponent, ref, computed, watch, h } from "vue-demi";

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
export function useApplyExport() {
  const exportAttachmentColumns = Array.from({ length: 10 }, (v, i) => {
    return {
      headerName: `附件${i + 1}`,
      field: `promo_materials_fill_ba.fill_attachment${i + 1}`,
      format: {
        type: "ATTA"
      }
    };
  });
  const exportFiledsColumns = Array.from({ length: 20 }, (v, i) => {
    return {
      headerName: `字段${i + 1}`,
      field: `promo_materials_fill_ba.fill_string${i + 1}`
    };
  });

  const promoExportHeaders = ref([
    { headerName: "标题", field: "name" },
    { headerName: "申请商场", field: "promo_materials_fill_ba.org_name" },
    {
      headerName: "商场组织编码",
      field: "promo_materials_fill_ba.org_no"
    },
    {
      headerName: "店面名称",
      field: "promo_materials_fill_ba.shop_name"
    },
    {
      headerName: "店面编码",
      field: "promo_materials_fill_ba.shop_code"
    },
    {
      headerName: "所属经销部",
      field: "promo_materials_fill_ba.belong_department"
    },
    {
      headerName: "所属线别",
      field: "promo_materials_fill_ba.belong_classify"
    },
    {
      headerName: "市场级别",
      field: "promo_materials_fill_ba.market_level"
    },
    {
      headerName: "招商渠道",
      field: "promo_materials_fill_ba.Investment_channel_name"
    },
    {
      headerName: "门店地址",
      field: "promo_materials_fill_ba.shop_address"
    },
    {
      headerName: "填报类型",
      field: "promo_materials_fill_ba.fill_type"
    },
    {
      headerName: "特殊情况填报原因",
      field: "promo_materials_fill_ba.special_fill_reason",
      format: {
        type: "DICT",
        enumFormat: REASON.map(item => {
          return {
            value: item.label,
            key: item.value
          };
        })
      }
    },
    {
      headerName: "特殊填报附件",
      field: "promo_materials_fill_ba.special_fill_attachment",
      format: {
        type: "ATTA"
      }
    },
    {
      headerName: "驳回补交图片",
      field: "promo_materials_fill_ba.rejected_picture",
      format: {
        type: "ATTA"
      }
    },
    { headerName: "当前节点", field: "groupTaskAliasName" },
    {
      headerName: "关联活动",
      field: "promo_materials_fill_ba.activity_name"
    },
    { headerName: "当前处理人", field: "groupUserName" },
    ...exportAttachmentColumns,
    { headerName: "备注", field: "promo_materials_fill_ba.remarks" },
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

    { headerName: "流程编号", field: "id" },
    { headerName: "审核状态", field: "status" }
  ]);
  const cdExportHeaders = ref([
    { headerName: "标题", field: "name" },
    { headerName: "流程编号", field: "id" },
    {
      headerName: "审核状态",
      field: "status"
    },
    {
      headerName: "商场名称",
      field: "promo_materials_fill_ba.org_name"
    },
    {
      headerName: "组织编码",
      field: "promo_materials_fill_ba.org_no"
    },
    {
      headerName: "代理商类型",
      field: "promo_materials_fill_ba.org_type"
    },
    {
      headerName: "法人",
      field: "promo_materials_fill_ba.legal_person"
    },
    {
      headerName: "法人电话",
      field: "promo_materials_fill_ba.legal_person_phone"
    },
    {
      headerName: "市场级别",
      field: "promo_materials_fill_ba.market_level"
    },
    {
      headerName: "所属线别",
      field: "promo_materials_fill_ba.belong_classify"
    },
    {
      headerName: "所属营销中心",
      field: "promo_materials_fill_ba.belong_market_center"
    },
    {
      headerName: "省份",
      field: "promo_materials_fill_ba.provinces"
    },
    {
      headerName: "所属经销部",
      field: "promo_materials_fill_ba.belong_department"
    },
    {
      headerName: "申请时间",
      field: "promo_materials_fill_ba.applicant_time",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "附件",
      field: "promo_materials_fill_ba.special_fill_attachment",
      format: {
        type: "ATTA"
      }
    },
    ...exportFiledsColumns,
    { headerName: "当前节点", field: "groupTaskAliasName" },
    { headerName: "当前处理人", field: "groupUserName" },
    {
      headerName: "填报提交时间",
      field: "startTime",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    }
  ]);
  function getPromoExportHeaders(modelKey) {
    return getColumns(
      promoExportHeaders.value,
      "promotionalMaterial_" + modelKey
    );
  }
  function getCdExportHeaders(modelKey) {
    return getColumns(cdExportHeaders.value, "promotionalMaterial_" + modelKey);
  }
  function getColumns(headers, tableId) {
    let displayTable = [...headers];
    if (localStorage.getItem("OP_TABLE_STORE")) {
      // displayColumnStore有tableId的值
      const OP_TABLE_STORE = JSON.parse(localStorage.getItem("OP_TABLE_STORE"));
      const displayColumnStore = OP_TABLE_STORE.displayColumnStore[tableId];
      if (displayColumnStore) {
        displayTable = headers.filter(item => {
          return displayColumnStore.includes(item.field);
        });
      }
      return displayTable;
    }
  }
  function getCommonExportHeaders(modelKey, tabHeader) {
    let copyTabHeader = JSON.parse(JSON.stringify(tabHeader));
    copyTabHeader = copyTabHeader.map(item => {
      let formatObj = null;
      if (item.type === "atta") {
        formatObj = {
          type: "ATTA"
        }
      } else if (item.type === "date") {
        formatObj = {
          type: "TIME",
          timeFormat: "yyyy-MM-dd HH:mm:ss"
        }
      }
      return {
        headerName: item.label,
        field: item.prop,
        format: formatObj
      }
    })
    return getColumns(copyTabHeader, "promotionalMaterial_" + modelKey);
  }
  return {
    getPromoExportHeaders,
    getCdExportHeaders,
    getCommonExportHeaders
  };
}
