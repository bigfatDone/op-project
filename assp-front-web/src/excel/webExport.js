// 纯前端导出excel方法
// 已应用于：/serviceConfigurationManagement，/consumerSalesServiceList/all
import XLSX from "xlsx-js-style";
/**
 * 前端excel导出方法
 * @param {Array} data - 导出数据(树形结构).
 * @param {Array} headLists - 表头.
 * @param {String} name - excel名称.
 */
const exportToExcel = (data, headLists, name) => {
  let headObj = {
    v: "",
    t: "s",
    s: {
      font: {
        bold: true,
        sz: 14,
        name: "宋体"
      },
      alignment: {
        vertical: "center", // 垂直居中
        horizontal: "center"
      },
      // border 边框属性
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" }
      },
      fill: {
        fgColor: { rgb: "6D3D3D3" }
      }
    }
  };
  let excelData = [[]];
  let list = [];
  let cols = [];
  headLists.forEach((list, index) => {
    headObj.v = list.name;
    let obj = JSON.parse(JSON.stringify(headObj));
    excelData[0].push(obj);
    cols.push({ wch: 40 });
  });
  let keyList = [];
  headLists.forEach(item => {
    keyList.push(item.key);
  });
  data.map((val, index) => {
    list[index] = [];
    headLists.forEach(item => {
      list[index].push(val[item.key]);
    });
  });
  excelData = excelData.concat(list);
  const worksheet = XLSX.utils.aoa_to_sheet(excelData);
  worksheet["!cols"] = cols;
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
  XLSX.writeFile(workbook, name + ".xlsx");
};

export default exportToExcel;
