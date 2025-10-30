import { Attributes } from '@src/request/bsplatform/commodity/getDetailByIds/post'
import { getUnifySelectAttrValue } from '@src/utils/getUnifySelectData'
/**
 * 获取商品的最大数量
 * @param inventory
 * @returns
 */
export function getUnifySelectInventoryMaxQuantity(inventory: { attributes?: Attributes[] }) {
  const { attributes } = inventory
  let ret = getUnifySelectAttrValue(inventory, 'maxLegacyNum')
  if (!ret) {
    ret = getUnifySelectAttrValue(inventory, 'mostOrder')
  }
  return ret ? Number(ret) : undefined
}
