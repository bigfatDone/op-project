/**
 *
 * 返回的数据只有几种基础项目类型
 * 1、装修补贴（decoration_subsidy）
 * 2、样品补贴（sample_subsidy）
 * 3、厨电专区补贴（kitchen_subsidy）
 * 4、工程样板房补贴（project_subsidy）
 *
 * @param {*} list
 * @param {*} defKey
 * @returns
 */

const yigui = "JCJJSYXZXYPBT";
const chufang = "CFZXYPBT";
const ouboli = "OBLZXYPBT";
const mumen = "OBNMMZXYPBT";
const weiyu = "OPWYZXYPBT";
const lingshoudajiaju = "LSDTJJZXYPBT";
const ruanzhuang = "OPRZZXYPBT";
const jinshumenchuang = "OBNMCZXYPBT";
const zhengzhuangdajiaju = "ZZDTJJZXYPBT";
const miform = "YDTLMIFORMZXYPBT";
const youcai = "YCZXHYPBT";

function handleProjectType(list, defKey) {
  let finalList = list;
  const hasDecoration = list.some(x => x.value === "decoration_subsidy");
  const hasSample = list.some(x => x.value === "sample_subsidy");
  const hasKitchen = list.some(x => x.value === "kitchen_subsidy");
  const hasSupplySampleSubsidy = list.some(
    x => x.value === "supply_sample_subsidy"
  );
  const hasDjhSampleSubsidy = list.some(x => x.value === "djh_sample_subsidy");
  /**
   * 集成家居、厨房、欧铂丽、卫浴、零售大家居、金属门窗、优材, 木门
   * 当规则数据同时存在样品补贴和装修补贴时，添加装修+样品补贴项目，
   */

  if ([chufang, ouboli, youcai, mumen].includes(defKey)) {
    if (hasSample && hasDecoration) {
      let _item = getDicItem("decoration_sample_subsidy");
      if (_item) {
        finalList.push(_item);
      }
    }
  }
  /**
   * 橱柜
   * 装修+样品+厨电专区补贴
   */
  if (defKey === chufang) {
    if (hasSample && hasDecoration && hasKitchen) {
      let _item = getDicItem("decoration_sample_kitchen_subsidy");
      if (_item) {
        finalList.push(_item);
      }
      // 橱柜比较特殊，要删除单独的装修补贴
      finalList = finalList.filter(x => x.value !== "decoration_subsidy");
    }
  }
  /**
   * 整装大家居
   * 供应链+大家居样品补贴 (supply_djh_sample_subsidy)
   */
  if (defKey === zhengzhuangdajiaju) {
    if (hasSupplySampleSubsidy && hasDjhSampleSubsidy) {
      let _item = getDicItem("supply_djh_sample_subsidy");
      if (_item) {
        finalList.push(_item);
      }
    }
  }

  /**
   * 零售大家居
   *
   */
  if (defKey === lingshoudajiaju) {
    if (hasSample && hasDecoration) {
      let _item1 = getDicItem("co-partnership_decoration_sample_subsidy");
      let _item2 = getDicItem("supermaket_decoration_sample_subsidy");
      let _item3 = getDicItem("starhome_decoration_sample_subsidy");
      if (_item1) finalList.push(_item1);
      if (_item2) finalList.push(_item2);
      if (_item3) finalList.push(_item3);
    }
    // 橱柜比较特殊，要删除单独的装修补贴
    finalList = finalList.filter(x => x.value !== "decoration_subsidy");
  }

  return finalList;
}

function getDicItem(val) {
  if (sessionStorage.getItem("ucenterDic")) {
    const dics = JSON.parse(sessionStorage.getItem("ucenterDic"));
    const decorationSampleDics =
      dics["ROOT_ASSP_decoration_sample_subsidy_project"] || [];
    const _item = decorationSampleDics.filter(item => item.value === val);
    return _item[0] ? _item[0] : null;
  }
  return null;
}

export { handleProjectType };
