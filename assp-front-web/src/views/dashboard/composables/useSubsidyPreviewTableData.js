import { useAmount } from "../composables/useAmountReport.js";
import { fixedClassify } from "@/views/marketSubsidy/constract/newClassifyMap.js";

const nameMap = new Map();
nameMap.set("欧派集成家居营销线", "欧派营销第一事业部");
nameMap.set("厨房事业部", "欧派营销第二事业部");
nameMap.set("整装大家居营销线", "欧派营销第三事业部");
/**
 * 处理事业部名称
 * @param {Array|String} val
 * @returns Array|String
 */
export function handleClassifyName(val) {
  if (val && Array.isArray(val)) {
    return val.map(item => {
      const str = item.trim();
      return nameMap.get(str) || str;
    });
  } else {
    return nameMap.get(val.trim()) || val.trim();
  }
}

export function useTableData(previewParams) {
  const {
    getSubsidyTypeAmount,
    getAdjustAmount,
    getBudgetAmount,
    amountPermission
  } = useAmount();

  async function handleTableData(resData, handleAmount) {
    const AmountPromise = resData.map(item => {
      return new Promise(async (resolve, reject) => {
        item.departmentCode = item.belongClassifyType;
        if (item.belongClassifyType) {
          const canCalculate = !(
            ["OP-YG0", "OP-CG0", "OP-DJG1"].includes(item.departmentCode) &&
            previewParams.value.year <= 2023
          );
          // 处理调整金额
          const adjustAmount = await getAdjustAmount(
            previewParams.value.code,
            previewParams.value.year,
            item.departmentCode
          );
          if (adjustAmount && adjustAmount[0]) {
            item.adjustIssuedAmount = adjustAmount[0].issuedAmount;
          } else {
            item.adjustIssuedAmount = 0;
          }

          // 处理补贴金额
          const amount = await getSubsidyTypeAmount(
            previewParams.value.code,
            previewParams.value.year,
            item.departmentCode,
            previewParams.value.applyStartDt,
            previewParams.value.applyEndDt
          );
          const budget = await getBudgetAmount(
            previewParams.value.code,
            previewParams.value.year,
            item.departmentCode
          );
          if (budget && canCalculate) {
            item.budgetAmount = budget;
          } else {
            item.budgetAmount = 0;
          }
          item.amounts = amount;
          if (amount && amount.length > 0) {
            // 这里只处理了amount[0],适用于广告补贴、卖场补贴、通用补贴和装修样品补贴总计
            // TODO: 要想想怎么兼容装修样品的预发和核销区别
            // 这里只定义了一个issuedAmount字段，但是预发和核销是分开两个columns展示的，要考虑需不需要在之类处理，还是按现状由tableHeaders配置取数逻辑
            if (handleAmount && typeof handleAmount === "function") {
              item.issuedAmount = handleAmount(amount);
            } else {
              item.issuedAmount = amount[0].issuedAmount;
            }
          } else {
            item.issuedAmount = 0;
          }
          if (canCalculate && item.budgetAmount) {
            item.residueAmount =
              item.budgetAmount - item.issuedAmount - item.adjustIssuedAmount;
          } else {
            item.residueAmount = 0;
          }

          resolve();
        } else {
          resolve();
        }
      });
    });
    await Promise.all(AmountPromise);
    const sumItem = resData.find(x => x.departmentName === "汇总");
    const sumIssuedAmount = resData.reduce((acc, cur) => {
      let sum = acc + Number(cur.issuedAmount || 0);
      cur.issuedAmount = amountPermission(
        cur.belongClassifyType,
        cur.issuedAmount
      );
      return sum;
    }, 0);
    const sumBudgetAmount = resData.reduce((acc, cur) => {
      let sum = acc + Number(cur.budgetAmount || 0);
      cur.budgetAmount = amountPermission(
        cur.belongClassifyType,
        cur.budgetAmount
      );
      return sum;
    }, 0);
    const sumResidueAmount = resData.reduce((acc, cur) => {
      let sum = acc + Number(cur.residueAmount || 0);
      cur.residueAmount = amountPermission(
        cur.belongClassifyType,
        cur.residueAmount
      );
      return sum;
    }, 0);
    const sumAdjustAmount = resData.reduce((acc, cur) => {
      let sum = acc + Number(cur.adjustIssuedAmount || 0);
      cur.adjustIssuedAmount = amountPermission(
        cur.belongClassifyType,
        cur.adjustIssuedAmount
      );
      return sum;
    }, 0);
    sumItem.issuedAmount = amountPermission(null, sumIssuedAmount);
    sumItem.budgetAmount = amountPermission(null, sumBudgetAmount);
    sumItem.residueAmount = amountPermission(null, sumResidueAmount);
    sumItem.adjustIssuedAmount = amountPermission(null, sumAdjustAmount);
    // 根据belongClassifyType字段，按照fixedClassify的顺序排序
    resData = resData.sort((a, b) => {
      //如果在flexedClassify中找不到，就排在最后，否则按照flexedClassify的顺序排列
      const aIndex = fixedClassify.findIndex(
        item => item === a.belongClassifyType
      );
      const bIndex = fixedClassify.findIndex(
        item => item === b.belongClassifyType
      );
      if (aIndex === -1) {
        return 1;
      } else if (bIndex === -1) {
        return -1;
      } else {
        return aIndex - bIndex;
      }
    });
    return resData;
  }
  return {
    handleTableData
  };
}
