import consumerSalesService from "@/api/consumerSalesService";
import { defineComponent, ref, onMounted } from "@vue/composition-api";

export default function(params) {
  let columnData = ref([]);
  let labelData = ref([]);
  const getColumnData = async () => {
    consumerSalesService
      .bannerList({ label1: "lanmu" })
      .then(res => {
        if (res.status === 200 && res.data.status) {
          columnData.value = res.data.data[0].children;
        }
      })
      .finally(() => {});
  };
  const getLabelData = async () => {
    consumerSalesService
      .bannerList({ label1: "biaoqian" })
      .then(res => {
        if (res.status === 200 && res.data.status) {
          labelData.value = res.data.data[0].children;
        }
      })
      .finally(() => {});
  };
  getColumnData();
  getLabelData();
  return {
    columnData,
    labelData,
    getColumnData,
    getLabelData
  };
}
