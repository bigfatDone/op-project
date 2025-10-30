import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

const GET_POINT_RECORD_LIST = ajax().post('/pointscenter/points/record/pageCriteriaQueryNoGroup')
// 积分账号列表
const GET_POINT_ACCOUNT_LIST = ajax().post('/pointscenter/points/account/pageCriteriaQuery')
//积分活动列表
const GET_POINT_ACTIVITY_LIST = ajax().post('/pointscenter/pointsActivity/page')
//积分活动中奖记录
const GET_POINT_ACTIVITY_RECORD_LIST = ajax().post('/pointscenter/pointsActivity/getPointsActivityRecordPage')
//添加活动商品
const ADD_ACTIVITY_COMMODITY = ajax().post('/pointscenter/pointsActivity/addActivityCommodity')
//修改活动商品
const UPDATE_ACTIVITY_COMMODITY = ajax().put('/pointscenter/pointsActivity/activityCommodity/update')
//增加活动商品库存
const ADD_ACTIVITY_COMMODITY_QUANTITY = ajax().put('/pointscenter/pointsActivity/activityCommodity/addQuantity')
//设置为安慰奖
const SETCONSOLATIONPRIZE = ajax().put('/pointscenter//pointsActivity/activityCommodity/:id/setConsolationPrize')
const UPDATESTATUS = ajax().put('/pointscenter//pointsActivity/activityCommodity/:id/updateStatus/:status')
//添加活动
const ADD_POINT_ACTIVITY = ajax().post('/pointscenter/pointsActivity/create')
//修改活动
const UPDATE_POINT_ACTIVITY = ajax().post('/pointscenter/pointsActivity/update')
//图片上传
const IMG_UPLOAD = ajax().post('/pointscenter/pointsActivity/uploadImg')
//积分活动详情
const GET_POINT_ACTIVITY_DETAIL = ajax().get('/pointscenter/pointsActivity/:id/detail')
const SYNC_CMS_COMMODITY = ajax().get('/pointscenter/pointsActivity/syncCmsCommodity')

const ENABLED_POINT_ACTIVITY = ajax().put('/pointscenter/pointsActivity/:id/enabled')
const FORBIDDEN_POINT_ACTIVITY = ajax().put('/pointscenter/pointsActivity/:id/forbidden')

// 规则积分池分页列表
const POINT_ISSUE_RULE_POOL_LIST = ajax().post('/pointscenter/pointsIssueRulePool/page')

// 创建规则积分池
const CREATE_POINT_ISSUE_RULE_POOL = ajax().post('/pointscenter/pointsIssueRulePool/create')

// 修改规则积分池
const UPDATE_POINT_ISSUE_RULE_POOL = ajax().put('/pointscenter/pointsIssueRulePool/update')

// 充值积分
const ADD_SCORE_POINT_ISSUE_RULE_POOL = ajax().put('/pointscenter/pointsIssueRulePool/addScore')

// 删除规则积分池
const DELETE_POINT_ISSUE_RULE_POOL = ajax().delete('/pointscenter/pointsIssueRulePool/:id/delete')

// 规则积分池充值记录
const ADD_SCORE_RECORED_POINT_ISSUE_RULE_POOL = ajax().get('/pointscenter/pointsIssueRulePool/:id/rechargeRecord/list')

export default {
  getPointRecordList(params) {
    return new Promise((resolve, reject) => {
      request(GET_POINT_RECORD_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getPointAccountList(params) {
    return new Promise((resolve, reject) => {
      request(GET_POINT_ACCOUNT_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getPointActivityList(params) {
    return new Promise((resolve, reject) => {
      request(GET_POINT_ACTIVITY_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getPointActivityrRecordList(params) {
    return new Promise((resolve, reject) => {
      request(GET_POINT_ACTIVITY_RECORD_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getPointActivityDetail(id) {
    return new Promise((resolve, reject) => {
      request(GET_POINT_ACTIVITY_DETAIL, {
        id: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addPointActivityCommodity(params) {
    return new Promise((resolve, reject) => {
      request(ADD_ACTIVITY_COMMODITY, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updatePointActivityCommodity(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_ACTIVITY_COMMODITY, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addQuantity(params) {
    return new Promise((resolve, reject) => {
      request(ADD_ACTIVITY_COMMODITY_QUANTITY, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addPointActivity(params) {
    return new Promise((resolve, reject) => {
      request(ADD_POINT_ACTIVITY, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  syncCMSCommodity(id) {
    return new Promise((resolve, reject) => {
      request(SYNC_CMS_COMMODITY, {
        activityId: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updatePointActivity(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_POINT_ACTIVITY, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  imgUpload(params) {
    return new Promise((resolve, reject) => {
      request(IMG_UPLOAD, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  enabledActivity(id) {
    return new Promise((resolve, reject) => {
      request(ENABLED_POINT_ACTIVITY, {
        id: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  forbiddenActivity(id) {
    return new Promise((resolve, reject) => {
      request(FORBIDDEN_POINT_ACTIVITY, {
        id: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  setConsolationPrize(id) {
    return new Promise((resolve, reject) => {
      request(SETCONSOLATIONPRIZE, {
        id: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateStatus(id, status) {
    return new Promise((resolve, reject) => {
      request(UPDATESTATUS, {
        id: id,
        status: status,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  pointsIssueRulePoolList(params) {
    return new Promise((resolve, reject) => {
      request(POINT_ISSUE_RULE_POOL_LIST, {
        ...params,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createPointsIssueRulePool(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_POINT_ISSUE_RULE_POOL, { ...params }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updatePointsIssueRulePool(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_POINT_ISSUE_RULE_POOL, { ...params }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addScorePointsIssueRulePool(params) {
    return new Promise((resolve, reject) => {
      request(ADD_SCORE_POINT_ISSUE_RULE_POOL, { ...params }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deletePointsIssueRulePool(id) {
    return new Promise((resolve, reject) => {
      request(DELETE_POINT_ISSUE_RULE_POOL, { id }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addScoreRecoredPointsIssueRulePool(params) {
    return new Promise((resolve, reject) => {
      request(ADD_SCORE_RECORED_POINT_ISSUE_RULE_POOL, { id: params.id }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
