import {defineStore} from "pinia";
export const TUTORIAL = "tutorial"
export const INSTALLATION_GUIDE = "installation-guide"
export const PRODUCT_MANUAL = "product-manual"
export const useContentStore = defineStore('content', {
    state: () => {
        return {
            list: [],
            index: 0,
            searchHistory: {
                [TUTORIAL]: [],
                [INSTALLATION_GUIDE]: [],
                [PRODUCT_MANUAL]: [],
            }
        }
    },
    actions: {
        setList(list) {
            this.list = list
        },
        setIndex(index) {
            this.index = index
        },
        setSearchHistory(key, keyword) {
            if(keyword && !this.searchHistory[key].includes(keyword)) {
                if(this.searchHistory[key].length === 3) {
                    this.searchHistory[key].splice(0, 1)
                }
                this.searchHistory[key].push(keyword)
            }
        }
    },
    persist: {
        enabled: true,
    }
})
