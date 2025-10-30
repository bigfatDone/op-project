import { ref, computed } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
export function useApplyTable() {
  const router = useRouter();
  function viewInfo(row) {
    router.push({
      name: "applyDetail",
      query: {
        instId: row.id
      },
      params: {
        category: "ZSLC"
      }
    });
  }
  const tableHeader = ref([
    {
      label: "序号",
      type: "index",
      width: 60,
      fixed: "left"
    },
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
      width: 150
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
      prop: "dyfo_survey_stat_apply.mall_organization_code",
      width: 150
    },
    {
      label: "商场名称",
      prop: "dyfo_survey_stat_apply.mall_name",
      width: 180
    },
    {
      label: "所属营销线",
      prop: "dyfo_survey_stat_apply.belong_market_classify_name",
      width: 150
    },
    {
      label: "法人姓名",
      prop: "dyfo_survey_stat_apply.legal_person",
      width: 140
    },
    {
      label: "法人电话",
      prop: "dyfo_survey_stat_apply.legal_person_phone",
      width: 140
    },
    {
      label: "申请原因",
      prop: "dyfo_survey_stat_apply.reason",
      width: 140
    },
    {
      label: "当前节点",
      prop: "groupTaskAliasName",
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
      label: "申请时间",
      prop: "startTime",
      width: 140,
      type: "date"
    }
  ]);

  const exportTableHeader = computed(() => {
    const exportHeader = [];
    tableHeader.value.forEach(item => {
      if (item.type === "index") {
        return;
      }
      let newItem = {
        headerName: item.label,
        field: item.prop
      };
      if (item.type === "date") {
        newItem.format = {
          type: "TIME",
          timeFormat: "yyyy-MM-dd HH:mm:ss"
        };
      }
      exportHeader.push(newItem);
    });
    return exportHeader;
  });

  return {
    tableHeader,
    exportTableHeader
  };
}
