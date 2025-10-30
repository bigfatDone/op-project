import { ref } from "vue-demi";
import { Base64 } from "js-base64";
import useUserInfo from "@/hooks/useUserInfo";
export function useWebFormQuery(key = "common") {
  const { account, userName, currentUserInfo } = useUserInfo();
  const userInfo = {
    account,
    userName,
    ...currentUserInfo
  };
  const businessKey = ref(key);

  function setFlowQuery(data) {
    // TODO: 这里要考虑设计一下，区分业务来储存，并且动态表单组件库配套对应的获取方式,减少diyjs的配置
    let queryObj = {
      businessKey: businessKey.value,
      userInfo,
      ...data
    };

    sessionStorage.setItem(
      "flowQueryOb",
      Base64.encode(JSON.stringify(queryObj))
    );
  }

  function getFlowQuery() {
    if (sessionStorage.getItem("flowQueryOb")) {
      return JSON.parse(Base64.decode(sessionStorage.getItem("flowQueryOb")));
    }
    return null;
  }

  function removeFlowQuery() {
    sessionStorage.removeItem("flowQueryOb");
  }
  return {
    setFlowQuery,
    getFlowQuery,
    removeFlowQuery
  };
}
