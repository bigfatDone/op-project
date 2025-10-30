import http from "@/request.js";

export function useActivityInfo() {
  function getDetailData(query) {
    return new Promise(resolve => {
      let url =
        "${portal}/assp/activityCommon/v1/getDetail?id=" + query.detailId;
      http.get(url).then(response => {
        if (response.status) {
          const resData = response.data.data;
          let activityInfo = {};
          let formData = {
            yxhdjbxx: {
              department_id: resData.departmentId, // 所属部门
              type: resData.type, // 填报类型
              pictures: resData.pictures, // 封面图
              attachments: resData.attachments, // 活动附件
              activity_name: resData.activityName, // 活动名称
              type_name: resData.typeName,
              content: resData.content,
              process_name: resData.processName,
              process_key: resData.processKey,
              create_dt: resData.createDt,
              start_dt: resData.startDt,
              end_dt: resData.endDt,
              bo_alias: resData.boAlias,
              creator: resData.creator,
              receiver: resData.receiver,
              classify_code: resData.classifyCode,
              classify_name: resData.classifyName
            }
          };
          activityInfo.configData = resData.configData;
          activityInfo.classifyCode = resData.classifyCode || "";
          activityInfo.flowKey = resData.processKey;
          activityInfo.businessType = resData.type;
          activityInfo.data = formData;
          console.log(resData);
          resolve(activityInfo);
        }
      });
    });
  }

  function getDcDetailData(query) {
    return new Promise(resolve => {
      let url =
        "${portal}/assp/activityCommon/v1/getJson?id=" +
        query.detailId +
        "&instId=" +
        query.instId;
      this.$http.get(url).then(response => {
        if (response.status) {
          const data = response.data;
          let activityInfo = {};
          let formData = {
            yxhdjbxx: {
              department_id: data.departmentId, // 所属部门
              type: data.type, // 填报类型
              pictures: data.pictures, // 封面图
              attachments: data.attachments, // 活动附件
              activity_name: data.activityName, // 活动名称
              type_name: data.typeName,
              content: data.content,
              process_name: data.processName,
              process_key: data.processKey,
              start_dt: data.startDt,
              end_dt: data.endDt,
              bo_alias: data.boAlias,
              creator: data.creator,
              receiver: data.receiver,
              activityInstRelations: Object.assign(
                data.activityInstRelations[0],
                { data: data.data } // 关联流程的 所有数据
              )
            },
            dchd: {
              activity_inst_relations: data.activityInstRelations
            }
          };
          activityInfo.data = formData;
          resolve(activityInfo);
        }
      });
    });
  }
  return { getDetailData, getDcDetailData };
}
