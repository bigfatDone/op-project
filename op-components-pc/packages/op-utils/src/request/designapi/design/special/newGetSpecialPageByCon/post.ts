import { selfAxios } from '@src/axios/selfAxios'

export interface PostNewGetSpecialPageByConParams {
  id?: string
  platformName?: string
  businessId?: string
  business?: string
  rosterType?: string
  objectType?: string
  orgNo?: string
  rosterValue?: string
  endTime?: string
  /**
   * 创建者名字
   */
  creatorName?: string
  /**
   * 当前登录人ID
   */
  userId?: string
  /**
   * 名单状态（-1:禁用、0:启用、1:失效）
   */
  rosterStatus?: number
  /**
   * 状态（-1:禁用、0:启用、1:失效）
   */
  status?: number
  /**
   * 备注说明
   */
  remarks?: string
  updatorId?: string
  updatorName?: string
  updateDt?: string
  deleted?: number
  /**
   * 主键ID集合
   */
  idList?: string[]
  /**
   * 业务ID集合
   */
  businessIds?: string[]
  /**
   * 统一检查刷新缓存需要两个集合的数据（删除前:designSpecialDTOListBefore，删除后:designSpecialDTOListBefore）
   */
  designSpecialDTOListBefore?: {
    /**
     * 应用名称
     */
    platformName?: string
    /**
     * 业务ID
     */
    business?: string
    /**
     * 名单类型
     */
    rosterType?: string
    /**
     * 对象类型
     */
    objectType?: string
    /**
     * 所属组织
     */
    orgNo?: string
    /**
     * 名单值（为空时：ALL）
     */
    rosterValue?: string
    /**
     * 生效时间
     */
    effectiveTime?: string
    /**
     * 指定开始时间
     */
    specifiedStartTime?: string
    /**
     * 指定结束时间
     */
    specifiedEndTime?: string
    /**
     * 有效期(系统当前时期间+选定期限)
     */
    endTime?: string
    /**
     * 备注
     */
    remarks?: string
    /**
     * 删除标识（0/1）
     */
    deleted?: number
    /**
     * 名单状态（-1:禁用、0:启用、1:失效）
     */
    rosterStatus?: number
    /**
     * 是否继续遍历:true-是,false-否.
     */
    isProcess?: boolean
    /**
     * 结果描述.
     */
    resultDesc?: string
    /**
     * 提示用语
     */
    prompt?: string
  }[]
  designSpecialDTOList?: {
    /**
     * 应用名称
     */
    platformName?: string
    /**
     * 业务ID
     */
    business?: string
    /**
     * 名单类型
     */
    rosterType?: string
    /**
     * 对象类型
     */
    objectType?: string
    /**
     * 所属组织
     */
    orgNo?: string
    /**
     * 名单值（为空时：ALL）
     */
    rosterValue?: string
    /**
     * 生效时间
     */
    effectiveTime?: string
    /**
     * 指定开始时间
     */
    specifiedStartTime?: string
    /**
     * 指定结束时间
     */
    specifiedEndTime?: string
    /**
     * 有效期(系统当前时期间+选定期限)
     */
    endTime?: string
    /**
     * 备注
     */
    remarks?: string
    /**
     * 删除标识（0/1）
     */
    deleted?: number
    /**
     * 名单状态（-1:禁用、0:启用、1:失效）
     */
    rosterStatus?: number
    /**
     * 是否继续遍历:true-是,false-否.
     */
    isProcess?: boolean
    /**
     * 结果描述.
     */
    resultDesc?: string
    /**
     * 提示用语
     */
    prompt?: string
  }[]
  /**
   * 页码
   */
  pageNum?: number
  /**
   * 每页行数
   */
  pageSize?: number
  /**
   * 排序字段
   */
  sidx?: string
  /**
   * 升降序
   */
  sord?: string
  /**
   * 通用模糊查询字段
   */
  searchKeyword?: string
  /**
   * 通用模糊查询字段
   */
  searcheKey?: string
  /**
   * 起始数
   */
  startRow?: number
  /**
   * 结束数
   */
  endRow?: number
  /**
   * 总数
   */
  countSize?: number
  /**
   * 总页数
   */
  countPage?: number
  /**
   * 文件导出使用 id
   */
  exportTime?: string
  oppeinUser?: {
    mainUserId?: string
    id?: string
    name?: string
    account?: string
    picture?: string
    mobile?: string
    weixin?: string
    weixinQrcode?: string
    email?: string
    qq?: string
    address?: string
    orgId?: string
    orgNo?: string
    orgName?: string
    shopId?: string
    shopName?: string
    shopNo?: string
    region?: string
    token?: string
    innerTel?: string
    outerTel?: string
    /**
     * 「已废弃」
     * 「已废弃」
     */
    globalId?: string
    /**
     * 「已废弃」
     * 「已废弃」
     */
    mtdsUserId?: string
    /**
     * 「已废弃」
     * 「已废弃」
     */
    userName?: string
    /**
     * 「已废弃」
     * 「已废弃」
     */
    password?: string
    /**
     * 「已废弃」
     * 「已废弃」
     */
    marketId?: string
    /**
     * 「已废弃」
     * 「已废弃」
     */
    marketNo?: string
    /**
     * 「已废弃」
     * 「已废弃」
     */
    marketName?: string
    /**
     * 「已废弃」
     * 「已废弃」
     */
    shopCode?: string
    brandCategorys?: {
      brandCode?: string
      brandName?: string
      categoryCode?: string
      categoryName?: string
    }[]
    departments?: {
      departmentId?: string
      departmentParentId?: string
      departmentName?: string
      departmentNo?: string
      departmentType?: string
      orgType?: string
    }[]
    positions?: {
      positionId?: string
      positionName?: string
      positionType?: string
    }[]
    roles?: {
      roleId?: string
      roleCode?: string
      roleName?: string
      systemCode?: string
    }[]
  }
  conscope?: string
  /**
   * id字符串数组
   */
  ids?: string
  /**
   * 品牌品类权限code
   */
  brandCatoryPermissionCodes?: string
  rowsize?: number
  pageno?: number
}

