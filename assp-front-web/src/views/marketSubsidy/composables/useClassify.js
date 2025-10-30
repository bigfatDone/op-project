import ucApi from "@/api/uc";
import useUserInfo from "@/hooks/useUserInfo";
import { computed, onMounted, ref } from "vue-demi";

// 缓存事业线列表
let cacheLineList = [];
export function useClassify() {
  const { allBelongClassify } = useUserInfo();
  const classifyLineList = ref([]);
  const classifyList = computed(() => {
    const _list = classifyLineList.value.reduce((prev, next) => {
      prev.push({
        value: next.value,
        label: next.label
      });
      return prev;
    }, []);
    return _list;
  });
  onMounted(async () => {
    // 获取事业线列表
    if (cacheLineList.length === 0) {
      const res = await ucApi.getUcDic(["ROOT_market_classify"]);
      if (res) {
        classifyLineList.value = cacheLineList = res;
      }
    } else {
      classifyLineList.value = cacheLineList;
    }
  });

  return {
    classifyList
  };
}
