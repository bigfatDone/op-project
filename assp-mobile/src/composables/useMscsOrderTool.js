import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import { usePartScan } from "./usePartScan.js";
import { getToken } from "@/helper/url";
export function useMscsOrderTool() {
  const { getScanData, handleMscsBoardScanCode } = usePartScan();
  const MSCS_TOOL_URL = {
    uat: "https://mscs.oppein.com/3d-order-ver/#/pages/index/3d-model-index",
    ver: "https://mscs.oppein.com/3d-order-ver/#/pages/index/3d-model-index",
    pro: "https://mscs.oppein.com/3d-order/#/pages/index/3d-model-index"
  };
  const MSCS_TOOL_WITH_CODES_URL = {
    uat: "https://mscs.oppein.com/3d-order-ver/#/pages/index/3d-model-index",
    ver: "https://mscs.oppein.com/3d-order-ver/#/pages/index/3d-model-order",
    pro: "https://mscs.oppein.com/3d-order/#/pages/index/3d-model-order"
  };

  const { context } = proxyGetCurrentInstance();

  const createIframeDialog = context.$createOpIframeDialog;

  function openOrderTool(boardCode) {
    const path = boardCode
      ? MSCS_TOOL_WITH_CODES_URL[process.env.VUE_APP_ENV]
      : MSCS_TOOL_URL[process.env.VUE_APP_ENV];
    const url =
      path +
      "?token=" +
      getToken() +
      "&appCode=ASSP&subAppCode=ASSPAP002" +
      (boardCode ? "&boardCode=" + boardCode : "");
    return new Promise((resolve, reject) => {
      createIframeDialog({
        url: url,
        onMessage: (event, cb, currentWindow) => {
          if (event.origin.indexOf("mscs.oppein.com") === -1) return;
          const type = event.data ? event.data.type : "";
          const data = event.data ? event.data.data : "";
          if (type === "submit") {
            resolve({
              type: "submit",
              status: true,
              data: data
            });
            cb();
            return;
          }

          // 尽在app环境中mscs会传scanCode，需要app唤起扫码功能
          if (type === "scanCode") {
            getScanData()
              .then(scanResult => {
                console.log(scanResult);
                if (!scanResult) return;
                const boardCode = handleMscsBoardScanCode(scanResult);
                console.log(boardCode);
                currentWindow.postMessage(
                  {
                    type: "scanResult",
                    data: {
                      type: "appScan",
                      result: boardCode
                    }
                  },
                  "*"
                );
              })
              .catch(err => {
                console.log(err);
              });
          }
        }
      });
    });
  }

  function isWujin(item) {
    return item && item.itemType.indexOf("五金") > -1;
  }
  function checkCategory(item) {
    const list = ["柜身", "柜配", "饰面门板", "防火", "护墙板", "背板"];
    return list.some(i => item && item.productTypeName.indexOf(i) > -1);
  }
  return {
    openOrderTool,
    isWujin,
    checkCategory
  };
}
