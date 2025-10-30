import {db} from "./db";
import {__GET} from "../service/request";

export function useRegionDexie() {
   async function setBatchRegionData(data=[]) {
    try {
      // 创建一个批量操作
      return db.regionList.bulkPut(data)
        .then(() => {
          console.log('数据插入成功');
        })
        .catch((error) => {
          console.error('数据插入失败:', error);
          return []
        });
    } catch (e) {
      console.log(e)
      return []
    }
  }

  function requestData(regionPid) {
    return __GET("/ucenterapi/anonymous/internal/region/getRegionListByPidToAnonymous", { regionPid })
      .then(res => (res.data || []))
      .catch(() => [])
  }

  function queryByPid(regionPid) {
    const collection = db.regionList.where('pid').equalsIgnoreCase(regionPid);
    return collection.toArray()
  }
  function getListByPid(regionPid) {
    return  queryByPid(regionPid).then(async (list) => {
      if(!list || !list.length) {
        const data = await requestData(regionPid)
        await setBatchRegionData(data)
        return queryByPid(regionPid)
      }
      return list
    })
  }
  return {
    setBatchRegionData,
    getListByPid
  }
}
