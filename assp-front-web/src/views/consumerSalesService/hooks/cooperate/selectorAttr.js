import { categoryList } from "../../installService/composables/dictionary";
export const examine = {
  orderAssignmentRecord: {
    serviceProviderName: "r",
    deliveryDt: "r",
    completionDt: "r",
    status: "r",
    remark: "r",
    failureReason: "r",
    oppeinWarrantyStatus: "r",
    processStatusDesc: "r",
    cancelReason: "r",
    cancelRemark: "r",
    processFollowDesc: "r",
    businessNo: "r"
  },
  collaborativeOrder: {
    serviceType: "r",
    appointmentCustomerOperationDt: "r",
    appointmentCustomerContent: "r",
    processStatus: "r",
    customerName: "r",
    customerPhone: "r",
    customerOtherPhone: "r",
    providerWarrantyStatus: "r",
    address: "r",
    no: "r",
    status: "r",
    bookingDurationFormat: "r",
    workCompletionTimeFormat: "r",
    documentTotalHandlingTimeFormat: "r"
  },
  orderSettlementDetail: {
    settlementAmount: "r",
    adjustmentAmount: "r",
    settlementOrderNo: "r"
  },
  preMaintenanceAttachment: "r",
  completionAttachment: "r",
  orderProductDetailList: "r"
};
function setAttrRead() {
  let newObj = {};
  for (let key in examine) {
    if (typeof examine[key] === "object") {
      newObj[key] = {};
      for (let key2 in examine[key]) {
        newObj[key][key2] = "r";
      }
    } else {
      newObj[key] = "r";
    }
  }
  return newObj;
}
export const readonly = setAttrRead();

export const getCateValue = key => {
  let findItem = categoryList.find(item => item.key == key);
  return findItem ? findItem.value : key;
};
export const getCateKey = value => {
  let findItem = categoryList.find(item => item.value == value);
  return findItem ? findItem.key : value;
};
