import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request/index'
const ajax = config => new Ajax(config)
export default {
  getlistJson(data, cb) {
    // if (data.requestType == 'POST' || data.dsType == 'dataSource') {
    //   if (data.queryUrl.indexOf('${portal}') > -1) {
    //     req.post(data.queryUrl, data.pageBean).then(response => {
    //       cb(response);
    //     });
    //   } else {
    //     let params = {};
    //     params[data.pageKey] = data.pageBean.pageBean.page;
    //     params[data.pageSizeKey] = data.pageBean.pageBean.pageSize;
    //     if (data.pageBean.querys && data.pageBean.querys.length > 0) {
    //       data.pageBean.querys.forEach(item => {
    //         params[item.property] = item.value;
    //       });
    //     }
    //     req.post(data.queryUrl, params).then(response => {
    //       cb(response);
    //     });
    //   }
    // }
    // if (data.requestType === 'GET') {
    //   req.get(data.queryUrl).then(response => {
    //     cb(response);
    //   });
    // }
  },
  getTreeData(data, cb) {
    // if (data.requestType == 'GET') {
    //   req.get(data.url).then(response => {
    //     cb(response);
    //   });
    // }
  },
}
