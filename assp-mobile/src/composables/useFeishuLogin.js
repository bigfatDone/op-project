import { HookFunction } from "@oppein/oppein-component";
import { getQueryString } from "../helper/cookieExpand";

const { useFeishuSdk } = HookFunction;

const { isFeishu } = useFeishuSdk();

const redirectToFeishu = () => {
  if (isFeishu()) {
    const loginUserType = getQueryString("loginUserType");
    const locationHref = window.location.href;
    if (loginUserType) {
      return (
        process.env.VUE_APP_FEISHU_REDIRECT +
        "?redirectUrl=" +
        encodeURIComponent(locationHref) +
        "&AppCode=ASSP&SubAppCode=ASSPAP002&loginUserType=" +
        loginUserType
      );
    } else {
      return (
        process.env.VUE_APP_FEISHU_REDIRECT +
        "?redirectUrl=" +
        encodeURIComponent(locationHref) +
        "&AppCode=ASSP&SubAppCode=ASSPAP002"
      );
    }
  } else {
    return "";
  }
};

export { isFeishu, redirectToFeishu };
