import { categoryList } from "./dictionary";
const permission = {
  //[0]申请，[1]审批,[2]查看页面
  serviceTicketNo: ["n", "r", "r"],
  createEndpoint: ["n", "r", "r"],
  contractNo: ["w", "w", "r"],
  productioOrderContractNo: ["w", "r", "r"],
  customerName: ["b", "b", "r"],
  customerPhone: ["b", "b", "r"],
  customerOtherPhone: ["w", "w", "r"],
  acceptContactStartDt: ["w", "w", "r"],
  acceptContactEndDt: ["w", "w", "r"],
  areaCode: ["b", "b", "r"],
  address: ["b", "b", "r"],
  category: ["r", "r", "r"],
  otherCategory: ["r", "r", "r"],
  serviceType: ["b", "b", "r"],
  bigChannel: ["b", "b", "r"],
  midChannel: ["b", "b", "r"],
  productData: ["b", "b", "r"],
  distributorFiles: ["w", "r", "r"],
  distributorRemark: ["w", "r", "r"],
  priceButton: ["r", "r", "r"],
  inWarranty: ["b", "b", "r"],
  k3Name: ["b", "b", "r"],
  k3Code: ["r", "r", "r"],
  distributorOrderFee: ["n", "b", "r"],
  toDistributorRemark: ["n", "w", "r"],
  supplierOrderNo: ["n", "r", "r"],
  supplierName: ["n", "r", "r"],
  supplierOrderCreateDt: ["n", "r", "r"],
  supplierOrderProcessStatus: ["n", "r", "r"],
  supplierOrderCompletedDt: ["n", "r", "r"],
  supplierProcessRecords: ["n", "r", "r"],
  supplierSettleAmount: ["n", "r", "r"],
  supplierAdjustAmount: ["n", "r", "r"],
  supplierCompletedDtDrawings: ["n", "r", "r"],
  serviceTicketType: ["n", "n", "n"],
  orgId: ["n", "n", "n"],
  orgNo: ["r", "r", "r"],
  orgName: ["r", "r", "r"],
  customerId: ["n", "n", "n"],
  belongMarketClassify: ["b", "b", "r"],
  belongMarketClassifyName: ["n", "n", "n"],
  supplierId: ["n", "n", "n"]
};

function getPermission(index) {
  let newObj = {};
  for (let key in permission) {
    newObj[key] = permission[key][index];
  }
  return newObj;
}
export const getApplyPermission = getPermission(0);
export const getExaminePermission = getPermission(1);
export const readonlyPermission = getPermission(2);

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
