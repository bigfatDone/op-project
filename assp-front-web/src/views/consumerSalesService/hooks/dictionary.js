import { computed, getCurrentInstance, ref } from "vue-demi";
import consumerSalesServiceRules from "@/views/consumerSalesService/rules/consumerSalesService";
import consumerSalesService from "@/api/consumerSalesService";
// 其他品类+所属模块决定服务类型枚举值
// 初始化serviceType
// { label: "维修服务", value: "MAINTENANCE_SERVICE" },
// { label: "检测服务", value: "CHECK_SERVICE" },
// { label: "检修服务", value: "OVERHAUL_SERVICE" }
export default function getDictionary() {
  const serviceTypeList = ref([]);
  const allServiceTypeList = ref([]);
  const getServiceTypeList = (data, type) => {
    if (!type) {
      return;
    }
    serviceTypeList.value = [];
    consumerSalesService
      .getServiceClass({
        otherCategory: data.otherCategory,
        serviceModule: type,
        middleChannelCode: data.midChannel,
        regionCode: data.customerRegion,
        code: data.scCode
      })
      .then(async res => {
        if (res.data.status) {
          serviceTypeList.value = res.data.data[0].serviceTypeList.map(item => {
            return {
              label: item.serviceTypeName,
              value: item.serviceType
            };
          });
        }
      });
  };
  const getAllServiceTypeList = (data, type) => {
    if (!type) {
      return;
    }
    consumerSalesService
      .getAllServiceClass({
        serviceModule: type
      })
      .then(async res => {
        if (res.data.status) {
          allServiceTypeList.value = res.data.data[0].serviceTypeList.map(
            item => {
              return {
                label: item.serviceTypeName,
                value: item.serviceType
              };
            }
          );
        }
      });
  };
  return {
    serviceTypeList,
    allServiceTypeList,
    getServiceTypeList,
    getAllServiceTypeList
  };
}
