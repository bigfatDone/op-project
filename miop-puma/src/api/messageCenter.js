import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

const GET_MESSAGE_LIST = ajax().post('/msgcenter/message/pageFind')
const GET_NOTICE_LIST = ajax().post('/msgcenter/notice/pageFind')
const GET_SMS_NOTICE_LIST = ajax().post('/msgcenter/notice/pageSmsNotice')
const GET_ONLINE_CLIENT_LIST = ajax().post('/msgcenter/app/register/pageFind')
const GET_MESSAGE_TEMPLATE_LIST = ajax().post('/msgcenter/messageTemplate/pageFindByCriteria')
const GET_MESSAGE_TEMPLATE = ajax().get('/msgcenter/messageTemplate/:id/get')
const GET_FETCH_PUSH_TYPE_DATA = ajax().post('/msgcenter/push/type/fetchPushTypeData')
const MODIFY_MESSAGE_TEMPLATE = ajax().put('/msgcenter/messageTemplate/modify')
const ADD_MESSAGE_TEMPLATE = ajax().post('/msgcenter/messageTemplate/create')
const DELETE_MESSAGE_TEMPLATE = ajax().delete('/msgcenter/messageTemplate/delete')

export default {
  getMessageTemplateList(params) {
    return new Promise((resolve, reject) => {
      request(GET_MESSAGE_TEMPLATE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getMessageList(params) {
    return new Promise((resolve, reject) => {
      request(GET_MESSAGE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getNoticeList(params) {
    return new Promise((resolve, reject) => {
      request(GET_NOTICE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getSmsNoticeList(params) {
    return new Promise((resolve, reject) => {
      request(GET_SMS_NOTICE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getOnlineClientList(params) {
    return new Promise((resolve, reject) => {
      request(GET_ONLINE_CLIENT_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getMessageTemplate(params) {
    return new Promise((resolve, reject) => {
      request(GET_MESSAGE_TEMPLATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFetchPushTypeData(params) {
    return new Promise((resolve, reject) => {
      request(GET_FETCH_PUSH_TYPE_DATA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyMessageTemplate(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_MESSAGE_TEMPLATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addMessageTemplate(params) {
    return new Promise((resolve, reject) => {
      request(ADD_MESSAGE_TEMPLATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deleteMessageTemplate(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_MESSAGE_TEMPLATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
