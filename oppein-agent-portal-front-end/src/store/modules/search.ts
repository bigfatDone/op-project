import { defineStore } from 'pinia'

import { useAppList } from '@/composables/useLinkToApp'
import { useUserStore } from '@/store/modules/user'
import { toRaw } from 'vue'

const { intelAppList } = useAppList() as any
const userStore = useUserStore()

export const useSearch = defineStore('search', {
  state: () => ({
    isIntel: true as boolean,
    historys: [] as string[],
    hotList: ['点将', '补贴', '学习中心'] as string[],
  }),
  getters: {},
  actions: {
    searchApp(str: string) {
      this.pushHistory(str)
      let app: any = []
      toRaw(userStore.menuList).some(list => {
        app = list.children?.find(item => {
          if (item.name.toLowerCase().includes(str.toLowerCase())) {
            return true
          }
          return false
        })
        return app !== undefined
      })
      if (app !== undefined) {
        return [app]
      } else {
        return []
      }
    },
    searchIntelApp(str: string) {
      const lists = [] as any
      for (const key in intelAppList.value) {
        intelAppList.value[key].map((item: any) => {
          lists.push(item)
        })
      }
      const applist = lists.filter((val: any) => {
        return (
          val.name.toLowerCase().includes(str.toLowerCase()) ||
          val.buttonList.some((list: any) => list.name.toLowerCase().includes(str.toLowerCase()))
        )
      })
      return applist
    },
    resetHistory() {
      this.historys = []
    },
    pushHistory(str: string) {
      if (this.historys.includes(str)) return
      this.historys.push(str)
    },
  },
  persist: {
    storage: localStorage,
    paths: ['historys', 'isIntel'],
  },
})
