export interface NoticeCO {
  /** traceId */
  traceId: string
  /** 消息ID */
  messageId: string
  /** 系统 */
  sysPlatform: string
  /** 模块 */
  sysModule: string
  /** 节点 */
  sysNode: string
  /** 标题 */
  title: string
  /** 内容 */
  content: string
  /** 消息类型 */
  msgType: string
  /** 发送者 */
  sender: string
  /** 发送者ID */
  senderId: string
  /** 接收者 */
  receiver: string
  /** 接收者ID */
  receiverId: string
  /** 客户端ID */
  clientId: string
  /** 业务标签 */
  businessLabel: string
  /** 业务ID */
  businessId: string
  /** 通道 */
  channel: string
  /** 推送结果 */
  pushResult: string
  /** 推送时间 */
  pushDt: string
  /** 推送终端 */
  pushTerminal: string
  /** 推送终端系统 */
  pushTerminalOS: string
  /** 创建时间 */
  createDt: string
  /** 最后更新时间 */
  lastUpdateDt: string
  /** 过期时间 */
  expireDt: string
  /** 离线消息推送生效天数 */
  offlineMsgPushEffectiveDay: number
  /** mc_push_type表的code字段 */
  pushTypeCode: string
}
