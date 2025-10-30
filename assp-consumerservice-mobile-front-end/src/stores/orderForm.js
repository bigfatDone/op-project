import {defineStore} from "pinia";



export const useOrderFormStore = defineStore('orderForm', {
    state: () => {
        return {
            orderFormList: {},
            currentOrderForm: {}
        }
    },
    actions: {
        setCurrentOrderForm(value) {
            this.currentOrderForm = value
        },
        setOrderFormList(value) {
            if(value.serviceId) {
                this.orderFormList[value.serviceOrderId] = value
                this.setCurrentOrderForm(value)
            }
        },
        removeOrderForm(serviceOrderId) {
            if(this.orderFormList[serviceOrderId]) {
                delete this.orderFormList[serviceOrderId]
                this.setCurrentOrderForm({})
            }
        }
    },
    persist: {
        enabled: true,
        H5Storage: window && window.localStorage
    }
})
