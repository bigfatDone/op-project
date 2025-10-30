import { useCreateApi } from '@oppein-component-plus/hooks'
import type { Collection, ShopIsPhysicalShop, UCAllSelectorDialogProps } from '../op-uc-all-selector/types'
import UcAllSelectDialog from '../op-uc-all-selector/Dialog.vue'
import type { ShopListDialogProps } from './types'

export function useShopSelector(classify?: string[], shopIsPhysicalShop?: ShopIsPhysicalShop, elId?: string) {
  // 高级搜索弹窗
  const [PromiseTemplate] = useCreateApi<Collection, [ UCAllSelectorDialogProps ]>(UcAllSelectDialog, elId)

  async function showDialog(showDialogOption: ShopListDialogProps) {
    const payload = await PromiseTemplate.start({
      title: '选择门店',
      currentSelected: {
        department: [],
        users: [],
        position: [],
        markets: [],
        skills: [],
        classify: [],
        shops: showDialogOption.shops,
      },
      classify: showDialogOption.classify || classify,
      shopIsPhysicalShop: showDialogOption.shopIsPhysicalShop || shopIsPhysicalShop,
      tabsConfig: ['agent_shop'],
    })

    return payload.shops
  }
  return { showDialog }
}
