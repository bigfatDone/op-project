import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'

export interface UCDictCacheCO {
  /**
   * 字典ID
   */
  id: string

  /**
   * 上级ID
   */
  parentId: string

  /**
   * 上级一串IDS组合
   */
  parentIds: string

  /**
   * 上级一串IDS组合名称
   */
  parentIdsName: string

  /**
   * 数据值
   */
  value: string

  /**
   * 标签名
   */
  label: string

  /**
   * 唯一编码(value+type用_连接)
   */
  code: string

  /**
   * 类型
   */
  type: string

  /**
   * 描述
   */
  description: string

  /**
   * 排序
   */
  sort: number

  /**
   * 平台类型
   */
  platformType: string

  /**
   * 备注信息
   */
  remarks: string

  /**
   * 是否有效
   */
  effective: number

  /**
   * 拓展属性1
   */
  extendAttr1: string

  /**
   * 拓展属性2
   */
  extendAttr2: string

  /**
   * 拓展属性3
   */
  extendAttr3: string

  /**
   * 子菜单列表
   */
  children?: UCDictCacheCO[]
}
/**
 * 获取字典
 * @param params
 */
export async function reqGetDictCacheMapByTypeToPost(params: {
  dictTypeList: string[]
  dictEffective?: number // 字典是否有效 1 有效 0无效
}) {
  const {
    data: { data }
  } = await selfAxios.post<OpResponseType<Record<string, UCDictCacheCO[]>>>('/mtdsbase/internal/dict/getDictCacheMapByTypeToPost', params)
  return data
}
