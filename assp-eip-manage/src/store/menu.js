import menu from "@/api/menu.js";
import portal from "@/api/portal.js";
import req from "@/request.js";
const state = {
  bpmDicObj: null,
  menus: []
};

const getters = {
  menus: function (state) {
    return state.menus;
  }
};

const actions = {
  actionLoadBpmDic({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (!isEmptyObject(state.bpmDicObj)) {
        resolve(state.bpmDicObj);
        return;
      }
      var url = "${portal}/sys/dataDict/v1/getByTypeKeys";
      req.post(url, []).then(res => {
        if (res.data && !isEmptyObject(res.data)) {
          resolve(res.data);
          commit("mutationBpmDic", res.data);
        } else {
          this.$message.error("获取字典信息失败");
          reject();
        }
      });
    });
  },
  actionMenus({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.menus && state.menus.length > 0) {
        resolve(state.menus);
        return;
      }
      portal.getMenus().then(data => {
        sessionStorage.setItem("currentMenus", JSON.stringify(data));
        commit("mutationMenus", data);
        resolve(data);
      });
    });
  },
  //附件在线预览
  onlinePreview({ commit, state }, id) {
    return new Promise((resolve, reject) => {
      portal.onlinePreview(id, response => {
        resolve(response.data);
      });
    });
  },
  //附件下载
  downloadFile({ commit, state }, id) {
    portal.downloadFile(id, response => {
      document.location.href = response;
    });
  },
  //获取用户头像
  downloadImg({ commit, state }, url) {
    return new Promise((resolve, reject) => {
      portal.downloadImg(url, response => {
        resolve(response);
      });
    });
  }
};
function isEmptyObject(obj) {
  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      return false;
    }
  }
  return true;
}

const mutations = {
  mutationBpmDic(state, bpmDicObj) {
    state.bpmDicObj = bpmDicObj;
  },
  mutationMenus(state, menus) {
    state.menus = menus;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
