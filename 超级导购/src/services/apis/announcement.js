import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 分页查询公告 (assp通知公告)
export const getMyBulletin = ajax().get('/cms/kn/info/bulletin/getMyBulletin')
//淘汰通知
export const getMyBulletinPost = ajax().post('/cms/kn/info/bulletin/getMyBulletinPost')
// 公告已读
export const readBulletin = ajax()
  .setHeaders({
    'Content-Type': 'application/x-www-form-urlencoded'
  })
  .post('/cms/kn/info/bulletin/readBulletin')
// 公告详情
export const detail = ajax().get('/cms/kn/info/bulletin/getDetail')

// 消息提醒
// 我的消息列表
// export const msgList = ajax().post('/msgcenter/message/1497731900163227648/pageFind')
export const msgList = ajax().post('/msgcenter/message/pageFind')
export const msgRead = ajax().put('/msgcenter/msgNotice/read')

// 获取我得未读公告列表
// export const getUnreadBulletin = ajax().get('/cms/kn/info/bulletin/getUnreadBulletin')
export const getUnreadBulletin = ajax().post('/cms/kn/info/bulletin/getHomeBulletinList')
// 未读消息数量
export const getNewMessageCountByCondition = ajax().post('/msgcenter/message/{receiverId}/getNewMessageCountByCondition')
