import {
  classifyMap,
  mergeCategoryMap,
  fixedClassify
} from "../constract/newClassifyMap";
import { computed, ref } from "vue-demi";
import { useSystemSelect } from "./useProject";
import useUserInfo from "@/hooks/useUserInfo";
import groupBy from "lodash/groupBy";
/**
 * 处理品类融合相关逻辑
 * @returns
 */
export function useMergeClassify() {
  const { classifyLineList } = useSystemSelect();
  const { hasAuthority, allBelongClassify, isYXZNBM } = useUserInfo();

  const confClassifyList = ref([]);
  const finalFlowDef = ref("");
  const confClassifyCode = computed(() => {
    if (finalFlowDef.value) {
      const _classify = confClassifyList.value.find(
        x => x.flowDefKey === finalFlowDef.value
      );
      if (_classify) {
        return _classify.code;
      } else {
        return "";
      }
    } else {
      return "";
    }
  });

  /**
   * 如果选择了第一第二点事业部其中一个时，那么要同时返回三个事业部选项，提供给活动选择流程所属事业部
   * 此逻辑仅在2023年出现
   * @param {*} flowSelection 事业线 + 补贴类型 + 年份
   * @returns
   */
  const getConfClassify = flowSelection => {
    if (!flowSelection.value) {
      confClassifyList.value = [];
      return;
    }
    const { businessOnlineId, flowDefKey, year } = flowSelection.value;

    if (
      classifyMap.some(item => item.extendCode.includes(businessOnlineId)) &&
      year == 2023
    ) {
      confClassifyList.value = classifyMap.map(item => {
        const _flowDefKey = item.extendCode.includes(businessOnlineId)
          ? flowDefKey
          : flowDefKey + "_" + item.flowAppend;
        return {
          code: item.code,
          name: item.name,
          flowDefKey: _flowDefKey
        };
      });
    } else {
      const classifyObj = classifyLineList.value.find(
        x => x.belongMarketClassify === businessOnlineId
      );
      confClassifyList.value = [
        {
          code: businessOnlineId,
          name: classifyObj
            ? classifyObj.belongDepartmentName || classifyObj.name
            : "",
          flowDefKey: flowDefKey
        }
      ];
    }
    //  如果是asspDepartmentAdmin或者marketClassifyManager,根据当前用户所属事业线过滤成一个
    if (
      !isYXZNBM.value &&
      (hasAuthority("asspDepartmentAdmin") ||
        hasAuthority("marketClassifyManager"))
    ) {
      confClassifyList.value = confClassifyList.value.filter(x => {
        return allBelongClassify.value.includes(x.code);
      });
    }
    finalFlowDef.value = confClassifyList.value[0].flowDefKey;
  };

  /**
   *  如果当前用户的角色拥有 asspMergeClassifyManager，切事业线列表中包含第一/第二/第三事业部，那么就要把第一/第二/第三事业部加入到事业线列表中
   * @param {*} classifyList 原事业线列表
   * @returns
   */
  const getMergeClassify = classifyList => {
    const newClassifyCodes = classifyMap.map(i => i.code);
    const _classifyList = [...(classifyList || [])];

    if (
      _classifyList.some(i => newClassifyCodes.includes(i.value)) &&
      hasAuthority("asspMergeClassifyManager")
    ) {
      // 当前用户拥有第一/第二/第三事业部
      const hasOne = _classifyList.some(i => i.value == classifyMap[0].code);
      const hasTwo = _classifyList.some(i => i.value == classifyMap[1].code);
      const hasTree = _classifyList.some(i => i.value == classifyMap[2].code);
      if (!hasOne) {
        const item = {
          value: classifyMap[0].code,
          label: classifyMap[0].name
        };
        _classifyList.push(item);
      }
      if (!hasTwo) {
        const item = {
          value: classifyMap[1].code,
          label: classifyMap[1].name
        };
        _classifyList.push(item);
      }
      if (!hasTree) {
        const item = {
          value: classifyMap[2].code,
          label: classifyMap[2].name
        };
        _classifyList.push(item);
      }
    }
    return _classifyList;
  };

  /**
   *  如果是OP-CG0，那么就要把OP-WY0加入到事业线列表中
   * @param {*} classifyList 原事业线列表
   * @returns
   */
  const getProjectMergeClassify = classifyList => {
    const _classifys = getMergeClassify(classifyList);
    const hasCG0 = _classifys.some(x => x.value === "OP-CG0");
    const hasWY0 = _classifys.some(x => x.value === "OP-WY0");
    if (hasCG0 && !hasWY0) {
      _classifys.push({
        value: "OP-WY0",
        label: "卫浴及阳台柜制造事业部"
      });
    }
    return _classifys;
  };
  /**
   * 给所属事业线排序
   * @param {*} classifyList 原事业线列表
   * @returns
   */
  const getSortClassify = classifyList => {
    const _classifyList = [...(classifyList || [])];
    const peeks = [];
    fixedClassify.forEach(item =>
      _classifyList.some(i => {
        if (i.value == item) {
          peeks.push(i);
          return true;
        }
        return false;
      })
    );
    const others = _classifyList.filter(
      item => !fixedClassify.some(i => i == item.value)
    );
    //FIXME: 写死集团公共事业部
    const jitaungonggong = {
      value: "OP-JTGG",
      label: "集团公共事业部"
    };
    if (_classifyList.find(i => i.value == "OP-JTGG")) {
      return [...peeks, ...others];
    } else if (
      hasAuthority("shareSubsid") ||
      hasAuthority("asspAdmin") ||
      hasAuthority("asspGroupAdmin") ||
      hasAuthority("asspSupervise") ||
      hasAuthority("asspSubsidyGPAdmin") ||
      hasAuthority("asspSysAdmin")
    ) {
      return [...peeks, ...others, jitaungonggong];
    } else {
      return [...peeks, ...others];
    }
  };
  return {
    confClassifyList,

    confClassifyCode,
    finalFlowDef,
    getConfClassify,
    getMergeClassify,
    getProjectMergeClassify,
    getSortClassify
  };
}

