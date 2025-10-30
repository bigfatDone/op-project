import { ref } from "vue-demi";
import ucApi from "@/api/uc";
import qualityFeedbackApi from "@/api/qualityFeedback";

export function useDic() {
  const responeseList = ref({});
  // 获取字典数据
  async function getDicData() {
    const dicList = {
      liabilityCategory: [],
      appearanceCategory: [],
      responseCategory: [
        {
          label: "商场责",
          value: "0"
        },
        {
          label: "公司责",
          value: "1"
        },
        {
          label: "运损责",
          value: "2"
        },
        {
          label: "安运责",
          value: "5"
        }
      ]
    };
    const res = await ucApi.getUcDic([
      "ROOT_ASSP_CS_liability_category_market_category_market_install",
      "ROOT_ASSP_CS_appearance_category"
    ]);
    res.forEach(item => {
      if (
        item.type ===
        "ROOT_ASSP_CS_liability_category_market_category_market_install"
      ) {
        dicList.liabilityCategory.push({
          label: item.label,
          value: item.value
        });
      } else if (item.type === "ROOT_ASSP_CS_appearance_category") {
        dicList.appearanceCategory.push({
          label: item.label,
          value: item.value
        });
      }
    });
    return dicList;
  }
  async function getMtdsDicData(searchType) {
    const res = await qualityFeedbackApi.dictionarySearch({
      searchType
    });
    return res.data;
  }

  async function getClassifyLeaveDic(productCategory, category, itemRange) {
    const alias = `${productCategory}-${category}-${itemRange}`;
    if (
      Array.isArray(responeseList.value[alias]) &&
      responeseList.value[alias].length > 0
    ) {
      return;
    } else {
      responeseList.value[alias] = [];
    }
    let params = {
      model: "CFLeave",
      productCategory,
      category,
      itemRange,
      itemType: 1
    };
    const res = await qualityFeedbackApi.getClassifyLeave(params);
    if (res.data && Array.isArray(res.data)) {
      responeseList.value[alias] = res.data.map(item => {
        return {
          label: item.name,
          value: item.idStr
        };
      });
    }
  }
  function getClassifyLeaveOne(productCategory, category, itemRange) {
    const alias = `${productCategory}-${category}-${itemRange}`;
    if (responeseList.value[alias]) {
      return responeseList.value[alias];
    }
    return (responeseList.value[alias] = []);
  }
  return {
    getDicData,
    getMtdsDicData,
    getClassifyLeaveDic,
    getClassifyLeaveOne
  };
}
