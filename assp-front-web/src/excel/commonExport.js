// 前端导出excel通用方法，用于前后端接口导出
/**
 * 前端excel导出方法
 * @param {Object} data - 导出数据(blob).
 * @param {String} name - excel名称.
 */
const exportExcel = function(data, name) {
  var date = new Date();
  var year = String(date.getFullYear());
  var month = String(date.getMonth() + 1);
  var strDate = String(date.getDate());
  if (month < 10) {
    month = "0" + month;
  }
  if (strDate < 10) {
    strDate = "0" + strDate;
  }
  let time = year + month + strDate;
  const eleLink = document.createElement("a");
  eleLink.download = name + time + ".xlsx";
  eleLink.style.display = "none";
  eleLink.href = URL.createObjectURL(data);
  document.body.appendChild(eleLink);
  eleLink.click();
  document.body.removeChild(eleLink);
};
export default exportExcel;
