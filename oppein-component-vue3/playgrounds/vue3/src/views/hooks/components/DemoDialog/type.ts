import type { DictData } from '@oppein-component-plus/services/api'

export type DialogResult =
  | { type: 'text', status: 'ok', data: string }
  | { type: 'dict', status: 'ok', data: DictData[] }
  | { status: 'cancel' }

type DialogType = 'text' | 'dict'
export type DialogParams = [DialogType, string?]
