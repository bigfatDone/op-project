export interface ClientRegisterCO {
  /** 主键id */
  id: string
  /** 用户id */
  userId: string
  /** 用户名 */
  userName: string
  /** 手机号 */
  phone: string
  /** 终端 */
  terminal: string
  /** 终端系统 */
  terminalOS: string
  /** 终端系统版本 */
  terminalOSVersion: string
  /** 客户端id */
  clientId: string
  /** 客户端别名 */
  clientAlias: string
  /** 创建时间 */
  createDt: string
  /** 最后修改时间 */
  lastUpdateDt: string
}
