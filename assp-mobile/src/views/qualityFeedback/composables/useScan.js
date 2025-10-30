import { usePartScan } from "@/composables/usePartScan";
import { useRouter } from "@/hooks/useVueApi";
import { useWebFormQuery } from "@/composables/useWebFormQuery";
export default function useScan() {
  const router = useRouter();
  const { getPartDataByScan } = usePartScan();
  const { setFlowQuery } = useWebFormQuery();
  async function openScan() {
    const result = await getPartDataByScan();
    if (result && result.status) {
      // 扫码成功
      // TODO: 扫码成功后要先跳转到mscs的板件页面
      setFlowQuery({ ...result.data, originType: "scan" });
      return {
        status: true,
        data: result.data
      };
    } else {
      // 扫码失败
      setFlowQuery({
        mscsPartscanInfo: {},
        originType: "scan",
        productionOrderInfo: null
      });
      return {
        status: false,
        data: result.data
      };
    }
  }

  return {
    openScan
  };
}
