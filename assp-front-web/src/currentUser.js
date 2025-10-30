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
  //获取品类
  getCategoryList(categoryList, investmentAdmin) {
    var showCategoryList = [];
    var isAsspAdmin = this.isAsspAdmin();
    var isAsspSysAdmin = this.isAsspSysAdmin();
    var isInvestmentAdmin = this.isInvestmentAdmin();

    var syx = { key: "OP-DJG1", name: "整装大家居" };
    var res = !isAsspAdmin && !isAsspSysAdmin;
    if (investmentAdmin) {
      res = !isAsspAdmin && !isAsspSysAdmin && !isInvestmentAdmin;
    }
    if (res) {
      let allBelongClassify = this.currentUser().allBelongClassify;
      let obj = categoryList.filter(item =>
        allBelongClassify.some(x => item.key.indexOf(x) !== -1)
      );

      if (obj.length > 0) {
        let arr = [...categoryList].filter(x =>
          [...obj].some(y => y.key == x.key)
        );
        showCategoryList = arr;
      }
    } else {
      showCategoryList = categoryList;
    }
    var index = showCategoryList.length;
    var list = showCategoryList.filter(
      item => item.key.indexOf("OP-DJG1") == -1
    );
    if (index != list.length) {
      list.push(syx);
    }
    return { categoryList: list, showCategoryList: categoryList };
  },
  isAsspGroupAdmin() {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "asspGroupAdmin";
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
  isAsspInvestmentMarketClassify() {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "asspInvestmentMarketClassify";
    });
    if (admin) {
      return true;
    }
    return false;
  },

  isInvestmentAdmin() {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "investmentAdmin";
    });
    if (admin) {
      return true;
    }
    return false;
  },

  isAsspSysAdmin() {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "asspSysAdmin";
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
  isDjsListDataAdmin() {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "ASSPinformationcertify";
    });
    if (admin) {
      return true;
    }
    return false;
  },
  isDjGroupAdmin() {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == "ASSPdianjianggroupadmin";
    });
    if (admin) {
      return true;
    }
    return false;
  },
  isCurrentRole(role) {
    let roleList = this.currentUser().authorities || [];
    let admin = roleList.find(item => {
      return item.authority == role;
    });
    return admin ? true : false;
  },
  hasAuthority(role) {
    let roleList = this.currentUser().authorities || [];
    let result = roleList.find(item => {
      return item.authority == role;
    });
    return !!result;
  },
  currentUser() {
    return (
      store.state.currentUser ||
      JSON.parse(sessionStorage.getItem("currentUser"))
    );
  }
};

CurrentUser.install = Vue => {
  Vue.prototype.$currentUser = CurrentUser;
};

export default CurrentUser;
