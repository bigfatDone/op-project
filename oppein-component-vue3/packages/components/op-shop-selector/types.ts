import type { ShopChecked, ShopIsPhysicalShop } from '../op-uc-all-selector/types'

export interface ShopListDialogProps {
  shops: ShopChecked[]
  classify?: string[]
  shopIsPhysicalShop?: ShopIsPhysicalShop
}
