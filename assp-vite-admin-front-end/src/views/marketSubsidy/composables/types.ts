/**
 * @description: 事业线 + 业务类型 + 年份 + 项目类型 + 流程配置ID
 */
export interface FlowRelativeSelection {
  /**
   * 事业线
   */
  businessOnlineId: string
  /**
   * 补贴类型
   */
  businessType: number | undefined
  /**
   * 年份
   */
  year: string
  /**
   * 项目类型
   */
  projectType: string[]
  /**
   * 品类融合对应的流程配置ID
   */
  bpmConfId: string
  /**
   * 流程模型key，只有2024年品类融合的时候才会用到
   */
  modelKey?: string[]
}
