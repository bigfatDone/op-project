import { ref, computed } from "vue-demi";
export function rightsManageTable() {
  const statusOptions = [
    {
      label: "已开通",
      value: "OPEN"
    },
    {
      label: "待签署",
      value: "PENDING_SIGN"
    },
    {
      label: "已关闭",
      value: "CLOSE"
    }
  ];
  const statusKey = {};
  statusOptions.forEach(item => {
    statusKey[item.value] = item.label;
  });
  const statusColor = {
    OPEN: "#67C23A",
    CLOSE: "#F56C6C",
    PENDING_SIGN: "#E6A23C"
  };
  const tableHeader = ref([
    {
      label: "序号",
      type: "index",
      width: 60,
      fixed: "left"
    },
    {
      label: "组织编码",
      prop: "orgNo"
    },
    {
      label: "组织名称",
      prop: "orgName"
    },
    {
      label: "账号",
      prop: "account"
    },
    {
      label: "用户名",
      prop: "userName"
    },
    {
      label: "所属事业线",
      prop: "belongMarketClassifyName",
      width: 180
    },
    {
      label: "状态",
      prop: "rightsStatus",
      width: 100,
      template: (h, props) => {
        return h(
          "span",
          {
            style: {
              color: statusColor[props.row.rightsStatus]
            }
          },
          statusKey[props.row.rightsStatus] || "-"
        );
      }
    },
    {
      label: "备注",
      prop: "remark",
      width: 180
    },
    {
      label: "创建人",
      prop: "creator"
    },
    {
      label: "创建时间",
      prop: "createDt",
      width: 160,
      type: "date"
    },
    {
      label: "修改人",
      prop: "lastUpdator"
    },
    {
      label: "修改时间",
      prop: "lastUpdateDt",
      width: 160,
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
      if (item.prop === "rightsStatus") {
        newItem.format = {
          type: "DICT",
          timeFormat: statusOptions.map(item => {
            return {
              value: item.label,
              key: item.value
            };
          })
        };
      }
      exportHeader.push(newItem);
    });
    return exportHeader;
  });

  return {
    statusOptions,
    tableHeader,
    exportTableHeader
  };
}
