import { useCreateApi } from '@oppein-component-plus/hooks'
import type { AccountListDialogProps } from '@oppein-component-plus/components/op-user-selector/types'
import type { Collection, UCAllSelectorDialogProps } from '../op-uc-all-selector/types'
import UcAllSelectDialog from '../op-uc-all-selector/Dialog.vue'

export function useOpUserSelector(excludeUserNoList?: string[], elId?: string) {
  // 高级搜索弹窗
  const [PromiseTemplate] = useCreateApi<Collection, [ UCAllSelectorDialogProps ]>(UcAllSelectDialog, elId)

  async function showDialog(showDialogOption: AccountListDialogProps) {
    const payload = await PromiseTemplate.start({
      title: '选择集团人员',
      currentSelected: {
        department: [],
        users: showDialogOption.users,
        position: [],
        markets: [],
        skills: [],
        classify: [],
        shops: [],
      },
      excludeUserNoList: showDialogOption.excludeUserNoList || excludeUserNoList,
      tabsConfig: ['oppein_person'],
    })

    return payload.users
  }
  return { showDialog }
}
