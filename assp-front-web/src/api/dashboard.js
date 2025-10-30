import req from "@/request.js";
import { handleClassifyName } from "@/views/dashboard/composables/useSubsidyPreviewTableData";

export default {
  // 集团营销补贴待办
  subsidyReportPreview() {
    return new Promise((resolve, reject) => {
      const category = {
        uat: "tybt_jt,tzbt,tybtjxs,tybtwb,001,ggbt",
        ver: "tzbt,tybt,003,zxypbt,ggbt",
        pro: "tzbt,tybt,003,zxypbt,ggbt"
      };
      req
        .get(window.apiageway + "/workflow/report/overview", {
          tenantId: "ASSP",
          category: category[process.env.VUE_APP_ENV]
        })
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  subsidyReportTableData(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + "/workflow/report/processInstance/count",
          params
        )
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  subsidyReportCharts(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + "/workflow/report/charts", {
          ...params
        })
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            data.dptListList = handleClassifyName(data.dptListList);
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  subsidyTimeBar(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + "/workflow/report/charts/workTime", {
          ...params
        })
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            data.dptListList = handleClassifyName(data.dptListList);
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  subsidyTimeLine(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + "/workflow/report/charts/workTimeTrend", {
          ...params
        })
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            data.deptList = handleClassifyName(data.deptList);
            data.seriesList = data.seriesList.map(item => {
              item.name = handleClassifyName(item.name);
              return item;
            });
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  // 批量获取多个时间段的数据
  async subsidyTimelines(params) {
    const PromissList = params.map(param => {
      return this.subsidyTimeLine(param);
    });

    const resList = await Promise.all(PromissList);
    return resList.map((item, index) => {
      return {
        year: params[index].procStartYear,
        res: item
      };
    });
  },

  // 财务信息报表
  financeReportExport(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/assp-portal-eureka/assp/subsidiesProject/v1/exportBpmInfoList",
          params,
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },

  // 获取节点信息报表
  nodeInfoReport(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/workflow/report/activity", params)
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },

  //创建流程节点标准完成时间配置
  updateActivifyNodeConfig(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/workflow/activityNode/standardFinishDay",
          params
        )
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  //分页查询节点标准完成时间配置
  queryActivifyNodeConfig(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/workflow/activityNode/page/standardFinishDay",
          params
        )
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  //删除节点标准完成时间配置
  deleteActivifyNodeConfig(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/workflow/activityNode/delete/standardFinishDay",
          params
        )
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  }
};
