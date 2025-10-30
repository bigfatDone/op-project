import type { elesignatureModuleType } from '~/types/store'
import { getEleClassifyList, getEleClassifyListFormClassify } from '/@/api/elesignature'

export const useElesignatureStore = defineStore('elesignature', {
  state: (): elesignatureModuleType => ({
    eleClassifyList: [],
    sealsList: [],
    storePoiList: [],
    top: 0,
    left: 0,
  }),
  getters: {
    getEleClassifyData: (state) => state.eleClassifyList,
  },
  actions: {
    setEleClassifyList(eleClassifyList: string[]) {
      this.eleClassifyList = eleClassifyList
    },
    async getEleClassifyList(data: any) {
      if (this.eleClassifyList.length > 0) return
      return new Promise((resolve) => {
        getEleClassifyList(data).then((res) => {
          if (res.status) {
            res.data.records = res.data.records.map((x: any) => {
              return {
                label: x.belongMarketClassifyName,
                value: x.belongMarketClassify,
              }
            })
            this.setEleClassifyList(res.data.records)
            resolve(true)
          }
        })
      })
    },
    async getEleClassifyListFromClassify(params: any) {
      if (this.eleClassifyList.length > 0) return
      return new Promise((resolve) => {
        getEleClassifyListFormClassify(params).then((res) => {
          if (res.status) {
            res.data = res.data.map((x: any) => {
              return {
                label: x.orgBelongMarketClassifyName,
                value: x.orgBelongMarketClassify,
              }
            })
            this.setEleClassifyList(res.data.data)
            resolve(true)
          }
        })
      })
    },
    setSealsList(sealsList: any) {
      this.sealsList = sealsList
    },
    setStorePoiList(storePoiList: string[]) {
      this.storePoiList = storePoiList
    },
    setTop(top: number) {
      this.top = top
    },
    setLeft(left: number) {
      this.left = left
    },
  },
})
