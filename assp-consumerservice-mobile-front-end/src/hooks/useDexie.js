import {db} from "./db";
import {__POST} from "../service/request";

export function useDexie() {
   async function setRegionListData(data=[]) {
    try {
      // 创建一个批量操作
      db.regionList.bulkPut(data)
        .then(() => {
          console.log('数据插入成功');
        })
        .catch((error) => {
          console.error('数据插入失败:', error);
        });
    } catch (e) {
      console.log(e)
    }
  }
  function arrayToTree(arr, pid = "0") {
    let result = {};
    const nodeMap = {};

    // 首先，根据 pid 属性将数组中的每个元素分类到其对应的节点
    arr.forEach(item => {
      nodeMap[item.pid] = {
        ...item,
        children: []
      };
    });
    // 然后，根据 pid 属性将每个元素添加到其对应的父节点下
    arr.forEach(item => {
      const parent = nodeMap[item.pid];
      if (parent) {
        item.label = item.name
        item.value = item.code
        if (!Array.isArray(item.children)) {
          item.children = []
        }
        parent.children.push(item);
      }
    });

    for (const nodeMapKey in nodeMap) {
      if(nodeMapKey > 0) {
        result[nodeMapKey] = nodeMap[nodeMapKey].children
      }
    }
    return result
  }

  async function fetchRegionList() {
    const list = await getList()
    if(!Object.keys(list).length) {
      const data = await requestData()
      if(data) {
        await setRegionListData(data)
      }
    }
    return list || await getList()
  }

  function requestData() {
    return __POST('/ucenterapi/internal/region/getRegionListByConToPost', {"regionCountryId":"1"})
      .then(res => (res.data || []))
      .catch(() => [])
  }

  function getList() {
    return db.regionList.toArray()
      .then((data) => {
        return arrayToTree(data, "1")
      })
      .catch( (error) => {
        console.error('查询数据失败:', error);
        return fetchRegionList()
      });
  }
  return {
    setRegionListData,
    getList,
    fetchRegionList
  }
}
