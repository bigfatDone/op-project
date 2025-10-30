import useUserInfo from "@/hooks/useUserInfo";
import { computed, ref } from "vue-demi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

// 事业线排序
const fixedClassify = ref([
  'OP-YG0', 
  'OP-CG0', 
  'OP-DJG1',
  'OP-JPDQ0', 
  'OP-MM0', 
  'OB-OBL1',
  'OP-GC0', 
  'OP-JSMC0', 
  'OP-GF1', 
  'OP-BNS0', 
  'OP-DG0', 
  'OP-OW0', 
  'OP-YC0', 
  'OP-ZNJJ0', 
  'OP-RZ0', 
  'OP-GD0']);
export function useClassify() {
  const { allBelongClassify, hasAuthority } = useUserInfo();
  const { getDictData, ROOT_market_classify } = useDictData([
    "ROOT_market_classify"
  ]);
  getDictData();

  async function checkDictDataGet() {
    if (belongClassifyList.value.length) {
      return true;
    } else {
      await getDictData();
      return true;
    }
  }

  const classifyLineList = computed(() => {
    return ROOT_market_classify.value;
  });
  const classifyList = computed(() => {
    return fixedClassify.value
    .map(classifyValue => ROOT_market_classify.value.find(item => item.value === classifyValue))
    .filter(item => item !== undefined);
  });
  const belongClassifyList = computed(() => {
    let _list = [];
    if (["asspAdmin", "AsspInvestmentAdmin"].some(item => hasAuthority(item))) {
      _list = classifyList.value;
    } else {
      _list = classifyList.value.filter(x => {
        return allBelongClassify.value.includes(x.value);
      });
    }
    return _list;
  });
  const hasInvestmentAuthority = () => {
    return hasAuthority("AsspInvestmentCommissioner");
  };
  const hasInvestmentAdmin = () => {
    return ["asspAdmin", "AsspInvestmentAdmin"].some(item =>
      hasAuthority(item)
    );
  };
  const hasGroupInvestmentAdmin = () => {
    return ["asspAdmin", "AsspInvestmentAdmin", "asspGroupAdmin"].some(item =>
      hasAuthority(item)
    );
  };
  const hasAsspAdmin = () => {
    return ["asspAdmin"].some(item =>
      hasAuthority(item)
    );
  };
  const hasMalladmin = () => {
    return ["asspDealerMasterInformationManagementMalladmin"].some(item =>
      hasAuthority(item)
    );
  };
  return {
    classifyList,
    belongClassifyList,
    hasInvestmentAuthority,
    hasInvestmentAdmin,
    hasGroupInvestmentAdmin,
    hasAsspAdmin,
    hasMalladmin,
    checkDictDataGet,
    fixedClassify
  };
}
