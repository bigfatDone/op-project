import { categoryList } from "./dictionary";
const permission = {
  //[0]售后，[1]安装
  applyType: ["b", "b"],
  serviceOrderNo: ["n", "n"],
  productioOrderContractNo: ["w", "w"],
  contractNo: ["w", "w"],
  customerName: ["b", "b"],
  customerPhone: ["b", "b"],
  productInstallDt: ["w", "n"],
  areaCode: ["b", "b"],
  address: ["b", "b"],
  inWarranty: ["b", "b"],
  productData: ["b", "b"],
  distributorRemark: ["b", "b"],
  distributorFiles: ["b", "b"],
  orgName: ["r", "r"],
  orgId: ["n", "n"],
  orgNo: ["r", "r"],
  channelCode: ["n", "n"],
  bigChannel: ["b", "b"],
  midChannel: ["b", "b"],
  belongMarketClassify: ["n", "n"],
  belongMarketClassifyName: ["r", "r"]
  // category: ["r", "r"],
  // priceButton: ["r", "r"],
  // k3Name: ["b", "b"],
  // k3Code: ["r", "r"],
  // distributorOrderFee: ["n", "b"],
  // toDistributorRemark: ["n", "b"],
  // supplierOrderNo: ["n", "r"],
  // supplierName: ["n", "r"],
  // supplierOrderCreateDt: ["n", "r"],
  // supplierOrderProcessStatus: ["n", "r"],
  // supplierOrderCompletedDt: ["n", "r"],
  // supplierProcessRecords: ["n", "r"],
  // supplierSettleAmount: ["n", "r"],
  // supplierAdjustAmount: ["n", "r"],
  // supplierCompletedDtDrawings: ["n", "r"],
  // serviceTicketType: ["n", "n"],
  // customerId: ["n", "n"],
  // supplierId: ["n", "n"]
};

function getPermission(index) {
  let newObj = {};
  for (let key in permission) {
    newObj[key] = permission[key][index];
  }
  return newObj;
}
// export const getApplyPermission = getPermission(0);
// export const getExaminePermission = getPermission(1);
export const readonlyPermission = getPermission(2);
export const getSalesPermission = getPermission(0);
export const getInstallPermission = getPermission(1);

function getInitdata() {
  let newObj = {};
  for (let key in permission) {
    newObj[key] = "";
  }
  newObj.productData = [];
  // newObj.serviceType = "INSTALLATION";
  newObj.serviceTicketType = "INSTALL";
  return newObj;
}
export const initData = getInitdata();

export const getCateValue = key => {
  let findItem = categoryList.find(item => item.key == key);
  return findItem ? findItem.value : key;
};
export const getCateKey = value => {
  let findItem = categoryList.find(item => item.value == value);
  return findItem ? findItem.key : value;
};
