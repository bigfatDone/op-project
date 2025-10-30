import ScanQrCode from "@/components/scanCode/index.js";
import qualityFeedbackApi from "@/api/qualityFeedback";
import { uniAppGetPlatform } from "@oppein/oppein-utils";
import { Toast } from "vant";

export function usePartScan() {
  // 企业微信/微信扫码
  function ScanQrCodeInWx() {
    return new Promise((resolve, reject) => {
      wx.ready(() => {
        wx.scanQRCode({
          needResult: 1,
          scanType: ["qrCode", "barCode", "datamatrix"],
          success: function(res) {
            const result = res.resultStr;
            resolve({
              type: "企微扫码",
              result: result
            });
          },
          error: function(e) {
            Toast.fail("企微扫码失败");
            reject(null);
          }
        });
      });
    });
  }

  async function getScanData() {
    try {
      let result = null;
      if (uniAppGetPlatform() !== "web-app-vue") {
        result = await ScanQrCodeInWx();
      } else if (window.plus) {
        result = await ScanQrCode();
      }
      if (!result) throw new Error("扫码失败");
      return result.result;
    } catch (error) {
      throw new Error(error);
    }
  }

  /**
   *
   * @return
   * partCode
   */
  async function getPartCodeByScan(needServiceOrderInfo = false) {
    const scanCode = await getScanData();
    let partCode = handleMscsBoardScanCode(scanCode);
    return partCode;
  }
  /**
   *
   * @returns
   *
   * {
   *  lineNo: "",
   *  mscsPartscanInfo: {},
   *  orderSelfNum: "",
   *  productionOrderCOList: []
   *  productionOrderInfo: {}
   * }
   */
  async function getPartDataByScan(needServiceOrderInfo = false) {
    try {
      const scanCode = await getScanData();
      let partCode = handleMscsBoardScanCode(scanCode);

      const isLoading = Toast.loading("正在加载...");
      const resData = await getMscsAndMtdsDataByItemCode(
        partCode,
        needServiceOrderInfo
      ).finally(() => isLoading.clear());
      return {
        status: true,
        data: resData
      };
    } catch (error) {
      console.error(error);
      return {
        status: false,
        data: null
      };
    }
  }

  async function getMscsAndMtdsDataByItemCode(
    itemCode,
    needServiceOrderInfo = false
  ) {
    const res = await qualityFeedbackApi.getPartDataByCode({
      itemCode: itemCode,
      orderSelfNum: "",
      lineNo: "",
      type: "1",
      needServiceOrderInfo
    });
    if (res.status) {
      if (res.data.productionOrderCOList.length > 0) {
        res.data.productionOrderInfo = res.data.productionOrderCOList[0];
      } else {
        res.data.productionOrderInfo = null;
      }
      res.data.partCode = itemCode;
      return res.data;
    } else {
      throw new Error(res.message);
    }
  }

  function handleMscsBoardScanCode(str) {
    // 这里目前发现两种情况
    // 1、扫出来的码大于两段，第三段才是板件编码
    // 2、扫出来的码小于两段，第一段是板件编码
    const codeArr = str.split(",");
    let partCode = "";
    if (codeArr.length > 0 && codeArr[2]) {
      partCode = codeArr[2];
    } else {
      partCode = codeArr[0];
    }
    return partCode;
  }

  return {
    getScanData,
    getPartDataByScan,
    handleMscsBoardScanCode,
    getMscsAndMtdsDataByItemCode,
    getPartCodeByScan
  };
}
