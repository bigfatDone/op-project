import req from "@/request.js";

const bpmModel = req.getContext().bpmModel;
export default {
  getByUserId(data, cb) {
    req.get(bpmModel + `/bpmModel/bpmDeputy/v1/getByUserId`).then(response => {
      cb(response.data);
    });
  },
  //保存代理设置
  bpmDeputySave(data, cb) {
    req.post(bpmModel + `/bpmModel/bpmDeputy/v1/save`, data).then(rep => {
      cb(rep.data);
    });
  },
  getBpmDeputyList(data, cb) {
    req
      .post(bpmModel + `/bpmModel/bpmDeputy/v1/list?personal=true`, data)
      .then(response => {
        cb(response);
      });
  },
  remove(ids, cb) {
    req
      .remove(bpmModel + `/bpmModel/bpmDeputy/v1/removes?ids=` + ids)
      .then(rep => {
        cb(rep.data);
      });
  }
};
