import http from "@/request.js";

export function useMarketInfo() {
  async function getMarketData(query, activityInfo) {
    return new Promise(resolve => {
      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      queryOb["user"] = user;
      const queryWord =
        query.processKey == "cdjjjrzhkt"
          ? user.attributes.orgId
          : user.attributes.orgId +
              "&orgBelongMarketClassify=" +
              activityInfo.classifyCode || "";
      let url =
        "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" + queryWord;
      http.get(url).then(response => {
        if (response.status && response.data.data.length) {
          if (!response.data.data[0].orgJoinDate.includes(":")) {
            response.data.data[0].orgJoinDate = `${response.data.data[0].orgJoinDate} 00:00:00`;
            response.data.data[0].deleted = "0";
          }
          queryOb["org"] = response.data.data[0];
          queryOb["activityId"] = query.detailId;
          queryOb["activityName"] = activityInfo.data.yxhdjbxx.activity_name;
          queryOb["activityInfo"] = activityInfo.data.yxhdjbxx;
          queryOb["businessType"] = activityInfo.businessType;
          queryOb["classifyCode"] = activityInfo.classifyCode;
          queryOb["configData"] = activityInfo.configData
            ? JSON.parse(activityInfo.configData)
            : [];
          if (query.processKey === "dcrwtb") {
            queryOb["activityInstRelations"] =
              activityInfo.data.yxhdjbxx.activityInstRelations;
          }
          sessionStorage.setItem(
            "flowQueryOb",
            Base64.encode(JSON.stringify(queryOb))
          );
          resolve(true);
        }
      });
    });
  }

  return { getMarketData };
}
