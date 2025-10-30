import { useCreateApi } from '@oppein-component-plus/hooks'
import type { Collection, UCAllSelectorDialogProps } from '../op-uc-all-selector/types'
import UcAllSelectDialog from '../op-uc-all-selector/Dialog.vue'
import type { MarketListDialogProps } from './types'

export function useMarketSelector(classify?: string[], elId?: string) {
  // 高级搜索弹窗
  const [PromiseTemplate] = useCreateApi<Collection, [ UCAllSelectorDialogProps ]>(UcAllSelectDialog, elId)

  async function showDialog(showDialogOption: MarketListDialogProps) {
    const payload = await PromiseTemplate.start({
      title: '选择商场',
      currentSelected: {
        department: [],
        users: [],
        position: [],
        markets: showDialogOption.markets,
        skills: [],
        classify: [],
        shops: [],
      },
      classify: showDialogOption.classify || classify,
      tabsConfig: ['agent_market'],
    })

    return payload.markets
  }
  return { showDialog }
}
