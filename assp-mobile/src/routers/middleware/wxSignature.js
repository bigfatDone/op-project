import { isIOS } from "@/helper/browser";
import { useWx } from "@/hooks/useWx";
const { uniAppH5InitWx, isWx } = useWx(["scanQRCode"]);
window.__firstEntryUrl__ = "";

export default to => {
  if (isIOS() && isWx()) {
    if (
      window.__firstEntryUrl__ === "" ||
      window.__firstEntryUrl__ === undefined
    ) {
      window.__firstEntryUrl__ = window.location.href;
      uniAppH5InitWx();
    }
  } else {
    if (to.meta.wxSdk) {
      // afterEach钩子执行前是一部更新浏览器URL的，这里需要一个微任务等待URL更新完成
      setTimeout(() => {
        uniAppH5InitWx();
      }, 16);
    }
  }
};
