import { ref, computed } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";
import moment from "moment";
export function useApplyTable() {
  const router = useRouter();
  const { fixedClassify } = useClassify();
  const modelKeyMap = {
    TCLC: 'dyfo_market_rights_base,dyfo_market_info_base',
    YLXDSCSQLC: 'dyfo_market_info_base',
    JXSXSXBGSQLC: 'dyfo_market_info_base'
  };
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
      label: "商场名称",
      prop: "dyfo_market_info_base.mall_name",
      width: 180,
      template: (h, props) => {
        let mallName = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          mallName = props.row[tableKey[0]] && props.row[tableKey[0]].mall_name || props.row[tableKey[1]] && props.row[tableKey[1]].mall_name;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          mallName = props.row.dyfo_market_info_base.mall_name;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          mallName = props.row.dyfo_market_info_base.mall_name;
        }
        return mallName;
      }
    },
    {
      label: "商场组织编码",
      prop: "dyfo_market_info_base.mall_organization_code",
      width: 150,
      template: (h, props) => {
        let mallOrganizationCode = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          mallOrganizationCode = props.row[tableKey[0]] && props.row[tableKey[0]].mall_organization_code || props.row[tableKey[1]] && props.row[tableKey[1]].mall_organization_code;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          mallOrganizationCode = props.row.dyfo_market_info_base.mall_organization_code;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          mallOrganizationCode = props.row.dyfo_market_info_base.mall_organization_code;
        }
        return mallOrganizationCode;
      }
    },
    {
      label: "法人姓名",
      prop: "dyfo_market_info_base.legal_person",
      width: 140,
      template: (h, props) => {
        let legalPerson = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          legalPerson = props.row[tableKey[0]] && props.row[tableKey[0]].legal_person || props.row[tableKey[1]] && props.row[tableKey[1]].legal_person;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          legalPerson = props.row.dyfo_market_info_base.legal_person;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          legalPerson = props.row.dyfo_market_info_base.legal_person;
        }
        return legalPerson;
      }
    },
    {
      label: "所属营销线",
      prop: "dyfo_market_info_base.belong_market_classify_name",
      width: 150,
      template: (h, props) => {
        let belongMarketClassifyName = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          belongMarketClassifyName = props.row[tableKey[0]] && props.row[tableKey[0]].belong_market_classify_name || props.row[tableKey[1]] && props.row[tableKey[1]].belong_market_classify_name;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          belongMarketClassifyName = props.row.dyfo_market_info_base.belong_market_classify_name;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          belongMarketClassifyName = props.row.dyfo_market_info_base.belong_market_classify_name;
        }
        return belongMarketClassifyName;
      }
    },
    {
      label: "申请类型",
      prop: "modelKey",
      width: 150,
      template: (h, props) => {
        let modelKey = '';
        if (props.row.modelKey.includes('TCLC')) {
          modelKey = '经销商退出申请';
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          modelKey = '遗留下单申请';
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          modelKey = '经销商信息变更申请';
        }
        return modelKey;
      }
    },
    {
      label: "状态",
      prop: "status",
      width: 100,
      template: (h, props) => {
        return FLOW_CENTER_STATUS[props.row.status] || "-";
      }
    },
    {
      label: "经营品牌品类",
      prop: "dyfo_market_info_base.brand_category",
      width: 150,
      template: (h, props) => {
        let brandCategory = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          brandCategory = props.row[tableKey[0]] && props.row[tableKey[0]].brand_category || props.row[tableKey[1]] && props.row[tableKey[1]].brand_category;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          brandCategory = props.row.dyfo_market_info_base.brand_category;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          brandCategory = props.row.dyfo_market_info_base.brand_category;
        }
        return brandCategory;
      }
    },
    {
      label: "招商渠道",
      prop: "dyfo_market_info_base.investment_channel",
      width: 100,
      template: (h, props) => {
        let investmentChannel = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          investmentChannel = props.row[tableKey[0]] && props.row[tableKey[0]].investment_channel || props.row[tableKey[1]] && props.row[tableKey[1]].investment_channel;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          investmentChannel = props.row.dyfo_market_info_base.investment_channel;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          investmentChannel = props.row.dyfo_market_info_base.investment_channel;
        }
        return investmentChannel;
      }
    },
    {
      label: "区域名称",
      prop: "dyfo_market_info_base.region_name",
      width: 100,
      template: (h, props) => {
        let regionName = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          regionName = props.row[tableKey[0]] && props.row[tableKey[0]].region_name || props.row[tableKey[1]] && props.row[tableKey[1]].region_name;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          regionName = props.row.dyfo_market_info_base.region_name;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          regionName = props.row.dyfo_market_info_base.region_name;
        }
        return regionName;
      }
    },
    {
      label: "所属经销部",
      prop: "dyfo_market_info_base.belong_department",
      width: 160,
      template: (h, props) => {
        let belongDepartment = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          belongDepartment = props.row[tableKey[0]] && props.row[tableKey[0]].belong_department || props.row[tableKey[1]] && props.row[tableKey[1]].belong_department;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          belongDepartment = props.row.dyfo_market_info_base.belong_department;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          belongDepartment = props.row.dyfo_market_info_base.belong_department;
        }
        return belongDepartment;
      }
    },
    {
      label: "所属线别",
      prop: "dyfo_market_info_base.belong_line",
      width: 200,
      template: (h, props) => {
        let belongLine = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          belongLine = props.row[tableKey[0]] && props.row[tableKey[0]].belong_line || props.row[tableKey[1]] && props.row[tableKey[1]].belong_line;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          belongLine = props.row.dyfo_market_info_base.belong_line;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          belongLine = props.row.dyfo_market_info_base.belong_line;
        }
        return belongLine;
      }
    },
    {
      label: "市场级别",
      prop: "dyfo_market_info_base.market_level",
      width: 100,
      template: (h, props) => {
        let marketLevel = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          marketLevel = props.row[tableKey[0]] && props.row[tableKey[0]].market_level || props.row[tableKey[1]] && props.row[tableKey[1]].market_level;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          marketLevel = props.row.dyfo_market_info_base.market_level;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          marketLevel = props.row.dyfo_market_info_base.market_level;
        }
        return marketLevel;
      }
    },
    {
      label: "经营权编码",
      prop: "dyfo_market_info_base.rights_code",
      width: 120,
      template: (h, props) => {
        let rightsCode = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          rightsCode = props.row[tableKey[0]] && props.row[tableKey[0]].rights_code || props.row[tableKey[1]] && props.row[tableKey[1]].rights_code;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          rightsCode = props.row.dyfo_market_info_base.rights_code;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          rightsCode = props.row.dyfo_market_info_base.rights_code;
        }
        return rightsCode;
      }
    },
    {
      label: "加盟时间",
      prop: "dyfo_market_info_base.join_time",
      width: 140,
      type: "date",
      template: (h, props) => {
        let joinTime = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          joinTime = props.row[tableKey[0]] && props.row[tableKey[0]].join_time || props.row[tableKey[1]] && props.row[tableKey[1]].join_time;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          joinTime = props.row.dyfo_market_info_base.join_time;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          joinTime = props.row.dyfo_market_info_base.join_time;
        }
        return joinTime ? moment(joinTime).format("YYYY-MM-DD HH:mm:ss") : "";
      }
    },
    {
      label: "商场管理员",
      prop: "dyfo_market_info_base.mall_admin",
      width: 100,
      template: (h, props) => {
        let mallAdmin = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          mallAdmin = props.row[tableKey[0]] && props.row[tableKey[0]].mall_admin || props.row[tableKey[1]] && props.row[tableKey[1]].mall_admin;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          mallAdmin = props.row.dyfo_market_info_base.mall_admin;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          mallAdmin = props.row.dyfo_market_info_base.mall_admin;
        }
        return mallAdmin;
      }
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
      label: "申请人",
      prop: "starterUserName",
      width: 140
    },
    {
      label: "申请人账号",
      prop: "dyfo_market_info_base.creator_no",
      width: 140,
      template: (h, props) => {
        let creatorNo = '';
        if (props.row.modelKey.includes('TCLC')) {
          let tableKey = modelKeyMap.TCLC.split(',');
          creatorNo = props.row[tableKey[0]] && props.row[tableKey[0]].creator_no || props.row[tableKey[1]] && props.row[tableKey[1]].creator_no;
        } else if (props.row.modelKey.includes('YLXDSCSQLC')) {
          creatorNo = props.row.dyfo_market_info_base.creator_no;
        } else if (props.row.modelKey.includes('JXSXSXBGSQLC')) {
          creatorNo = props.row.dyfo_market_info_base.creator_no;
        }
        return creatorNo;
      }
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
    let enumFormat = [
      {
        key: "YLXDSCSQLC",
        value: "遗留下单申请"
      },
      {
        key: "JXSXSXBGSQLC_JT",
        value: "经销商信息变更申请"
      },
      {
        key: "JXSXSXBGSQLC_SC",
        value: "经销商信息变更申请"
      }
    ]
    fixedClassify.value.forEach(item => {
      enumFormat.push({
        key: `${item.replace(/-/g,"_")}_TCLC_JT`,
        value: "经销商退出申请"
      });
      enumFormat.push({
        key: `${item.replace(/-/g,"_")}_TCLC_SC`,
        value: "经销商退出申请"
      });
    });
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
      if (item.prop == "modelKey") {
        newItem.format = {
          type: "DICT",
          enumFormat: enumFormat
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
