import {parseUrl} from "../utils/tool";
import {getSupplierProductInfoByProductServiceNo} from "../service";
import {useWeiXinJs} from "../stores/weixinjs";
import {computed, onMounted, ref} from "vue";
import {__DEV__} from "../utils/constant";

export function useScanQRCode() {
  const $weixinjs = useWeiXinJs()
  onMounted(() => {
    if(!$weixinjs.instance) {
      $weixinjs.init()
    }
  })
  const wxInstance = computed(() => $weixinjs.instance)

  const count = ref(0)
  async function scanCode() {
    if(__DEV__) {
      const url = "https://kf.oppein.com/consumerservice/#/pages/jump?sc=HK23&sn=FHTXXXXXXXXXQQ2312020006";
      const _query = parseUrl(url);
      uni.showLoading()
      const supplierProductInfo = await getSupplierProductInfoByProductServiceNo(
        _query.sc,
        _query.sn
      ).finally(() => uni.hideLoading());
      return {
        ...supplierProductInfo,
        supplierCode: _query.sc,
        productServiceNo: _query.sn,
      }
    }

    if(!wxInstance.value && count < 3 ) {
      count.value++
      return scanCode()
    }
    return new Promise((resolve, reject) => {
      wxInstance.value.scanQRCode({
        needResult: 1, // 默认为0，扫描结果由微信处理，1则直接返回扫描结果，
        scanType: ["qrCode","barCode"], // 可以指定扫二维码还是一维码，默认二者都有
        success: async function (res) {
          const url = res.resultStr; // 当needResult 为 1 时，扫码返回的结果
          const _query = parseUrl(url);
          await uni.showLoading()
          if(!_query.sc || !_query.sn) {
            return uni.showToast({ icon: "fail", title: "请扫正确的二维码！"})
          }
          const supplierProductInfo = await getSupplierProductInfoByProductServiceNo(
            _query.sc,
            _query.sn
          ).finally(() => uni.hideLoading());
          if(supplierProductInfo) {
            return resolve({...supplierProductInfo,
              supplierCode: _query.sc,
              productServiceNo: _query.sn})
          }
          return reject(false)
        }
      })
    })
  }

  return {
    scanCode
  }
}
