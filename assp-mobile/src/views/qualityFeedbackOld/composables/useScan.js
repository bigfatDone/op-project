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
      setFlowQuery(result.data);
    } else {
      // 扫码失败
      setFlowQuery({
        mscsPartscanInfo: {},
        productionOrderInfo: null
      });
    }
    router.push({
      name: "qualityFeedbackStartOld",
      query: {
        flowKey: "AZFKLC"
      }
    });
  }

  return {
    openScan
  };
}
