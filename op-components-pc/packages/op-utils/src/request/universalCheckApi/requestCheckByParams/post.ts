import { selfAxios } from '@src/axios/selfAxios'
export interface PostRequestCheckByParamsParams {
  /**
   * 检查项集合
   */
  checkTypes?: string
  /**
   * 规则模板集合
   */
  requiredRuleModels?: string
  /**
   * 规则集合
   */
  requiredRules?: string
  /**
   * 检查数据
   */
  checkDatas?: {}
  /**
   * 检查参数
   */
  params?: string
}

export interface PostRequestCheckByParamsResponse {
  /**
   * 响应状态，true为正常，false为异常
   */
  status?: boolean
  /**
   * 响应消息
   */
  message?: string
  /**
   * 响应状态码
   */
  code?: string
  /**
   * Trace ID
   */
  tid?: string
  /**
   * 异常全量信息
   */
  debug?: {}
  data?: {
    /**
     * 批次号
     */
    batchNo?: string
    /**
     * 任务ID集合
     */
    taskIds?: string
    /**
     * 任务信息集合
     */
    taskInfoVOList?: {
      /**
       * 主键ID
       */
      id?: number
      /**
       * 任务名称
       */
      taskName?: string
      /**
       * 任务开始时间
       */
      startTime?: string
      /**
       * 任务结束时间
       */
      endTime?: string
      /**
       * 状态
       */
      status?: number
      /**
       * 状态说明
       */
      statusDesc?: string
      /**
       * 任务检查类型
       */
      taskType?: number
      /**
       * 批次号
       */
      batchNo?: number
      /**
       * 回执凭证号码
       */
      receiptNo?: string
      /**
       * 创建人ID
       */
      creatorId?: string
      /**
       * 创建人账号
       */
      creatorAccount?: string
      /**
       * 创建人
       */
      creator?: string
      /**
       * 创建时间
       */
      createDt?: string
      /**
       * 操作者信息
       */
      operatorDTO?: {
        /**
         * 用户ID
         */
        userId?: string
        /**
         * 用户账号
         */
        account?: string
        /**
         * 用户名
         */
        userName?: string
        /**
         * 组织ID
         */
        deparmentId?: string
        /**
         * 所属组织编码
         */
        departmentNo?: string
      }
      /**
       * 任务结果
       */
      taskResultVO?: {
        /**
         * 主键ID
         */
        id?: number
        /**
         * 任务ID
         */
        taskId?: number
        /**
         * 任务开始时间
         */
        startTime?: string
        /**
         * 任务结束时间
         */
        endTime?: string
        /**
         * 状态
         */
        status?: number
        /**
         * 结果
         */
        result?: string
        /**
         * 结果说明
         */
        resultDesc?: string
        /**
         * 创建人ID
         */
        creatorId?: string
        /**
         * 创建人
         */
        creator?: string
        /**
         * 创建时间
         */
        createDt?: string
        /**
         * 结果说明
         */
        statusDesc?: string
      }
      /**
       * 检查结果
       */
      checkDataResultVO?: {
        id?: number
        /**
         * 检查数据ID
         */
        checkDataId?: number
        /**
         * objectId
         */
        objectId?: string
        /**
         * 任务ID
         */
        taskId?: number
        /**
         * 开始时间
         */
        startTime?: string
        /**
         * 结束时间
         */
        endTime?: string
        /**
         * 状态
         */
        status?: number
        /**
         * 结果
         */
        result?: string
        /**
         * 结果说明
         */
        resultDesc: string
        /**
         * 额外结果
         */
        extraResult?: string
        /**
         * 检查项
         */
        checkTypeId?: number
        /**
         * 结果级别（ 0通过 1提示 2告警 3不通过 4异常 5错误）
         */
        resultLevel?: number
        /**
         * 创建人ID
         */
        creatorId?: string
        /**
         * 创建人
         */
        creator?: string
        /**
         * 创建时间
         */
        createDt?: string
      }
      /**
       * 检查详情结果
       */
      checkDataDetailResultVOList?: {
        id?: number
        /**
         * 任务ID
         */
        taskId?: number
        /**
         * 结果
         */
        result?: string
        /**
         * 结果说明
         */
        resultDesc?: string
        /**
         * 开始时间
         */
        startTime?: string
        /**
         * 结束时间
         */
        endTime?: string
        /**
         * 检查数据详情ID
         */
        checkDataDetailId?: number
        /**
         * 检查数据ID
         */
        checkDataId?: number
        /**
         * 检查阶段ID
         */
        checkStageId?: number
        /**
         * 检查项ID
         */
        checkTypeId?: number
        /**
         * 规则ID
         */
        ruleId?: number
        /**
         * 结果级别
         */
        resultLevel?: number
        /**
         * 关键词键值对
         */
        keywordConfigKeyValuePairs?: {
          key?: {}
        }
        /**
         * 创建人ID
         */
        creatorId?: string
        /**
         * 创建人
         */
        creator?: string
        /**
         * 创建时间
         */
        createDt?: string
        /**
         * 实例ID
         */
        pid?: string
        /**
         * 父ID
         */
        parentId?: number
        /**
         * 父ID路径
         */
        parentIds?: string
        /**
         * 资源ID
         */
        resourceId?: string
        /**
         * 名称
         */
        name?: string
      }[]
    }[]
  }
}

/**
 * 请求检查(用于字符串传参)
 */
export async function postRequestCheckByParams(params: PostRequestCheckByParamsParams) {
  const { data } = await selfAxios.post<PostRequestCheckByParamsResponse>(`/unifiedcheck/universalCheckApi/requestCheckByParams`, params)
  return data?.data
}
