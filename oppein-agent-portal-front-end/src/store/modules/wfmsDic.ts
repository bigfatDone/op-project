import { defineStore } from 'pinia'
import { getWfmsDicByTypeKeys } from '@/api/ucenter'

export const useWfmsDicStore = defineStore('wfmsDic', {
  state: () => ({
    bpmDicObj: {} as Record<string, string[]>,
  }),
  getters: {
    hasBpmDicData(): boolean {
      return Object.keys(this.bpmDicObj).length > 0
    },
  },
  actions: {
    async getBpmDicObj() {
      if (this.hasBpmDicData) {
        return this.bpmDicObj
      }
      const res = await getWfmsDicByTypeKeys([])
      if (res && typeof res === 'object' && !('code' in res)) {
        this.bpmDicObj = res as Record<string, string[]>
      }
      return this.bpmDicObj
    },
  },
  persist: {
    storage: sessionStorage,
  },
})
