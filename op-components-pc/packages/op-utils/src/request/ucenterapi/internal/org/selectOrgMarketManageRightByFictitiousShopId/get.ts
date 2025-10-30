import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'

interface ReqSelectOrgMarketManageRightByFictitiousShopIdParams {
  /** 虚拟门店ID */
  fictitiousShopId: string
  brand: string
  category: string
}
interface ReqSelectOrgMarketManageRightByFictitiousShopIdRes {
  /** 非必须 经营权ID	 */
  orgMarketManageRightId: string
  /** 非必须 经营权编码	 */
  orgMarketManageRightCode: string
  /** 非必须 商场ID	 */
  orgId: string
  /** 非必须 招商区域ID	 */
  orgMarketManageAreaId: string
  /** 非必须 招商区域编码	 */
  orgMarketManageAreaCode: string
  /** 非必须 招商区域名称	 */
  orgMarketManageAreaName: string
  /** 非必须 招商区域市场级别	 */
  orgMarketRank: string
  /** 非必须 招商区域市场级别名称	 */
  orgMarketRankName: string
  /** 非必须 K3码	 */
  orgK3Code: string
  /** 非必须 K3码 名称	 */
  orgK3Name: string
  /** 非必须 所属线别ID	 */
  orgBelongClassifyId: string
  /** 非必须 所属线别名称	 */
  orgBelongClassifyName: string
  /** 非必须 所属线别 关联OA部门ID	 */
  orgBelongDepartmentId: string
  /** 非必须 所属线别 关联OA部门名称	 */
  orgBelongDepartmentName: string
  /** 非必须 所属线别 经销部ID	 */
  orgBelongClassifySalesId: string
  /** 非必须 所属线别 经销部名称	 */
  orgBelongClassifySalesName: string
  /** 非必须 所属线别 经销部 关联OA部门ID	 */
  orgDistributionDeptId: string
  /** 非必须 所属线别 经销部 关联OA部门名称	 */
  orgDistributionDeptName: string
  /** 非必须 所属营销线标识	 */
  orgBelongMarketClassify: string
  /** 非必须 所属营销线名称	 */
  orgBelongMarketClassifyName: string
  /** 非必须 经营业务状态标识 0: 为启用, 1: 为拟淘汰, 2: 为淘汰	 */
  orgForbiddenStatus: number
  /** 非必须 加盟日期 */
  orgJoinDate: number
  /** 非必须 加盟类型	 */
  orgJoinType: string
  /** 非必须 加盟类型名称	 */
  orgJoinTypeName: string
  /** 非必须 经营权详情列表 */
  orgRightDetailList: {
    /** 非必须 经营权详情ID	 */
    orgMarketManageRightDetailId: string
    /** 非必须 商场ID	 */
    orgId: string
    /** 非必须 经营权ID	 */
    orgMarketManageRightId: string
    /** 非必须 经营权编码	 */
    orgMarketManageRightCode: string
    /** 非必须 品牌	 */
    orgBrand: string
    /** 非必须 品牌名称	 */
    orgBrandName: string
    /** 非必须 品类	 */
    orgCategory: string
    /** 非必须 品类名称	 */
    orgCategoryName: string
    /** 非必须 招商渠道编码	 */
    orgChannelCode: string
    /** 非必须 招商渠道编码 名称	 */
    orgChannelName: string
    /** 非必须 所属营销线标识	 */
    orgBelongMarketClassify: string
    /** 非必须 所属营销线名称	 */
    orgBelongMarketClassifyName: string
    /** 非必须 产品类别	 */
    orgProductCategory: string
    /** 非必须 产品渠道	 */
    orgProductChannel: string
    /** 非必须 促销类型	 */
    orgPromotionType: string
    /** 非必须 订单来源	 */
    orgOrderSourceType: string
    /** 非必须 设计来源类型	 */
    orgDesignSourceType: string
    /** 非必须 客户类型	 */
    orgCustomerType: string
    /** 非必须 岩板服务模式	 */
    orgRockServiceModeType: string
    /** 非必须 结算价系数	 */
    orgCoefficient: string
    /** 非必须 审价线别	 */
    orgSmallClassify: string
    /** 非必须 内务线别	 */
    orgInteriorClassify: string
    /** 非必须 传单余额校验规则是否生效：0否，1是	 */
    orgBalanceRule: number
    /** 非必须 传单权限状态标识, 0: 为关闭, 默认 1: 为启用	 */
    orgSendOrderStatus: number
    /** 非必须 经营业务状态标识 0: 为启用, 1: 为拟淘汰, 2: 为淘汰 */
    orgForbiddenStatus: number
  }[]
}
/**
 * 根据 虚拟门店ID、品牌、品类 获取商场代理经营权信息列表
 * @param params
 * @returns
 */
export const reqSelectOrgMarketManageRightByFictitiousShopId = async (params: ReqSelectOrgMarketManageRightByFictitiousShopIdParams) => {
  const {
    data: { data }
  } = await selfAxios.get<OpResponseType<ReqSelectOrgMarketManageRightByFictitiousShopIdRes>>(
    '/ucenterapi/internal/org/selectOrgMarketManageRightByFictitiousShopId',
    { params, _cache: true }
  )
  return data
}
