import { classifySort } from "@/helper/constant";
export default {
  filters: {
    transLateType(type) {
      switch (type) {
        case 1:
          return "营销补贴";
        case 2:
          return "申报填报";
        case 3:
          return "稽核填报";
        case 6:
          return "促销物料";
        default:
          break;
      }
    }
  },
  methods: {
    transLateType(type) {
      switch (type) {
        case 1:
          return "营销补贴";
        case 2:
          return "申报填报";
        case 3:
          return "稽核填报";
        case 6:
          return "促销物料";
        default:
          break;
      }
    },
    transLateClassify(item) {
      switch (item.businessOnlineId) {
        case "OP-YG0":
          return "欧派营销第一事业部";
        case "OP-CG0":
          return "欧派营销第二事业部";
        case "OP-DJG1":
          return "欧派营销第三事业部";
        default:
          return item.businessOnline;
      }
    }
  }
};

/**
 *
 * @param selectType
 * @param businessOnlineId 当前选中所属事业线 ID
 * @param formType 当前选中填报类型
 * */
export const shopFlowSelectListJson = function(
  selectType = "",
  businessOnlineId = "",
  formType = ""
) {
  return this.$store
    .dispatch("subsidyMarketing/shopFlowSelectListJson", this.params)
    .then(res => {
      if (res.status === 200 && res.data && res.data.value.length) {
        // 所属事业部列表
        if (!selectType) {
          let _classifyList = reduceFn(res.data.value, "businessOnlineId");
          _classifyList = _classifyList.sort((a, b) => {
            let aIndex = classifySort.findIndex(x => x === a.businessOnlineId);
            let bIndex = classifySort.findIndex(x => x === b.businessOnlineId);
            aIndex = aIndex > -1 ? aIndex : 100;
            bIndex = bIndex > -1 ? bIndex : 100;
            return aIndex - bIndex;
          });
          // 按事业部过滤数据权限
          const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
          let allBelongClassify = userInfo.allBelongClassify;
          if (allBelongClassify.includes("OP-YXZNBM")) {
            return _classifyList;
          }
          if (
            !userInfo.authorities.some(
              val =>
                val.authority === "asspAdmin" ||
                val.authority === "asspSysAdmin" ||
                val.authority === "asspGroupAdmin"
            )
          ) {
            // 将欧伯尼事业部转化成木门
            if (allBelongClassify.indexOf("OP-MM0") < 0) {
              let index = allBelongClassify.findIndex(x => x === "OP-OBN0");
              if (index > -1) {
                allBelongClassify.splice(index, 1, "OP-MM0");
              }
            }
            let belonClassify = [];
            allBelongClassify.forEach(item => {
              belonClassify = [
                ..._classifyList.filter(val => val.businessOnlineId === item)
              ].concat(belonClassify);
            });
            return belonClassify;
          }
          // 填报类型列表
        } else if (selectType === "classify") {
          const typeList = res.data.value.filter(
            item => item.businessOnlineId === businessOnlineId
          );
          return reduceFn(typeList, "businessType");
          // 所属流程列表
        } else if (selectType === "businessType") {
          const flowList = res.data.value.filter(
            item =>
              item.businessType === formType &&
              item.businessOnlineId === businessOnlineId
          );
          return reduceFn(flowList, "flowDefKey");
        }
      }
      // 数组对象去重
      function reduceFn(params, attr) {
        const result = [];
        const obj = {};
        for (let i = 0; i < params.length; i++) {
          if (!obj[params[i][attr]]) {
            result.push(params[i]);
            obj[params[i][attr]] = true;
          }
        }
        return result;
      }
    });
};
