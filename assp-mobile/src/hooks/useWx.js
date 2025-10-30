import { HookFunction } from "@oppein/oppein-component";
const { useWxJsSdk } = HookFunction;
let wxSdkDebug =
  !!localStorage.getItem("wxsdkdebug") ||
  !!sessionStorage.getItem("wxsdkdebug");

const vueAppMode = process.env.VUE_APP_ENV;
function getAppId(type = "oppein") {
  const appIdMap = {
    // 欧派营销支持 内的 快速下单
    uat: "",
    // 欧派家居官方服务号 内的 快速下单
    ver: "",
    // 欧派家居集团官方 内的 快速下单
    pro: {
      oppein: "1000267",
      agent: "1000341"
    }
  };
  return appIdMap[vueAppMode][type];
}
// 微信没有该应用的appid，使用原有的
function getWexinAppId() {
  const appIdMap = {
    uat: {
      appid: "wxea839011f5c8c680",
      name: "欧派大家居"
    },
    ver: {
      appid: "wx336e815492665354",
      name: "欧派家居集团官方"
    },
    pro: {
      appid: "wx8d7014ccc8432f8d",
      name: "欧派营销支持"
    }
  };
  return appIdMap[vueAppMode].appid;
}

function getWxworkAppId(userGroup) {
  const WxworkAppInfo = {
    uat: {
      shop: {
        appid: "ww202683c96e2f019f",
        name: "欧派营销支持",
        agentid: "1000013"
      },
      group: {
        appid: "ww912d7ef6839bbb70",
        name: "欧派家居集团",
        agentid: "1000111"
      }
    },
    ver: {
      shop: {
        appid: "wwdd50505b5e3225e9",
        name: "欧派家居官方服务号",
        agentid: "1000005"
      },
      group: {
        appid: "ww912d7ef6839bbb70",
        name: "欧派家居集团",
        agentid: "1000113"
      }
    },
    pro: {
      shop: {
        appid: "ww6687707b4705253c",
        name: "欧派家居集团官方",
        agentid: "1000002"
      },
      group: {
        appid: "ww912d7ef6839bbb70",
        name: "欧派家居集团",
        agentid: "1000115"
      }
    }
  };
  return WxworkAppInfo[vueAppMode][userGroup].appid;
}

/**
 *  wx和企业微信相关初始化逻辑和处理逻辑
 * @returns
 */
export function useWx(jsApiList) {
  const {
    initWeChatConfig,
    initWxWrokConfig,
    isWx,
    isWxwork,
    isMiniProgram
  } = useWxJsSdk(jsApiList);
  async function uniAppH5InitWx() {
    if (isWx() || isMiniProgram()) {
      await initWeChatConfig(getWexinAppId(), wxSdkDebug || false);
    } else if (isWxwork()) {
      await initWxWrokConfig(getWxworkAppId("group"), getAppId());
    } else {
      console.log("该环境不需要注册wx:");
    }
  }

  return {
    uniAppH5InitWx,
    isWxwork,
    isWx
  };
}
