import { HookFunction } from "@oppein/oppein-component";
import { getQueryString } from "./query";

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
        "&AppCode=ASSP&SubAppCode=ASSPPC001&loginUserType=" +
        loginUserType
      );
    } else {
      return (
        process.env.VUE_APP_FEISHU_REDIRECT +
        "?redirectUrl=" +
        encodeURIComponent(locationHref) +
        "&AppCode=ASSP&SubAppCode=ASSPPC001"
      );
    }
  } else {
    return "";
  }
};
const openFeishuLinkPage = url => {
  const applink =
    "https://applink.feishu.cn/client/web_url/open?mode=appCenter&reload=false&url=";
  const targetUrl = encodeURIComponent(url);
  const feishuLinkPageUrl = `${
    window.location.origin
  }/link-page?url=${encodeURIComponent(targetUrl)}`;
  const applinkUrl = applink + encodeURIComponent(feishuLinkPageUrl);
  if (isFeishu()) {
    window.open(applinkUrl, "_blank");
  } else {
    window.open(url, "_blank");
  }
};

export { isFeishu, redirectToFeishu, openFeishuLinkPage };
