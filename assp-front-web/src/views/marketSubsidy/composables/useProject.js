import subsidyMarketing from "@/api/subsidyMarketing.js";
import useUserInfo from "@/hooks/useUserInfo";
import { computed, onMounted, ref } from "vue-demi";
import groupBy from "lodash/groupBy";
import { useStore } from "@/hooks/useVueApi";
import { handleProjectType } from "./decoration_sample.js";

// 缓存营销补贴关系数据
let relationList = [];
// 缓存事业线列表
let cacheLineList = [];

/**
 * 制度和流程选择逻辑，包括制度选择、年份选择、项目类型选择、流程选择
 * @returns
 */
export function useSystemSelect() {
  const { allBelongClassify, hasAuthority } = useUserInfo();
  const subsidyFlowRelation = ref([]);
  const classifyLineList = ref([]);
  // TODO: 这里少了一个业务逻辑，就是如果选择补贴类型，要先去找关系维护是否已经配置了对应的年份，如果有就按照关系维护的年份过滤，没有就返回所有年份
  // 不然到了2024年，就没有了2022年这个选项了
  const yeasList = [
    {
      year: new Date().getFullYear() - 3 + ""
    },
    {
      year: new Date().getFullYear() - 2 + ""
    },
    {
      year: new Date().getFullYear() - 1 + ""
    },
    {
      year: new Date().getFullYear() + ""
    }
  ];
  const selection = ref({
    businessOnlineId: "",
    businessType: "",
    year: "",
    projectType: [],
    bpmConfId: ""
  });

  // 聚合营销补贴关系数据
  const flowListByBusinessId = computed(() => {
    const _list = groupBy(subsidyFlowRelation.value, "businessOnlineId");
    return _list[selection.value.businessOnlineId] || [];
  });

  // 根据关系维护和跟人所属事业线过滤可以选择的事业线
  const classifyList = computed(() => {
    const _list = classifyLineList.value.reduce((prev, next) => {
      // next.belongMarketClassify 的值在subsidyFlowRelation中有对应的businessOnlineId
      if (
        subsidyFlowRelation.value.find(
          x => x.businessOnlineId == next.belongMarketClassify
        )
      ) {
        prev.push({
          value: next.belongMarketClassify,
          label: next.belongDepartmentName || next.name
        });
      }
      return prev;
    }, []);
    // 营销职能部门所有事业线和特定角色都能选择
    if (
      allBelongClassify.value.length > 0 &&
      !(
        allBelongClassify.value.includes("OP-YXZNBM") ||
        hasAuthority("shareSubsid") ||
        hasAuthority("asspAdmin") ||
        hasAuthority("asspGroupAdmin") ||
        hasAuthority("asspSupervise") ||
        hasAuthority("asspSubsidyGPAdmin") ||
        hasAuthority("asspSysAdmin") ||
        hasAuthority("shareSubsid")
      )
    ) {
      return _list.filter(item => allBelongClassify.value.includes(item.value));
    } else {
      return _list;
    }
  });

  /**
   * 可选补贴类型
   */
  const subsidyTypes = computed(() => {
    const _list = flowListByBusinessId.value.reduce((prev, next) => {
      if (prev.every(x => x.value !== next.businessType)) {
        prev.push({
          label:
            next.businessType == 11 ? "通用补贴(集团)" : next.businessTypeName,
          value: next.businessType
        });
      }
      return prev;
    }, []);
    return _list;
  });

  /**
   * 全部补贴类型
   */
  const allSubsidyTypes = computed(() => {
    const _list = subsidyFlowRelation.value.reduce((prev, next) => {
      if (prev.every(x => x.value !== next.businessType)) {
        prev.push({
          label:
            next.businessType == 11 ? "通用补贴(集团)" : next.businessTypeName,
          value: next.businessType
        });
      }
      return prev;
    }, []);
    return _list;
  });

  /**
   * 根据所属事业线、补贴类型和年份确定唯一的流程
   */
  const selectedFlow = computed(() => {
    const item = subsidyFlowRelation.value.find(
      item =>
        item.year === selection.value.year &&
        item.businessOnlineId === selection.value.businessOnlineId &&
        item.businessType === selection.value.businessType
    );
    return item || null;
  });

  const canCreateActive = computed(() => {
    return classifyList.value.length > 0;
  });

  onMounted(async () => {
    // 获取营销补贴关系数据
    if (relationList.length === 0) {
      const params = {
        groupRelation: "AND",
        params: {},
        querys: [
          {
            property: "TYPE",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ],
        sorter: [
          {
            direction: "ASC",
            property: "id"
          }
        ]
      };
      const res = await subsidyMarketing.shopFlowSelectList(params);
      if (res.status === 200) {
        subsidyFlowRelation.value = relationList = res.data.rows;
      }
    } else {
      subsidyFlowRelation.value = relationList;
    }

    // 获取事业线列表
    if (cacheLineList.length === 0) {
      const res = await subsidyMarketing.getPermissionLineCo();
      if (res.status) {
        if (hasAuthority("asspAdmin") || hasAuthority("shareSubsid")) {
          res.data.push({
            belongMarketClassify: "OP-JTGG",
            name: "集团公共事业部"
          });
        }
        classifyLineList.value = cacheLineList = res.data;
      }
    } else {
      classifyLineList.value = cacheLineList;
    }
  });

  return {
    selection,
    selectedFlow,
    canCreateActive,
    subsidyFlowRelation,
    classifyLineList,

    subsidyTypes,
    allSubsidyTypes,
    classifyList,
    yeasList
  };
}

/**
 * 获取制度数据和补贴项目数据
 * @param {*} flowSelection 流程关系选择数据
 * @returns
 */
export function useProjectSelect(flowSelection) {
  const $store = useStore();
  const projectData = ref();
  const getSubsidiesProjectData = async () => {
    const params = {
      groupRelation: "AND",
      querys: [
        {
          property: "classify_code",
          value: flowSelection.value.businessOnlineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        },
        {
          property: "type",
          value: flowSelection.value.businessType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        },
        {
          property: "year",
          value: flowSelection.value.year,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        },
        {
          property: "is_main",
          value: "Y",
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        }
      ],
      sorter: [
        {
          direction: "ASC",
          property: "id"
        }
      ]
    };
    const res = await subsidyMarketing.subsidiesProject(params);
    if (res.data.status && res.data.data.rows && res.data.data.rows.length) {
      projectData.value = res.data.data.rows[0];
    } else {
      projectData.value = null;
    }
    return projectData.value;
  };

  // 2022年广告补贴、装修样品补贴、卖场补贴是通过规则获取补贴项目
  const getProjectByRules = async () => {
    const rulesMap = [
      {
        type: "9",
        ruleContentKey: "dyfo_subsidy_apply_info_assp_ba#bu_tie_xiang_mu",
        dicType: "ROOT_ASSP_decoration_sample_subsidy_project"
      },
      {
        type: "4",
        ruleContentKey: "dyfo_ad_subsidy_assp_biz#ad_type",
        dicType: "ROOT_ASSP_ad_subsidy_project"
      },
      {
        type: "10",
        ruleContentKey: "dyfo_subsidy_apply_info_assp_ba#bu_tie_xiang_mu",
        dicType: "ROOT_ASSP_market_subsidy_project"
      }
    ];
    const param = rulesMap.find(
      x => x.type == flowSelection.value.businessType
    );
    let list = [];
    if (param && projectData.value) {
      list = await $store.dispatch("subsidyMarketing/getProjectList", {
        formKey: projectData.value.formKey,
        ruleContentKey: param.ruleContentKey,
        dicType: param.dicType
      });
      // 装修样品补贴要特殊处理
      if (flowSelection.value.businessType == "9") {
        list = handleProjectType(list, projectData.value.defKey);
      }
    }
    return list;
  };

  /**
   * 获取制度配置的bpm财务信息
   * @returns
   */
  const getProjectByBpmConfig = async () => {
    let list = [];
    if (projectData.value) {
      const res = await subsidyMarketing.getBpmConfListByProjectId({
        projectId: projectData.value.id
      });
      if (res.status === 200) {
        list = res.data.data;
      }
    }
    return list;
  };

  return {
    projectData,

    getSubsidiesProjectData,
    getProjectByRules,
    getProjectByBpmConfig
  };
}
