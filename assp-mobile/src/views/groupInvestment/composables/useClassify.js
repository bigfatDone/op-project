import ucApi from "@/api/uc";
import useUserInfo from "@/hooks/useUserInfo";
import { HookFunction } from "@oppein/oppein-component";
import { computed, onMounted, ref } from "vue-demi";
const { useDictData } = HookFunction;

// 缓存事业线列表
let cacheLineList = [];
// 事业线排序
const fixedClassify = [
  "OP-YG0",
  "OP-CG0",
  "OP-DJG1",
  "OP-MM0",
  "OB-OBL1",
  "OP-RZ0",
  "OP-JSMC0"
];
export function useClassify() {
  const { allBelongClassify, hasAuthority } = useUserInfo();
  const { getDictData, ROOT_market_classify } = useDictData([
    "ROOT_market_classify"
  ]);
  getDictData();
  const classifyLineList = computed(() => {
    return ROOT_market_classify.value;
  });
  const classifyList = computed(() => {
    const _list = classifyLineList.value.reduce((prev, next) => {
      prev.push({
        value: next.value,
        label: next.label
      });
      return prev;
    }, []);
    const peeks = [];
    fixedClassify.forEach(item =>
      _list.some(i => {
        if (i.value == item) {
          peeks.push(i);
          return true;
        }
        return false;
      })
    );
    const others = _list.filter(
      item => !fixedClassify.some(i => i == item.value)
    );
    return [...peeks, ...others];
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
  const hasInvestmentAdmin = () => {
    return ["asspAdmin", "AsspInvestmentAdmin"].some(item =>
      hasAuthority(item)
    );
  };
  return {
    classifyList,
    belongClassifyList,
    hasInvestmentAdmin
  };
}
