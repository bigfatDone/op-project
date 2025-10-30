import { ref } from "vue-demi";
import yiguiShopSample from "@/api/yiguiShopSample.js";

const shopInfoData = ref({});
const rectificationPeriodList = ref([]);

export default function useShopInfo(shopId) {
  const loading = ref(false);
  const shopInfoDetailParams = ref({
    shopIsPhysicalShop: 1,
    shopIdList: [shopId],
    shopBelongMarketClassifyList: ["OP-YG0"],
    pageNo: 1
  });
  const getShopInfoDetail = () => {
    loading.value = true;
    yiguiShopSample
      .shopInfoDetail(shopInfoDetailParams.value)
      .then(res => {
        if (res.status === 200 && res.data.status) {
          shopInfoData.value = res.data.data;
          rectificationPeriodList.value =
            res.data.data.rectificationPeriodList || [];
        }
      })
      .finally(() => {
        loading.value = false;
      });
  };

  return {
    loading,
    shopInfoData,
    shopInfoDetailParams,
    rectificationPeriodList,

    getShopInfoDetail
  };
}
