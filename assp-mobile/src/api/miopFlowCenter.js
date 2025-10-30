import req from "@/request.js";
const apiageway = req.getContext().apiageway;

export default {
  getTaskDetail(params) {
    return new Promise((resolve, reject) => {
      req.get(apiageway + "/workflow/task", params).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getReadDetailById(id, type = "H5") {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/workflow/task/toReadTask/detail`, {
          id: id,
          type: type
        })
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(rep);
          }
        });
    });
  },
  listCreatorToReadTask(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/workflow/task/toReadTask/listCreatorToReadTask`,
          params
        )
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(rep);
          }
        });
    });
  },
  getTodoList(data) {
    return new Promise((resolve, reject) => {
      req.post(window.apiageway + "/workflow/task/page/todo", data).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getDraftList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/workflow/process/processDraft/pageFindByCriteria",
          data
        )
        .then(
          response => {
            resolve(response.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },
  getProcessInstanceNoAuth(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/workflow/processInstance/v2/pageFindActive`,
          params
        )
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  deleteProcessDraft(params) {
    return new Promise((resolve, reject) => {
      req
        .remove(
          window.apiageway + `/workflow/process/deleteProcessDraft/${params.id}`
        )
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  getInstanceDetail(data) {
    return new Promise((resolve, reject) => {
      req.get(window.apiageway + "/workflow/processInstance/detail", data).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  }
};
