import audit from "@/api/audit";
import { computed, ref } from "vue-demi";
import { signList } from "@/helper/tool";
import moment from "moment";

export async function useRuleHeader(searchParams) {
  let id = "";
  let auditType = "";
  let definition = [];
  let shopScanConfig = [];
  let dictTypeList = [];

  async function getDetail() {
    const res = await audit.getAuditDetail({ ...searchParams });
    id = res.id;
    auditType = res.auditType;
    if (auditType == "coefficient_standard") {
      definition = JSON.parse(res.ruleConfData);
    } else {
      shopScanConfig = JSON.parse(res.shopScanConfig);
    }
    await getDefinition();
  }

  // 获取表头
  const ruleDefinationTable = computed(() => {
    const tableList = definition.map(item => {
      const _header = {};
      _header.name = item.name;
      _header.desc = item.desc;
      _header.config = [
        { name: "序号", key: "ruleNo", fixed: "left" },
        ...(item.def.condition_fields || []).map(item => {
          return {
            ctrlType: item.ctrl_type,
            name: handleName(item),
            key: item.field_name,
            width: 120,
            fixed: "left",
            mutiple: item.mutiple,
            template: handleSelect(item, "condition_fields")
          };
        }),
        ...(item.def.callback_fields || []).map(item => {
          return {
            ctrlType: item.ctrl_type,
            name: handleName(item),
            key: item.field_name,
            mutiple: item.mutiple,
            template: handleSelect(item, "callback_fields")
          };
        }),
        ...(item.def.compare_fields || []).map(item => {
          return {
            ctrlType: item.ctrl_type,
            name: handleName(item),
            key: item.field_name,
            mutiple: item.mutiple,
            template: handleSelect(item, "compare_fields")
          };
        })
      ];
      return _header;
    });
    return tableList;
  });

  // 处理表头名称
  function handleName(item) {
    return `${item.required ? "*" : ""}${item.field_desc}${
      item.append ? item.append : ""
    }`;
  }

  // 处理下拉框数据显示
  function handleSelect(item, type) {
    let template;
    if (item.ctrl_type === "select") {
      template = (h, props) => {
        const row = props.row[type];
        let originText = row[item.field_name];
        // 判断配置字典
        if (!Array.isArray(originText) && originText) {
          originText = [originText];
        }
        if (item.dict_type && Array.isArray(originText)) {
          let dicText = [];
          dictTypeList.forEach(item => {
            if (originText.some(i => item.value === i)) {
              dicText.push(item.label);
            }
          });
          originText = dicText;
        }
        return h(
          "span",
          {},
          Array.isArray(originText) ? originText.join(",") : originText
        );
      };
    } else if (item.ctrl_type.indexOf("range") !== -1) {
      template = (h, props) => {
        const row = props.row[type];
        if (
          row[item.field_name] &&
          row[item.field_name].val &&
          row[item.field_name].type
        ) {
          const { val, type } = row[item.field_name];
          const _sign = signList.filter(x => x.value === type);
          if (type && type.length > 3) {
            return h(
              "div",
              {
                style: {
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap"
                }
              },
              item.ctrl_type === "range"
                ? `${val[0]}${_sign[0] ? _sign[0].label : ""}${val[1]} `
                : `${moment(val[0]).format("YYYY-MM-DD HH:mm:ss")}${
                    _sign[0] ? _sign[0].label : ""
                  }${moment(val[1]).format("YYYY-MM-DD HH:mm:ss")} `
            );
          } else {
            return h(
              "div",
              {
                style: {
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap"
                }
              },
              `${_sign[0] ? _sign[0].label : ""}${
                item.ctrl_type === "range"
                  ? val[0]
                  : moment(val[0]).format("YYYY-MM-DD HH:mm:ss")
              }`
            );
          }
        } else {
          return "";
        }
      };
    } else {
      template = (h, props) => {
        const row = props.row[type];
        let originText = row[item.field_name];
        return h("span", originText);
      };
    }
    return template;
  }

  // 获取规则定义数据
  async function getDefinition() {
    let dictTypeArr = [];
    for (const rule of definition) {
      // 适配uc字典选项
      for (const index in rule.def) {
        Array.isArray(rule.def[index]) &&
          rule.def[index].forEach(it => {
            if (it.ctrl_type === "select" && it.dict_type) {
              let dic = it.dict_type.split(",");
              dictTypeArr = dictTypeArr.concat(dic);
            }
          });
      }
    }
    await getDicFromUc(dictTypeArr);
  }

  // 获取uc字典数据
  async function getDicFromUc(dictTypeArr) {
    if (dictTypeArr.length === 0) return;
    const res = await audit.getDicfromUc({
      dictTypeList: dictTypeArr
    });
    dictTypeList = Array.isArray(res)
      ? res.map(item => {
          return {
            label: item.label,
            value: item.value,
            code: item.code
          };
        })
      : [];
  }

  await getDetail();
  return {
    definition,
    shopScanConfig,
    id,
    auditType,
    dictTypeList,
    ruleDefinationTable
  };
}