export function useMergeCategory(flowSelection) {
  const { subsidyFlowRelation } = useSystemSelect();
  const mergeCategoryCode = ref("");

  /**
   * 节点明细搜索支持任意条件组合获取关联制度
   */
  function mergeSelectFlows(classifyList = []) {
    let _classifyList = [];
    if (classifyList && classifyList.length) {
      _classifyList = classifyList;
    } else {
      _classifyList = mergeCategoryCode.value
        ? [mergeCategoryCode.value]
        : [flowSelection.value.businessOnlineId];
    }
    _classifyList = _classifyList.filter(x => x);
    // 过滤出year、businessOnlineId、businessType任意组合的流程
    let _list = [];

    // 1、先过滤事业线，如果选择了事业线，就按照事业线过滤，如果没有选择事业线，直接返回全部
    if (_classifyList.length) {
      _list = subsidyFlowRelation.value.filter(item =>
        _classifyList.includes(item.businessOnlineId)
      );
    } else {
      _list = subsidyFlowRelation.value;
    }

    // 2、判断补贴类型，选择了补贴类型，则再次过滤补贴类型，如果没有选择补贴类型，直接返回全部
    if (flowSelection.value.businessType) {
      _list = _list.filter(
        item => item.businessType == flowSelection.value.businessType
      );
    }

    // 3、如果选择了年份，则再次过滤年份，如果没有选择年份，直接返回全部
    if (flowSelection.value.year) {
      _list = _list.filter(item => item.year == flowSelection.value.year);
    }

    return _list;
  }

  /**
   * 根据当前选中的事业线，处理品类融合相关的制度事业线获取逻辑
   *
   * 1、如果selection选择的事业线是第一第二第三事业部，则先用selection选择的事业线code映射出品类选择，如果不是，selection选择的事业线就是制度所属事业线
   *
   * 2、品类选择完后才是真正选择的制度所属事业线，原selection选择的事业线含义将变成填报事业线
   *
   * 3、拿到制度所属事业线后，过滤出对应的flowDefKey，再根据classifyMap映射出对应的flowAppend的流程前缀，组成对应的流程
   *
   * @returns mergeSelection
   *          mergeSelection.businessOnlineId 选择的事业线
   *          mergeSelection.modelKey 选择的流程
   *          mergeSelection.businessType 选择的补贴类型
   *          mergeSelection.year 所属年份
   *
   */
  const mergeSelection = computed(() => {
    if (
      mergeCategoryList.value.length === 0 ||
      mergeCategoryCode.value === ""
    ) {
      return flowSelection.value;
    } else {
      const selection = { ...flowSelection.value };
      selection.businessOnlineId = mergeCategoryCode.value;
      // 只有选择了品类，才存在要搜索多个modelKey的情况
      // if (mergeCategoryCode.value) {
      selection.modelKey = modelKeyList.value;
      // }
      return selection;
    }
  });

  const modelKeyList = computed(() => {
    // mergeSelectFlow是从关系维护获取的，存在关系维护有，但制度没有配置的情况
    // 这时mergeSelectFlow是空，如果不给一个默认查不出的modelKey，就是按照flowSelection的事业线搜索,这时会拿出全量，与交互冲突
    if (!mergeSelectFlows().length) {
      // 强制给一个不存在的modelKey，这样就不会查出全量
      return ["NO_KEY"];
    }

    // 之类区分出两大类逻辑：第一第二第三事业部的融合逻辑和其他事业线的普通逻辑
    const _item = classifyMap.find(x =>
      x.extendCode.includes(flowSelection.value.businessOnlineId)
    );

    // 找到item说明是第一第二第三事业部
    if (_item) {
      // 1、如果选择了品类，则可以确定唯二modelKey
      if (mergeCategoryCode.value) {
        const originModelKeys = mergeSelectFlows().map(x => x.flowDefKey);
        const withAppendList = originModelKeys.map(
          item => item + "_" + _item.flowAppend
        );
        return [...originModelKeys, ...withAppendList];
      } else {
        // 2、如果没选中品类，则拿出所有品类的modelKey
        const list = classifyMap.reduce((prev, next) => {
          prev = [...prev, ...next.extendCode];
          return prev;
        }, []);
        const originModelKeys = mergeSelectFlows(list).map(x => x.flowDefKey);
        const withAppendList = originModelKeys.map(
          item => item + "_" + _item.flowAppend
        );
        return [...originModelKeys, ...withAppendList];
      }
    } else if (!flowSelection.value.businessOnlineId) {
      // 3、如果没有选择事业线，直接返回空
      return mergeSelectFlows().reduce((prev, next) => {
        prev.push(next.flowDefKey);
        const _item = classifyMap.find(x =>
          x.extendCode.includes(next.businessOnlineId)
        );
        if (_item) {
          if (_item.flowAppend === "ONE") {
            prev.push(next.flowDefKey + "_TWO");
            prev.push(next.flowDefKey + "_THREE");
          } else if (_item.flowAppend === "TWO") {
            prev.push(next.flowDefKey + "_ONE");
            prev.push(next.flowDefKey + "_THREE");
          } else if (_item.flowAppend === "THREE") {
            prev.push(next.flowDefKey + "_ONE");
            prev.push(next.flowDefKey + "_TWO");
          }
        }
        return prev;
      }, []);
    } else {
      return mergeSelectFlows().map(x => x.flowDefKey);
    }
  });

  const flowListGroupByBusinessId = computed(() => {
    const _list = groupBy(subsidyFlowRelation.value, "businessOnlineId");
    return _list[mergeSelection.value.businessOnlineId] || [];
  });

  /**
   * 品类选择后的补贴类型列表
   */
  const mergeSubsidyTypes = computed(() => {
    const _list = flowListGroupByBusinessId.value.reduce((prev, next) => {
      if (prev.every(x => x.value !== next.businessType)) {
        // 这里特殊处理了名称，通用补贴更新为通用补贴(集团)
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

  const mergeCategoryList = computed(() => {
    if (!flowSelection.value.businessOnlineId) {
      return [];
    }
    const { businessOnlineId, year } = flowSelection.value;
    // 只有2023年之前的制度，存在品类融合的情况
    if (
      classifyMap.some(item => item.code === businessOnlineId) &&
      Number(year) == 2023
    ) {
      return mergeCategoryMap;
    }
    return [];
  });

  return {
    mergeCategoryCode,
    mergeCategoryList,
    mergeSelection,
    mergeSubsidyTypes,
    modelKeyList
  };
}
