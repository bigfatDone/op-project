import {
  getOnlineFormData,
  checkFormDataChangeWithoutGetRule,
  emitFormEvent,
  diffFormDataByRuleDefine,
  removeAllHighlightEle,
  updateOnlineFormData
} from "@oppein/op-web-form";
import RuleChangeDialog from "../components/RuleChageDialog";
import BpmMsgConfirm from "../components/BpmMsgConfirm";
import flowApi from "@/api/flow";
import { ERROR_TYPE } from "@/helper/constant";

import { useRoute } from "@/hooks/useVueApi";
import { Loading, Message } from "element-ui";

function getFormInstanceId(data) {
  let id = "";
  Object.values(data).forEach(item => {
    if (item.form_instance_id) {
      id = item.form_instance_id;
    }
    if (id) {
      return;
    }
  });
  return id;
}

export function useYXBTBeforeSubmit() {
  const route = useRoute();

  function isYXBT(currentDataStr) {
    const currentDataObj = JSON.parse(currentDataStr);
    return !!currentDataObj && !!currentDataObj.dyfo_ad_subsidy_assp_ba;
  }

  function isTPBT(currentDataStr) {
    const currentDataObj = JSON.parse(currentDataStr);
    return (
      currentDataObj &&
      currentDataObj.dyfo_ad_subsidy_assp_ba &&
      currentDataObj.dyfo_ad_subsidy_assp_ba.business_type_code == "14"
    );
  }
  function isCheckTPBTSpecial(type, taskDetail, currentDataStr) {
    const currentDataObj = JSON.parse(currentDataStr);
    if (
      isTPBT(currentDataStr) &&
      (taskDetail.taskName.indexOf("合稿") > -1 ||
        taskDetail.taskName.indexOf("归档") > -1) &&
      type == "/task/apply"
    ) {
      const flag = currentDataObj.dyfo_tpsq_biz.sub_dyfo_tpsq_biz_item.some(
        i => {
          return i.te_pi_qing_xing.indexOf("other") > -1;
        }
      );
      return (
        !flag &&
        currentDataObj.dyfo_tpsq_biz.shi_fou_xu_ji_tuan_fu_zon_cao_shen_pi ==
          "0"
      );
    }
    return false;
  }
  /**
   *  校验规则是否合法
   * @param {*} type 工作流操作类型
   * @returns {Promise<Boolean>}
   */
  async function checkRuleLegal(type, currentDataStr) {
    // 只在apply（同意）操作时校验
    if (type !== "/task/apply") return true;
    const currentDataObj = JSON.parse(currentDataStr);
    const formInstanceId = getFormInstanceId(currentDataObj);
    removeAllHighlightEle();
    // 校验条件字段在当前页面操作下是否发生改动，暂时忽略厨电补贴
    const isKitchen =
      currentDataObj.dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu.indexOf(
        "kitchen"
      ) > -1;
    const isDecoration =
      currentDataObj.dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu.indexOf(
        "decoration"
      ) > -1;
    const flag = await checkFormDataChangeWithoutGetRule(
      currentDataObj,
      isKitchen ? "rule3" : "rule1"
    );
    if (!flag && (isDecoration || isTPBT(currentDataStr))) {
      const val = await RuleChangeDialog({
        message:
          "检查到您①未获取规则  ②修改了规则字段，可能会存在补贴金额变动，请再次点击“获取规则”按钮！",
        formInstanceId
      });
      return val;
    } else {
      // 只有当路由中query参数m等于c时，才执行规则检查
      if (
        (!route.query.m || route.query.m !== "c") &&
        !isTPBT(currentDataStr)
      ) {
        return true;
      }
      return new Promise(resolve => {
        if (currentDataObj.dyfo_ad_subsidy_assp_ba.business_type_code == "4") {
          // 广告补贴
          emitFormEvent({ type: "gg_rule" });
        } else if (
          currentDataObj.dyfo_ad_subsidy_assp_ba.business_type_code == "9"
        ) {
          // 装修样品补贴
          const isYf =
            currentDataObj.dyfo_subsidy_apply_info_assp_ba.shi_fou_xu_yf == "1";
          const hasZx =
            currentDataObj.dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu.indexOf(
              "decoration"
            ) > -1;
          const hasYp =
            currentDataObj.dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu.indexOf(
              "sample"
            ) > -1;
          // 预发装修
          if (isYf && hasZx) {
            emitFormEvent({ type: "yf_zx_rule" });
          }
          // 核销装修
          if (!isYf && hasZx) {
            emitFormEvent({ type: "hx_zx_rule" });
          }
          // TODO: 子表容易出问题，暂时不校验
          // // 预发样品
          // if (isYf && hasYp) {
          //   emitFormEvent({ type: "yf_yp_all_rule" });
          // }
          // // 核销样品
          // if (!isYf && hasYp) {
          //   emitFormEvent({ type: "hx_yp_all_rule" });
          // }
        } else if (
          currentDataObj.dyfo_ad_subsidy_assp_ba.business_type_code == "10"
        ) {
          // 卖场补贴
          emitFormEvent({ type: "mc_rule" });
        } else if (isTPBT(currentDataStr)) {
          currentDataObj.dyfo_tpsq_biz.sub_dyfo_tpsq_biz_item.forEach(
            (i, index) => {
              emitFormEvent({ type: "tp_single_rule", index });
            }
          );
        }
        const loading = Loading.service({
          lock: true,
          text: "正在执行制度规则检查，可能需要几秒，请稍后...",
          spinner: "el-icon-loading",
          background: "rgba(0, 0, 0, 0.7)"
        });
        setTimeout(async () => {
          const newData = await getOnlineFormData();
          loading.close();
          const { status, diff } = isTPBT(currentDataStr)
            ? checkSomeFormDataDiffrence(newData, currentDataStr, [
                "sub_dyfo_tpsq_biz_item"
              ])
            : diffFormDataByRuleDefine(newData, currentDataStr);
          // 对比完，重新把原来的值写回表单
          updateOnlineFormData(currentDataObj);
          console.log("diff key", diff);
          let msg = "规则检查异常，已重新获取规则。请检查规则字段后再次提交";
          if (isTPBT(currentDataStr)) {
            msg =
              '不可提交!属于已明确的常规特批 且 特批情形非其他类的，需按制度维护的规则填报!请核查这2个字段内容:"目前签批结果是否属于与补贴制度/通知/内部特批规范不符的特殊业务"、"特批情形"';
          }
          if (!status) {
            await RuleChangeDialog({
              message: msg,
              formInstanceId
            });
            resolve(false);
          } else {
            resolve(true);
          }
        }, 1500);
      });
    }
  }

  function isMissBpm(type, taskDetail, currentDataStr) {
    let status = false;
    const currentDataObj = JSON.parse(currentDataStr);
    if (currentDataObj.dyfo_ad_subsidy_assp_ba && type == "/task/apply") {
      // 软装广告补贴
      if (
        currentDataObj.dyfo_ad_subsidy_assp_ba.business_type_code == "4" &&
        currentDataObj.dyfo_ad_subsidy_assp_ba.belong_classify_type ==
          "OP-RZ0" &&
        (taskDetail.taskName.indexOf("合稿") > -1 ||
          taskDetail.taskName.indexOf("归档") > -1 ||
          taskDetail.taskName == "确认申请")
      ) {
        status =
          currentDataObj.dyfo_subsidy_bpm.sub_dyfo_subsidy_bpm_item.length != 2;
      }
      // 装修/样品补贴
      if (
        currentDataObj.dyfo_ad_subsidy_assp_ba.business_type_code == "9" &&
        (taskDetail.taskName.indexOf("合稿") > -1 ||
          taskDetail.taskName.indexOf("归档") > -1 ||
          ["确认申请", "电器专区审核", "管理员确认"].includes(
            taskDetail.taskName
          ))
      ) {
        status =
          currentDataObj.dyfo_subsidy_bpm.sub_dyfo_subsidy_bpm_item.length != 4;
      }
    }
    if (status) {
      Message.error("BPM费用信息未正常生成，请联系系统管理员！");
    }
    return status;
  }

  async function checkBpmMsg(type, taskDetail, currentDataStr) {
    let status = true;
    const currentDataObj = JSON.parse(currentDataStr);
    let businessTypeCode =
      currentDataObj.dyfo_ad_subsidy_assp_ba.business_type_code;
    if (
      currentDataObj.dyfo_ad_subsidy_assp_ba &&
      type == "/task/apply" &&
      taskDetail.taskName.indexOf("合稿") > -1 &&
      ["4", "9", "10", "11", "12", "13"].includes(businessTypeCode)
    ) {
      let bpmList = [];
      if (
        businessTypeCode == "4" &&
        currentDataObj.dyfo_ad_subsidy_assp_ba.belong_classify_type == "OP-RZ0"
      ) {
        // 软装广告补贴
        bpmList = currentDataObj.dyfo_subsidy_bpm.sub_dyfo_subsidy_bpm_item;
      } else if (["9", "13"].includes(businessTypeCode)) {
        bpmList = currentDataObj.dyfo_subsidy_bpm.sub_dyfo_subsidy_bpm_item;
      } else if (["4", "10", "11", "12"].includes(businessTypeCode)) {
        bpmList = [currentDataObj.dyfo_subsidy_bpm];
      }
      status = await BpmMsgConfirm({ bpmList, businessTypeCode });
    }
    return status;
  }

  async function reportAmountError(type, taskDetail, currentDataStr) {
    const currentDataObj = JSON.parse(currentDataStr);
    // 所属事业线
    const classify =
      currentDataObj.dyfo_ad_subsidy_assp_ba.belong_classify_type;
    // 流程实例id
    const instId = taskDetail.processInstanceId;
    // 补贴类型
    const subsidyType =
      currentDataObj.dyfo_ad_subsidy_assp_ba.business_type_code;
    // 当前节点
    const inHG = taskDetail.taskName.indexOf("合稿") > -1;
    const inSQ = ["确认申请", "电器专区审核", "管理员确认"].includes(
      taskDetail.taskName
    );
    const inKJCW =
      taskDetail.taskName.indexOf("会计") > -1 ||
      taskDetail.taskName.indexOf("财务") > -1;

    // 上报参数
    const params = {
      belongClassifyType: classify,
      activityId: taskDetail.activityId,
      processInstanceId: instId,
      errorType: ERROR_TYPE.AMOUNT_WARNING
    };

    // 规则1： 广告，第二节点<确认申请>通过、合稿通过时，实际补贴金额大于集团承担金额，提醒
    if (subsidyType == "4" && (inHG || inSQ)) {
      // 实际补贴金额
      const amountMoney = currentDataObj.dyfo_subsidy_bpm.amountMoney
        ? Number(currentDataObj.dyfo_subsidy_bpm.amountMoney)
        : 0;
      // 集团承担金额
      const groupAmountMoney = currentDataObj.dyfo_ad_subsidy_assp_biz
        .jituan_amount
        ? Number(currentDataObj.dyfo_ad_subsidy_assp_biz.jituan_amount)
        : 0;
      if (amountMoney > groupAmountMoney) {
        flowApi
          .reportFlowError({
            desc: "广告补贴，实际补贴金额大于集团承担金额",
            ...params
          })
          .then();
      }
    }
    // 规则2： 卖场，第二节点<确认申请>通过、合稿通过时，实际补贴金额大于应发补贴金额(元)，提醒
    if (subsidyType == "10" && (inHG || inSQ)) {
      // 实际补贴金额
      const amountMoney = currentDataObj.dyfo_subsidy_bpm.amountMoney
        ? Number(currentDataObj.dyfo_subsidy_bpm.amountMoney)
        : 0;
      // 应发补贴金额
      const yingfaAmount = currentDataObj.dyfo_mcbt_biz.ying_fa_bu_tie_jin_e
        ? Number(currentDataObj.dyfo_mcbt_biz.ying_fa_bu_tie_jin_e)
        : 0;
      if (amountMoney > yingfaAmount) {
        flowApi
          .reportFlowError({
            desc: "卖场补贴，实际补贴金额大于应发补贴金额",
            ...params
          })
          .then();
      }
    }
    // 规则3： 通用经销商，实际补贴金额大于等于30万，第二节点<确认申请>通过、合稿通过时，提醒
    if (subsidyType == "12" && (inHG || inSQ)) {
      // 实际补贴金额
      const amountMoney = currentDataObj.dyfo_subsidy_bpm.amountMoney
        ? Number(currentDataObj.dyfo_subsidy_bpm.amountMoney)
        : 0;
      if (amountMoney >= 300000) {
        flowApi
          .reportFlowError({
            desc: "通用经销商，实际补贴金额大于等于30万，提醒",
            ...params
          })
          .then();
      }
    }
    // 规则4： 通用集团，实际补贴总金额大于等于100万，发起节点通过、合稿通过时，提醒（统计过现有数据，超过100万的单，大概占4.5%,22年70单
    if (subsidyType == "11") {
      const amountMoney = currentDataObj.dyfo_subsidy_bpm.amountMoney
        ? Number(currentDataObj.dyfo_subsidy_bpm.amountMoney)
        : 0;
      if (amountMoney > 1000000) {
        flowApi
          .reportFlowError({
            desc: "通用集团，实际补贴总金额大于等于100万，提醒",
            ...params
          })
          .then();
      }
    }
    // 规则5： 装修样品，各业务模块的调整金额大于0，第二节点<确认申请>通过、合稿通过时，提醒
    if (subsidyType == "9" && (inHG || inSQ)) {
      // TODO:
    }
    // 规则6： 所有补贴类型，在会计审核、财务审批被驳回的，提醒
    if (inKJCW && type == "/task/reject") {
      flowApi
        .reportFlowError({
          desc: "【" + taskDetail.taskName + "】" + "执行驳回",
          ...params
        })
        .then();
    }
  }
  function checkSomeFormDataDiffrence(formData, oldFormData, compareKeys) {
    const oldData = JSON.parse(oldFormData);
    const newData = JSON.parse(formData);
    const isSame = deepCompareObjects(oldData, newData, compareKeys);
    return { status: isSame };
  }
  /**
   * 深度比较两个对象的值是否相同
   * @param {Object} newData - 对象1
   * @param {Object} oldData - 对象2
   * @param {Array} compareKeys - 需要比较的key数组,如果不传则比较所有key
   * @returns {Boolean} - 返回是否相同
   */
  function deepCompareObjects(newData, oldData, compareKeys = []) {
    // 如果指定了compareKeys,需要递归查找这些key
    if (compareKeys.length > 0) {
      return compareKeys.every(key => {
        const nVal = findValueByKey(newData, key);
        const oVal = findValueByKey(oldData, key);
        return compareObjectValue(nVal, oVal);
      });
    }

    // 否则比较所有key
    const keys1 = Object.keys(newData);
    const keys2 = Object.keys(oldData);
    const longerKey = keys1.length > keys2.length ? keys1 : keys2;
    return longerKey.every(key =>
      compareObjectValue(newData[key], oldData[key])
    );
  }

  // 递归查找指定key的值
  function findValueByKey(obj, key) {
    if (!obj || typeof obj !== "object") {
      return undefined;
    }

    if (key in obj) {
      return obj[key];
    }

    for (const k in obj) {
      const value = findValueByKey(obj[k], key);
      if (value !== undefined) {
        return value;
      }
    }

    return undefined;
  }

  /**
   * 比较两个值是否相同
   */
  function compareObjectValue(nVal, oVal) {
    if (typeof nVal !== typeof oVal) {
      return false;
    }

    if (nVal === null || oVal === null) {
      return nVal === oVal;
    }

    if (typeof nVal === "object") {
      if (Array.isArray(nVal)) {
        if (!Array.isArray(oVal) || nVal.length !== oVal.length) {
          return false;
        }
        for (let i = 0; i < nVal.length; i++) {
          if (!compareObjectValue(nVal[i], oVal[i])) {
            return false;
          }
        }
        return true;
      }
      return deepCompareObjects(nVal, oVal);
    }

    return nVal === oVal;
  }
  return {
    checkRuleLegal,
    isYXBT,
    isTPBT,
    isMissBpm,
    isCheckTPBTSpecial,
    checkBpmMsg,
    reportAmountError
  };
}
