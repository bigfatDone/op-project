export default {
  methods: {
    formatQuery(param, attrName) {
      if (param && param.querys) {
        param.querys.find(item => {
          if (item.property == attrName) {
            if (item.value) {
              var valList = [];
              if (item.value.indexOf(";") != -1) {
                valList = item.value.split(";");
              } else if (item.value.indexOf("；") != -1) {
                valList = item.value.split("；");
              }
              if (valList.length > 1 && !valList[valList.length - 1]) {
                valList.splice(valList.length - 1, 1);
              }
              if (valList.length > 1) {
                item.value = valList;
                item.operation = "IN";
              }
            }
            return true;
          }
          return false;
        });
      }
      return param;
    }
  }
};
