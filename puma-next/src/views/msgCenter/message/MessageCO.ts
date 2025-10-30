export interface MessageCO {
  /** traceId */
  traceId: string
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
  /** 发送人 */
  sender: string
  /** 发送人ID */
  senderId: string
  /** 接收人 */
  receiver: string
  /** 接收人ID */
  receiverId: string
  /** 业务标签 */
  businessLabel: string
  /** 业务标签名称 */
  businessLabelName: string
  /** 业务ID */
  businessId: string
  /** 消息状态 */
  msgStatus: string
  /** 消息状态名称 */
  msgStatusName: string
  /** 紧急程度 */
  msgUrgencyLevel: string
  /** 紧急程度名称 */
  msgUrgencyLevelName: string
  /** 消息类型 */
  msgType: string
  /** 消息类型名称 */
  msgTypeName: string
  /** 优先级 */
  priority: number
  /** 创建时间 */
  createDt: number
  /** 最后更新时间 */
  lastUpdateDt: number
  /** 过期时间 */
  expireDt: number
  /** 新消息保存有效期天数 */
  newMsgSaveEffectiveDay: number
  /** 用户业务类型 */
  userBizType: string
}
