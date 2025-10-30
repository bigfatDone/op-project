import { selfAxios } from '@src/axios/selfAxios'
export interface GetGetOrgMarketExtendCompositeDataListByFictitiousShopIdParams {
  /**
   * 虚拟门店ID
   */
  fictitiousShopId: string | number
  /**
   * 品牌
   */
  shopBrand: string | number
  /**
   * 品类
   */
  shopCategory: string | number
}

export interface GetGetOrgMarketExtendCompositeDataListByFictitiousShopIdResponse {
  data?: {
    /**
     * 商场拓展组合信息
     */
    orgMarketExtendCompositeDataId?: string
    /**
     * 属性id数组
     * 「已废弃」
     */
    orgMarketExtendCompositeDataAttributeIds?: string
    /**
     * 属性NAME数组
     * 「已废弃」
     */
    orgMarketExtendCompositeDataAttributeNames?: string
    /**
     * K3码
     */
    orgMarketExtendCompositeDataK3Code?: string
    /**
     * K3码 名称
     */
    orgMarketExtendCompositeDataK3Name?: string
    /**
     * 结算系数
     */
    orgMarketExtendCompositeDataCoefficient?: number
    /**
     * 审价线别
     */
    orgMarketExtendCompositeDataSmallClassify?: string
    /**
     * 内务线别
     */
    orgMarketExtendCompositeDataInteriorClassify?: string
    /**
     * 传单权限状态，0为关闭，1为启用
     */
    orgMarketExtendCompositeDataSendOrderStatus?: number
    /**
     * 是否禁用状态标识，0为启用, 1为禁用, 2淘汰
     */
    orgMarketExtendCompositeDataForbiddenStatus?: number
    /**
     * //对应的渠道信息
     */
    channelCode?: string
    /**
     * 渠道名称
     */
    channelCodeName?: string
    /**
     * 财务渠道编码
     */
    financialCode?: string
    /**
     * 财务渠道名称
     */
    financialCodeName?: string
    /**
     * 渠道编码名称
     * 「已废弃」
     */
    channelName?: string
    /**
     * 财务渠道名称
     * 「已废弃」
     */
    financialName?: string
    /**
     * 商场id
     */
    departmentId?: string
    /**
     * 销售品类审价线别
     */
    appraisalLineCode?: string
    /**
     * 销售品类
     */
    saleCategoryName?: string
    /**
     * 是否代销
     */
    consignment?: boolean
    /**
     * 附属信息
     */
    orgBrandId?: string
    /**
     * 经营权ID
     */
    orgMarketManageRightId?: string
    /**
     * 经营权编码
     */
    orgMarketManageRightCode?: string
    /**
     * 品牌编号
     */
    orgBrand?: string
    /**
     * 品牌编号 名称
     */
    orgBrandName?: string
    /**
     * 品类编号
     */
    orgCategory?: string
    /**
     * 品类编号 名称
     */
    orgCategoryName?: string
    /**
     * 市场级别
     */
    orgMarketRank?: string
    /**
     * 所属线别ID
     */
    orgBelongClassifyId?: string
    /**
     * 所属线别名称
     */
    orgBelongClassifyName?: string
    /**
     * 所属线别 关联OA部门ID
     */
    orgBelongDepartmentId?: string
    /**
     * 所属线别 关联OA部门名称
     */
    orgBelongDepartmentName?: string
    /**
     * 所属线别经销部ID
     */
    orgBelongClassifySalesId?: string
    /**
     * 所属线别经销部名称
     */
    orgBelongClassifySalesName?: string
    /**
     * 所属线别经销部 关联OA部门ID
     */
    orgDistributionDeptId?: string
    /**
     * 所属线别经销部 关联OA部门名称
     */
    orgDistributionDeptName?: string
    /**
     * 所属营销线标识
     */
    orgBelongMarketClassify?: string
    /**
     * 所属营销线名称
     */
    orgBelongMarketClassifyName?: string
    /**
     * 传单余额校验规则是否生效：0否，1是
     */
    orgBalanceRule?: number
    /**
     * 传单映射关系校验规则是否生效：0否，1是
     */
    orgLeafletMappingRule?: number
    /**
     * 产品类别
     */
    orgProductCategory?: string
    /**
     * 产品渠道
     */
    orgProductChannel?: string
    /**
     * 促销类型
     */
    orgPromotionType?: string
    /**
     * 订单来源
     */
    orgOrderSource?: string
    /**
     * 设计来源类型
     */
    orgDesignSourceType?: string
    /**
     * 客户类型
     */
    orgCustomerType?: string
    /**
     * 客户类型
     */
    orgRockServiceModeType?: string
    /**
     * 是否禁用状态标识，0为启用, 1为禁用, 2淘汰
     */
    orgForbiddenStatus?: number
    /**
     * 商场拓展信息ID
     * 「已废弃」
     */
    orgMarketExtendId?: string
    /**
     * 法人名称
     */
    orgLegalPersonName?: string
    /**
     * 法人身份证
     */
    orgLegalPersonIdcard?: string
    /**
     * 法人性别
     * 「已废弃」
     */
    orgLegalPersonSex?: string
    /**
     * 法人通讯地址
     * 「已废弃」
     */
    orgLegalPersonAddress?: string
    /**
     * 法人QQ
     * 「已废弃」
     */
    orgLegalPersonQq?: string
    /**
     * 法人电话
     */
    orgLegalPersonTel?: string
    /**
     * 法人所在行政区划
     */
    orgLegalPersonRegion?: string
    /**
     * 法人所在行政区划名称
     */
    orgLegalPersonRegionName?: string
    /**
     * 商场管理员 用户ID
     */
    orgStoreAdminId?: string
    /**
     * 商场管理员 用户账号
     */
    orgStoreAdminAccount?: string
    /**
     * 商场管理员 用户名称
     */
    orgStoreAdminName?: string
    /**
     * 加盟日期
     */
    orgJoinDate?: string
    /**
     * 加盟类型
     */
    orgJoinType?: string
    /**
     * 商场ID
     */
    orgId?: string
    /**
     * 商场名称
     */
    orgName?: string
    /**
     * 商场简称
     */
    orgSimpleName?: string
    /**
     * 商场编号
     */
    orgNo?: string
    /**
     * 商场传真号码
     */
    orgFax?: string
    /**
     * 商场邮政编码
     */
    orgZipcode?: string
    /**
     * 商场电话号码
     */
    orgTel?: string
    /**
     * 商场通讯地址
     */
    orgPostalAddress?: string
    /**
     * 商场所在行政区划
     */
    orgRegion?: string
    /**
     * 商场所在行政区划路径名称
     */
    orgRegionPidsName?: string
    /**
     * 商场所在详细地址
     */
    orgAddress?: string
    /**
     * 商场备注
     */
    orgRemarks?: string
    /**
     * 商场经销商类型
     */
    orgAgentType?: string
    /**
     * 商场经销商类型名称
     */
    orgAgentTypeName?: string
    /**
     * 商场经销商编码
     */
    orgAgentCode?: string
    /**
     * 商场是否测试数据（默认：0正常，1测试）
     */
    orgIsDataType?: number
    /**
     * 商场是否淘汰商场（默认：0正常，1淘汰）
     */
    orgIsValidAgent?: number
    /**
     * 经销商性质
     */
    orgAgentNature?: string
  }
  status?: boolean
  message?: string
  code?: string
  tid?: string
  debug?: {}
}

/**
 * getOrgMarketExtendCompositeDataByFictitiousShopId
 */
export async function getGetOrgMarketExtendCompositeDataListByFictitiousShopId(params: GetGetOrgMarketExtendCompositeDataListByFictitiousShopIdParams) {
  const { data } = await selfAxios.get<GetGetOrgMarketExtendCompositeDataListByFictitiousShopIdResponse>(
    `/ucenterapi/internal/business/getOrgMarketExtendCompositeDataListByFictitiousShopId`,
    { params: params }
  )
  return data?.data
}
