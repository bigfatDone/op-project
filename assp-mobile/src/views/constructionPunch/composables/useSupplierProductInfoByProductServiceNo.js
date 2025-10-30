import { ref } from "@vue/composition-api";
import { Toast } from "vant";
import qs from "qs";
import req from "@/request";
import { usePartScan } from "@/composables/usePartScan";

export default function useSupplierProductInfoByProductServiceNo() {
  function getSupplierProductInfoByProductServiceNo(
    supplierCode,
    productServiceNo
  ) {
    return req
      .get(
        window.apiageway +
          `/consumerservice/supplier/getSupplierProductInfoByProductServiceNo?supplierCode=${supplierCode}&productServiceNo=${productServiceNo}`
      )
      .then(res => res.data.data || false);
  }

  const { getScanData } = usePartScan();

  async function scanData() {
    const url = ref(null); // "https://kf.oppein.com/consumerservice/#/pages/jump?sc=KM23&sn=F010000731275499" // TODO for dev test
    const codeInfo = await getScanData();
    if (!codeInfo) {
      return Toast.fail("扫码失败！");
    }
    const toast = Toast.loading({
      message: "加载中...",
      forbidClick: true
    });
    url.value = codeInfo;
    const _URLSearchParams = url.value.split("?")[1];
    const _query = qs.parse(_URLSearchParams);
    const supplierProductInfo = await getSupplierProductInfoByProductServiceNo(
      _query.sc,
      _query.sn
    ).finally(() => toast.clear());
    return {
      ...supplierProductInfo,
      ..._query
    };
  }

  return {
    scanData
  };
}
