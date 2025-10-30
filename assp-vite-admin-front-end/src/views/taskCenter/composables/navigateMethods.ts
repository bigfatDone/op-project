const router = useRouter()

const query2Obj = (url: string, keyStrFuc: ((key: string) => string) | null = null) => {
  const queryObj: any = {}
  if (url.split('?').length > 1) {
    const queryStr = url.split('?')[1]
    if (!queryStr) return queryObj
    queryStr.split('&').forEach((item) => {
      if (item && item.split('=').length > 0) {
        let [key, val] = item.split('=')
        key = keyStrFuc ? keyStrFuc(key) : key
        if (key) queryObj[key] = val || ''
      }
    })
  }
  return queryObj
}

function navigateToByStatus(row: any) {
  // if (row.identityList && row.identityList.length == 1) {
  //   this.$router.push("/task/" + row.id + "/" + row.identityList[0].id);
  // } else {
  //   let html =
  //     "<select ref=" +
  //     Math.random() +
  //     ' id="approvalLeaderSelect" style="width: 200px;height: 30px;border-radius: 4px;margin: 20px 70px;" ><option value="">请选择</option>';
  //   row.identityList.forEach(identity => {
  //     html +=
  //       '<option value="' + identity.id + '">' + identity.name + "</option>";
  //   });
  //   html += "</select>";
  //   let this_ = this;
  //   this.$alert(html, "请选择一个领导代为审批", {
  //     dangerouslyUseHTMLString: true,
  //     beforeClose: function(action, instance, done) {
  //       if (action == "confirm") {
  //         let se = document.getElementById("approvalLeaderSelect");
  //         if (se.selectedIndex == 0) {
  //           this.$message.warning("请选择代为审批的领导");
  //         } else {
  //           instance.close();
  //           this_.$router.push(
  //             "/task/" + row.id + "/" + se[se.selectedIndex].value
  //           );
  //         }
  //       } else {
  //         instance.close();
  //       }
  //     }
  //   });
  // }
}

export const taskCenterNavigateTo = function (row: any) {
  // if (["SHARE", "BACKSHARE"].includes(row.status)) {
  //   navigateToByStatus.call(this, row);
  //   // dataType === '1', 表示中台工作流的详情
  // } else if (row.dataType == "1") {
  //   if (row.businessPage) {
  //     const businessPage = handleBusinessPage(row.businessPage, "task");
  //     if (!businessPage) return;
  //     this.$router.push({
  //       path: businessPage,
  //       query: {
  //         taskId: row.taskId,
  //         procDefKey: row.procDefKey,
  //         instId: row.procInstId
  //       }
  //     });
  //     return;
  //   } else {
  //     this.$router.push({
  //       name: "flowTask",
  //       query: {
  //         taskId: row.taskId,
  //         procDefKey: row.procDefKey,
  //         instId: row.procInstId
  //       }
  //     });
  //   }
  //   // dataType === '2', 代表制度审核的详情
  // } else if (row.dataType == "2") {
  //   this.$router.push({
  //     path: "marketSubsidyDetail/audit/one/one",
  //     query: {
  //       id: row.taskId
  //     }
  //   });
  // } else if (row.dataType == "3") {
  //   this.$router.push("/BSTaskDetailHandle/" + row.taskId + "/" + row.boId);
  // } else if (["4", "5", "6", "7"].includes(row.dataType)) {
  //   taskNavigateToType4567.call(this, row);
  //   // const url = new URL(row.urlPc);
  //   // if (url.origin.indexOf("assp") !== -1) {
  //   //   this.$router.push(`${url.pathname}${url.search}`);
  //   // } else {
  //   //   // 4 通知公告  5 工单 6 拎包宝贝 7 售服订单
  //   //   this.$router.push({
  //   //     path: `/iframe/${encodeURIComponent(
  //   //       row.urlPc + (row.dataType === "6" ? "&isHideLayouts=1" : "")
  //   //     )}`,
  //   //     query: {
  //   //       name: row.typeName + "-任务详情",
  //   //       back: ["5", "6", "7"].includes(row.dataType) ? 1 : 0
  //   //     }
  //   //   });
  //   // }
  // } else if (["8", "9"].includes(row.dataType)) {
  //   window.open(row.urlPc, "_blank");
  // } else if (["10"].includes(row.dataType)) {
  //   const query = query2Obj(row.urlPc);
  //   this.$router.push({
  //     path: "groupInvestment/createMarket",
  //     query: {
  //       id: query.id,
  //       potentialCustomerId: query.potentialCustomerId,
  //       title: row.subject
  //     }
  //   });
  // } else {
  //   this.$router.push("/task/" + row.id + "/0");
  // }
}

export const taskNavigateToType4567 = function (row: any) {
  // const url = new URL(row.urlPc);
  // if (url.origin.indexOf("assp") !== -1) {
  //   this.$router.push(`${url.pathname}${url.search}`);
  // } else {
  //   // 4 通知公告  5 工单 6 拎包宝贝 7 售服订单
  //   this.$router.push({
  //     path: `/iframe/${encodeURIComponent(
  //       row.urlPc + (row.dataType === "6" ? "&isHideLayouts=1" : "")
  //     )}`,
  //     query: {
  //       name: row.typeName + "-任务详情",
  //       back: ["5", "6", "7"].includes(row.dataType) ? 1 : 0
  //     }
  //   });
  // }
}

/**
 * 如果配置了业务分发页面(xxxx/xxxx/$[action])，则跳转到业务分发页面，代办任务的action是task
 * 识别通配符$[]，替换为对应的值
 * @param {*} path 业务分发页面
 * @param {*} type
 * @returns
 */
export function handleBusinessPage(path: string, type: string) {
  // 如果path带有assp.oppein.com，则提取后面的path
  // const ASSP_PATH = process.env.VUE_APP_ASSP_FRONT;
  // // 如果path带的域名不是assp.oppein.com，则open
  // let reg = /\$\[.*?\]/g;
  // let businessPage = path;
  // let match = businessPage.match(reg);
  // if (match) {
  //   match.forEach(item => {
  //     let key = item.replace("$[", "").replace("]", "");
  //     businessPage = businessPage.replace(item, type);
  //   });
  // }
  // if (path.indexOf(ASSP_PATH) !== -1) {
  //   businessPage = businessPage.replace(ASSP_PATH, "");
  //   return businessPage;
  // } else {
  //   window.open(businessPage, "_blank");
  //   return;
  // }
}
