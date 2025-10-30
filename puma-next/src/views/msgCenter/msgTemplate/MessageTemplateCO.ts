export interface MessageTemplateCO {
  /** @author kevin  @date 2018/9/20 21:32 /@JsonInclude(JsonInclude.Include.NON_NULL)public class MessageTemplateCO extends ClientObject {    private String id;    /     系統 */
  sysPlatform: string
  /** 模块 */
  sysModule: string
  /** 节点 */
  sysNode: string
  /** 标题 */
  title: string
  /** 内容 */
  content: string
  /** 业务标签 */
  businessLabel: string
  /** 渠道 */
  channels: string
  /** 推送延迟类型 */
  msgDelayType: string
  /** 计划推送时间 */
  planPushDt: string
  /** 优先级 */
  priority: number
  /** 描述 */
  description: string
  /** 创建人 */
  creator: string
  /** 创建人ID */
  creatorId: string
  /** 创建时间 */
  createDt: string
  /** 最后修改人 */
  lastUpdator: string
  /** 最后修改人ID */
  lastUpdatorId: string
  /** 最后修改时间 */
  lastUpdateDt: string
  /** 定时表达式 */
  cron: string
  /** 离线消息推送有效天数 */
  offlineMsgPushEffectiveDay: number
  /** 新消息保存有效天数 */
  newMsgSaveEffectiveDay: number
  /** 定时时间点 */
  timing: string
  /** 定时时间段 */
  timingPeriod: string
  /** 渠道的推送方法 */
  pushType: string
  /** 公众号模板 */
  officialAccountTemplate: string
  /** 阈值 */
  threshold: number
}
