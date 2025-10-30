import store from "@/store/login";
const CurrentUser = {
  isAsspAdmin() {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "asspAdmin";
    });
    if (admin) {
      return true;
    }
    return false;
  },
  isMarketClassifyManager() {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "marketClassifyManager";
    });
    if (admin) {
      return true;
    }
    return false;
  },
  isPointWillDivision() {
    //点将师
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "pointWillDivision";
    });
    if (admin) {
      return true;
    }
    return false;
  },
  isAgent() {
    //代理商
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "agent";
    });
    if (admin) {
      return true;
    }
    return false;
  },
  isDepartmentAdmin() {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "asspDepartmentAdmin";
    });
    if (admin) {
      return true;
    }
    return false;
  },
  isYiGuiDepartment(type) {
    let departmentList = this.currentUser().attributesList || [];
    if (departmentList.length) {
      let zhiNengList = [
        "0001",
        "2094",
        "0002",
        "0012",
        "0013",
        "0014",
        "5351",
        "1647"
      ];
      if (!type) {
        zhiNengList = zhiNengList.concat(["0022", "0746", "0018"]);
      } else if (type == 2) {
        zhiNengList = ["0022", "0746", "0018"];
      }
      for (let item of departmentList) {
        if (item.type === "oppein") {
          for (let zhiNeng of zhiNengList) {
            if (item.parentIds.includes(zhiNeng)) return zhiNeng;
          }
        }
      }
    }
    return false;
  },
  isOnlyYiGuiDepartment() {
    let departmentList = this.currentUser().attributesList || [];
    let isYiGuiDepartment = false;
    if (departmentList.length) {
      departmentList.forEach(item => {
        if (item.parentIds.includes("0022") && item.type === "oppein") {
          isYiGuiDepartment = true;
        }
      });
    }
    return isYiGuiDepartment;
  },
  isCurrentRole(role) {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == role;
    });
    return admin ? true : false;
  },
  currentUser() {
    let user =
      store.state.currentUser ||
      JSON.parse(sessionStorage.getItem("currentUser"));
    return user;
  }
};

CurrentUser.install = Vue => {
  Vue.prototype.$currentUser = CurrentUser;
};

export default CurrentUser;
