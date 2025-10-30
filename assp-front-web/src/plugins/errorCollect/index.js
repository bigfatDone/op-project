import { Vue2Adapter } from "@oppein/front-end-error-collect";

function initOppeinErrorCollect(app) {
  app.use(Vue2Adapter, {
    apiUrl:
      "https://apigateway.oppein.com/collections/anonymous/error/collector",
    enableConsoleLog: true, // 可选，开启调试日志
    enableErrorQueueUI: true, // 可选，开启错误队列UI
    queueUIThreshold: 10, // 可选，队列阈值
    apiHeaders: {
      AppCode: "ASSP",
      SubAppCode: "ASSPPC001"
    },
    userId: () => {
      const userInfoStr = sessionStorage.getItem("currentUser");
      if (!userInfoStr) return "";
      const userInfo = JSON.parse(userInfoStr);
      return userInfo.id;
    },
    buttonCallback: {
      enabled: true,
      configProvider: () => {
        const userInfoStr = sessionStorage.getItem("currentUser");
        const userInfo = userInfoStr ? JSON.parse(userInfoStr) : {};
        return {
          url:
            "https://open.feishu.cn/anycross/trigger/callback/MGY1NzEwNWIzYWE1ZWRkMWFlNzRmNzY2ZmM3NGUyZjIx",
          parameters: {
            orgNo: userInfo.attributes.departmentNo,
            account: userInfo.account
          }
        };
      }
    }
  });
}

export { initOppeinErrorCollect };
