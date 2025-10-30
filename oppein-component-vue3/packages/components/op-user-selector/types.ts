import type { UserChecked } from '../op-uc-all-selector/types'

export interface AccountListDialogProps {
  users: UserChecked[]
  excludeUserNoList?: string[]
}
