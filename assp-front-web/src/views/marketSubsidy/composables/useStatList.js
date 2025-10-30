import { ref } from "vue-demi";
import { tableKeyList, exportSheets } from "./staticHeader.js";
import { useTimeout } from "@vueuse/core";

export function useTableHeader() {
  const tableHeader = ref([]);

  const { ready, start } = useTimeout(100, { controls: true });

  const getTableHeader = (business_type, year) => {
    // 切换tableHeader时，需要强制等待100ms，dom才能更新
    start();
    const headers = tableKeyList.find(
      item =>
        (item.business_type_name.includes(business_type) ||
          item.business_type.includes(business_type)) &&
        item.year.includes(String(year))
    );
    if (headers) {
      tableHeader.value = headers.headers;
    }
  };

  const getSheetsHeader = (business_type, year) => {
    const headers = exportSheets.find(
      item =>
        (item.business_type_name.includes(business_type) ||
          item.business_type.includes(business_type)) &&
        item.year.includes(String(year))
    );
    if (headers) {
      return headers.sheets;
    }
  };

  return {
    ready,
    tableHeader,
    getTableHeader,
    getSheetsHeader
  };
}
