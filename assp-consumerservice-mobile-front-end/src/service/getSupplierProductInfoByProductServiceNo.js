import {__GET} from "./request";

export default function (
  supplierCode,
  productServiceNo
) {
  return __GET(`/consumerservice/supplier/getSupplierProductInfoByProductServiceNo?supplierCode=${supplierCode}&productServiceNo=${productServiceNo}`
  )
    .then(res => {
      if(!res.status) {
        // uni.showToast({ title: res.message, icon: "none" })
        return false
      }
      return res.data
    });
}