export interface PostNewGetSpecialPageByConResponse {
  data?: {
    records?: {
      /**
       * 主键
       */
      id?: string
      /**
       * 应用名称
       */
      platformName?: string
      /**
       * 业务ID
       */
      business?: string
      /**
       * 名单类型
       */
      rosterType?: string
      /**
       * 对象类型
       */
      objectType?: string
      /**
       * 所属组织
       */
      orgNo?: string
      /**
       * 名单值（为空时：ALL）
       */
      rosterValue?: string
      /**
       * 生效时间
       */
      effectiveTime?: string
      /**
       * 指定开始时间
       */
      specifiedStartTime?: string
      /**
       * 指定结束时间
       */
      specifiedEndTime?: string
      /**
       * 有效期(系统当前时期间+选定期限)
       */
      endTime?: string
      /**
       * 备注
       */
      remarks?: string
      /**
       * 删除标识（0/1）
       */
      deleted?: number
      /**
       * 名单状态（-1:禁用、0:启用、1:失效）
       */
      rosterStatus?: number
      /**
       * 创建人id
       */
      creatorId?: string
      /**
       * 创建人名称
       */
      creatorName?: string
      /**
       * 创建时间
       */
      createDt?: string
      /**
       * 最后修改人id
       */
      updatorId?: string
      /**
       * 最后修改人名称
       */
      updatorName?: string
      /**
       * 最后修改时间
       */
      updateDt?: string
    }[]
    total?: number
    size?: number
    current?: number
  }
  status?: boolean
  message?: string
  code?: string
  tid?: string
  debug?: {}
}

/**
 * 分页查询 特殊名单
 */
export async function postNewGetSpecialPageByCon(params: PostNewGetSpecialPageByConParams) {
  const { data } = await selfAxios.post<PostNewGetSpecialPageByConResponse>(`/designapi/design/special/newGetSpecialPageByCon`, params, { _cache: true })
  return data?.data
}
