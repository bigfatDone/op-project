import { ref } from "vue-demi";
import miopFlowCenter from "@/api/flowCenter";
import subsidyMarketing from "@/api/subsidyMarketing";
import { getFlowCenterParams } from "@/helper";
import useUserInfo from "@/hooks/useUserInfo";

const cacheAmount = new Map();
const cacheAdjustAmount = new Map();
const cacheBudgetAmount = new Map();
const budgetAmount = ref([]);

// 将金额转换成万元，并保留两位小数
export function amountToWan(amount) {
  // 如果没有值，返回"-"
  if (!amount || isNaN(amount)) {
    return "-";
  }
  return (amount / 10000).toFixed(2);
}

/**
 * 金额统计相关逻辑
 * @returns
 */
export function useAmount() {
  const { allBelongClassify } = useUserInfo();

  // 获取补贴发放金额
  async function getSubsidyTypeAmount(
    subsidyType,
    year,
    classifyCode,
    applyStartDt,
    applyEndDt
  ) {
    let mainKey = {
      business_type_code: subsidyType,
      business_year: year,
      belong_classify_type: classifyCode,
      apply_start_dt: applyStartDt,
      apply_end_dt: applyEndDt
    };
    // 通用补贴（集团）不使用申请单的所属营销线过滤

    let baseParams = {};
    if (subsidyType == "11") {
      baseParams = getFlowCenterParams("dyfo_ad_subsidy_assp_ba", {
        business_type_code: subsidyType,
        business_year: year
      });
    } else {
      baseParams = getFlowCenterParams("dyfo_ad_subsidy_assp_ba", {
        business_type_code: subsidyType,
        business_year: year,
        belong_classify_type: classifyCode
      });
    }

    if (cacheAmount.has(JSON.stringify(mainKey))) {
      return cacheAmount.get(JSON.stringify(mainKey));
    } else {
      /**
       * 参数处理：
       * 1、广告补贴(4)通过主表dyfo_subsidy_bpm的bpmOrderStatus: 2过滤
       * 2、装修样品补贴(9)通过子表dyfo_subsidy_bpm_item的bpmOrderStatus: 2过滤
       */
      const formTableParam = [baseParams];
      // 通用补贴（集团）使用客户所属营销线dyfo_general_subsidy_ba.ke_hu_belong_classify_type
      if (subsidyType == "11") {
        const generalParam = getFlowCenterParams("dyfo_general_subsidy_ba", {
          ke_hu_belong_classify_type: classifyCode
        });
        formTableParam.push(generalParam);
      }

      let tableParams = {};
      if (
        subsidyType == "4" ||
        subsidyType == "10" ||
        subsidyType == "13" ||
        subsidyType == "11" ||
        subsidyType == "12"
      ) {
        tableParams = getFlowCenterParams("dyfo_subsidy_bpm", {
          eq: {
            bpmOrderStatus: "2"
          }
        });
        formTableParam.push(tableParams);
      } else if (subsidyType == "9") {
        tableParams = getFlowCenterParams("dyfo_subsidy_bpm_item", {
          eq: {
            bpmOrderStatus: "2"
          }
        });
        formTableParam.push(tableParams);
      }

      // 流程实例参数
      const processInstanceParam = {
        status: {
          value: ["APPLYING", "REJECT", "END"],
          queryType: "IN"
        },
        tenantId: {
          value: ["ASSP"],
          queryType: "IN"
        }
      };

      if (applyStartDt && applyEndDt) {
        processInstanceParam.startTime = {
          value: [applyStartDt, applyEndDt],
          queryType: "BETWEEN"
        };
      }
      const res = await miopFlowCenter.getInstanceMongoAgg({
        formTableParam,
        processInstanceParam
      });
      if (res.status) {
        // 如果是装修样品补贴，接口返回的数据第一项是装修金额，第二项是样品金额
        // 这里对数据进行统一含义处理，res.data[0] 都认为是所有项的总金额
        if (subsidyType == "9" && res.data.length > 0) {
          const sumInTransitAmount = res.data.reduce((acc, cur) => {
            acc += Number(cur.inTransitAmount);
            return acc;
          }, 0);
          const sumIssuedAmount = res.data.reduce((acc, cur) => {
            acc += Number(cur.issuedAmount);
            return acc;
          }, 0);
          const sumTotalAmount = res.data.reduce((acc, cur) => {
            acc += Number(cur.totalAmount);
            return acc;
          }, 0);
          res.data.unshift({
            inTransitAmount: sumInTransitAmount,
            issuedAmount: sumIssuedAmount,
            totalAmount: sumTotalAmount
          });
        }
        cacheAmount.set(JSON.stringify(mainKey), res.data);
        return res.data;
      }
    }
  }

  // 获取补贴调整金额
  async function getAdjustAmount(subsidyType, year, classifyCode) {
    let mainKey = {
      business_type_code: subsidyType,
      business_year: year,
      belong_classify_type: classifyCode
    };
    if (cacheAdjustAmount.has(JSON.stringify(mainKey))) {
      return cacheAdjustAmount.get(JSON.stringify(mainKey));
    }

    let baseParams = getFlowCenterParams("dyfo_ad_subsidy_assp_ba", {
      business_type_code: "13",
      business_year: year,
      belong_classify_type: classifyCode
    });
    let bizParams = getFlowCenterParams("dyfo_tzdbt_biz", {
      business_type_code_orgin: subsidyType
    });

    const parmas = {
      aggregationProject: {
        fieldName: "dyfo_subsidy_bpm_item"
      },
      formTableParam: [baseParams, bizParams],
      processInstanceParam: {
        status: {
          value: ["APPLYING", "REJECT", "END"],
          queryType: "IN"
        },
        tenantId: {
          value: ["ASSP"],
          queryType: "IN"
        }
      }
    };

    const res = await miopFlowCenter.getInstanceMongoAgg(parmas);
    if (res.status) {
      cacheAdjustAmount.set(JSON.stringify(mainKey), res.data);
      return res.data;
    } else {
      return null;
    }
  }

  // 获取累计补贴金额
  let CACHE_ALL_AMOUNT = null;
  async function getAllAmount() {
    if (CACHE_ALL_AMOUNT) {
      return CACHE_ALL_AMOUNT;
    }
    // 分两步获取总金额
    const mainBpmSubsidys = ["4", "10", "11", "12", "13"];
    const subBpmSubsidys = ["9"];
    // 1、广告补贴、卖场补贴、通用补贴获取bpm主表的总金额
    const firstParams = {
      aggregationProject: {
        fieldName: "dyfo_subsidy_bpm"
      },
      formTableParam: [
        // getFlowCenterParams("dyfo_subsidy_bpm", {
        //   eq: {
        //     bpmOrderStatus: "2"
        //   }
        // }),
        getFlowCenterParams("dyfo_ad_subsidy_assp_ba", {
          in: { business_type_code: mainBpmSubsidys }
        })
      ],
      processInstanceParam: {
        status: {
          value: ["APPLYING", "REJECT", "END"],
          queryType: "IN"
        },
        tenantId: {
          value: ["ASSP"],
          queryType: "IN"
        }
      }
    };
    // 2、装修样品补贴获取bpm子表的总金额
    const secendParams = {
      aggregationProject: {
        fieldName: "dyfo_subsidy_bpm_item"
      },
      formTableParam: [
        // getFlowCenterParams("dyfo_subsidy_bpm_item", {
        //   eq: {
        //     bpmOrderStatus: "2"
        //   }
        // }),
        getFlowCenterParams("dyfo_ad_subsidy_assp_ba", {
          in: { business_type_code: subBpmSubsidys }
        })
      ],
      processInstanceParam: {
        status: {
          value: ["APPLYING", "REJECT", "END"],
          queryType: "IN"
        },
        tenantId: {
          value: ["ASSP"],
          queryType: "IN"
        }
      }
    };
    // 3、软装广告补贴获取bpm子表的总金额
    const thirdParams = {
      aggregationProject: {
        fieldName: "dyfo_subsidy_bpm_item"
      },
      formTableParam: [
        getFlowCenterParams("dyfo_ad_subsidy_assp_ba", {
          business_type_code: "4",
          business_year: "2023",
          belong_classify_type: "OP-RZ0"
        })
      ],
      processInstanceParam: {
        status: {
          value: ["APPLYING", "REJECT", "END"],
          queryType: "IN"
        },
        tenantId: {
          value: ["ASSP"],
          queryType: "IN"
        }
      }
    };
    const PromiseList = [
      miopFlowCenter.getAllInstanceMongoAgg(firstParams),
      miopFlowCenter.getAllInstanceMongoAgg(secendParams),
      miopFlowCenter.getAllInstanceMongoAgg(thirdParams)
    ];
    const resList = await Promise.all(PromiseList);
    const value = resList.reduce(
      (acc, cur) => {
        if (cur.status) {
          acc.totalAmount += cur.data.totalAmount;
          acc.issuedAmount += cur.data.issuedAmount;
          acc.inTransitAmount += cur.data.inTransitAmount;
        }
        return acc;
      },
      {
        inTransitAmount: 0,
        issuedAmount: 0,
        totalAmount: 0
      }
    );
    CACHE_ALL_AMOUNT = value;
    return CACHE_ALL_AMOUNT;
  }

  // 从制度维护获取所有的预算金额
  async function getProjectList() {
    const params = {
      classifyCodeList: [],
      pageBean: {
        page: 1,
        pageSize: 120
      }
    };
    const res = await subsidyMarketing.subsidiesProjectList(params);
    if (res.status) {
      budgetAmount.value = res.data.rows.reduce((acc, cur) => {
        acc.push({
          classifyCode: cur.classifyCode,
          classifyName: cur.classifyName,
          type: cur.type,
          typeName: cur.typeName,
          year: cur.year,
          subsidiesBudgetAmount: cur.subsidiesBudgetAmount
        });
        return acc;
      }, []);
    }
  }

  // 获取对应事业线、年份和补贴类型的预算金额
  async function getBudgetAmount(subsidyType, year, classifyCode) {
    // 2023年之前的从budgetAmount中取
    if (Number(year) < 2024) {
      const item = budgetAmount.value.find(
        item =>
          item.type == subsidyType &&
          item.year === year &&
          item.classifyCode === classifyCode
      );
      return item ? item.subsidiesBudgetAmount : undefined;
    } else if (Number(year) >= 2024) {
      let mainKey = {
        classifyCode: subsidyType,
        business_year: year,
        belong_classify_type: classifyCode
      };
      if (cacheBudgetAmount.has(JSON.stringify(mainKey))) {
        return cacheBudgetAmount.get(JSON.stringify(mainKey));
      }

      const res = await subsidyMarketing.getSubsidyBudget({
        type: subsidyType,
        year: year,
        classifyCode: classifyCode
      });
      if (res.data) {
        cacheBudgetAmount.set(
          JSON.stringify(mainKey),
          res.data.subsidiesBudgetAmount
        );
        return res.data.subsidiesBudgetAmount;
      } else {
        return undefined;
      }
    }
  }

  // 金额查看权限
  // 1、如果当前用户有所属事业线，只能看到自身事业线的金额
  // 2、如果当前用户没有所属事业线，可以看到所有事业线的金额
  // 3、如果事业线是OP-YXZNBM，可以看到所有事业线的金额
  // 4、如果传classify，则只有OP-YXZNBM和当前用户没有事业线时才能看到金额
  function amountPermission(classify, amount) {
    if (!classify && allBelongClassify.value.length === 0) {
      return amountToWan(amount);
    }
    if (!classify && allBelongClassify.value.includes("OP-YXZNBM")) {
      return amountToWan(amount);
    }
    if (allBelongClassify.value.includes("OP-YXZNBM")) {
      return amountToWan(amount);
    }
    if (allBelongClassify.value.length === 0) {
      return amountToWan(amount);
    }
    if (allBelongClassify.value.includes(classify)) {
      return amountToWan(amount);
    }
    return "***";
  }

  return {
    budgetAmount,
    getSubsidyTypeAmount,
    getAdjustAmount,
    getAllAmount,
    getBudgetAmount,
    getProjectList,
    amountPermission
  };
}
