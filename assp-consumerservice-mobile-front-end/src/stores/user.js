import {defineStore} from "pinia";



export const useUserStore = defineStore('user', {
    state: () => {
        return {
            token: null,
            userInfo: {}
        }
    },
    actions: {
        setToken(token) {
            this.token = token
        },
        setUserInfo(userInfo) {
            this.userInfo = userInfo
        },
        async refreshUserInfo(userInfo) {
            try {
                this.userInfo = userInfo
            } catch (e) {
                console.log(e)
            }
        }
    },
    persist: {
        enabled: true,
    }
})
