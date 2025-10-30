var utils = {
  // 深拷贝
  deepClone(obj) {
    var objClone = Array.isArray(obj) ? [] : {};
    if (obj && typeof obj === "object") {
      for (let key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          if (obj[key] && typeof obj[key] === "object") {
            objClone[key] = this.deepClone(obj[key]);
          } else {
            objClone[key] = obj[key];
          }
        }
      }
    }
    return objClone;
  },
  isEmpty: value => {
    if (value === null || value === undefined || value === "") {
      return true;
    } else if (value.constructor == Object) {
      return Object.keys(value).length == 0;
    } else if (value.constructor == Array) {
      return value.length == 0;
    }
    return false;
  },
  // 平铺结构转嵌套结构
  tile2nest: (array, key, pKey, childrenKey) => {
    if (!array || array.constructor !== Array) {
      return array;
    }
    // 复制一份，避免修改原始数组
    let ary = [...array];
    key = key || "id";
    pKey = pKey || "parentId";
    childrenKey = childrenKey || "children";
    // 定义一个待移除数组
    let ary2remove = [];
    ary.map(item => {
      if (item[key] !== item[pKey]) {
        // 找父节点
        let p = ary.filter(c => c[key] === item[pKey]);
        if (p && p.length == 1) {
          p[0].children = p[0].children || [];
          // 将子节点放到父节点中
          p[0].children.push(item);
          ary2remove.push(item[key]);
        }
      }
    });
    // 遍历移除待删除对象
    ary2remove.map(item => {
      ary = ary.filter(c => c[key] !== item);
    });
    return ary;
  },
  //获取日期区间内的日期
  getDateList(start_time, end_time) {
    var bd = new Date(start_time),
      be = new Date(end_time);
    var bd_time = bd.getTime(),
      be_time = be.getTime(),
      time_diff = be_time - bd_time;
    var d_arr = [];
    for (var i = 0; i <= time_diff; i += 86400000) {
      var ds = new Date(bd_time + i);
      d_arr.push(
        ds.getFullYear() + "-" + (ds.getMonth() + 1) + "-" + ds.getDate()
      );
    }
    return d_arr;
  }
};
export default utils;
