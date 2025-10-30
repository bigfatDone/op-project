import useUserInfo from "@/hooks/useUserInfo";
import customerData from "@/api/customerData";
import { computed, ref } from "vue-demi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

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

export function useClassify(adminList, commonUser, isGetMarketRights = false) {
  const {
    allBelongClassify,
    hasAuthority,
    isOppein,
    orgNo,
    account
  } = useUserInfo();
  const { getDictData, ROOT_market_classify } = useDictData([
    "ROOT_market_classify"
  ]);

  getDictData();
  const myBelongClassify = ref([]);
  async function searchBelongClassify(orgNo, account) {
    const params = {
      orgNo,
      rightsStatus: "OPEN",
      pageNo: 1,
      pageSize: 1000
    };
    const res = await customerData.surveyDataRightsPage(params);
    if (res.status == 200 && res.data.status) {
      res.data.data.records.forEach(item => {
        const codes = item.belongMarketClassify.split(",");
        if (codes.length > 1) {
          myBelongClassify.value = myBelongClassify.value.concat(codes);
        } else {
          myBelongClassify.value.push(item.belongMarketClassify);
        }
      });
    }
  }
  const hasInvestmentAuthority = () => {
    return commonUser.some(item => hasAuthority(item));
  };
  const hasInvestmentAdmin = () => {
    return adminList.some(item => hasAuthority(item));
  };
  const isGetDataRights = !hasInvestmentAdmin() && isGetMarketRights;
  if (isGetDataRights) {
    searchBelongClassify(orgNo.value, account.value);
  }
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
    if (isGetDataRights) {
      _list = classifyList.value.filter(x => {
        return myBelongClassify.value.includes(x.value);
      });
    } else if (hasInvestmentAdmin()) {
      _list = classifyList.value;
    } else if (hasInvestmentAuthority()) {
      _list = classifyList.value.filter(x => {
        return allBelongClassify.value.includes(x.value);
      });
    }
    return _list;
  });
  return {
    isOppein,
    orgNo,
    classifyList,
    belongClassifyList,
    hasInvestmentAuthority,
    hasInvestmentAdmin
  };
}
