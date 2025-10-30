const QUICK_QUOTATION = 'QUICK_QUOTATION'
export default {
  state: {
    formData: {
      // brand: 'brand_oppein',
      // category: 'category_chugui',
      // channel: 'LingShou',
      OPPEIN_PROMOTION: {
        originalPrice: 0,
        discountAmount: 0,
        price: 0
      },
      CUSTOM: {
        originalPrice: 0,
        discountAmount: 0,
        price: 0
      }
    }
  },
  getters: {
    formData: (state) => state.formData
  },
  actions: {
    setDynamicFormData({ commit, state }, payload) {
      commit('setFormData', payload)
    }
  },
  mutations: {
    initFormData(state, formData) {
      state.formData = {
        // brand: 'brand_oppein',
        // category: 'category_chugui',
        // channel: 'LingShou',
        OPPEIN_PROMOTION: {
          originalPrice: 0,
          discountAmount: 0,
          price: 0
        },
        CUSTOM: {
          originalPrice: 0,
          discountAmount: 0,
          price: 0
        }
      }
      if (formData) {
        state.formData = Object.assign(state.formData, formData)
      }
      uni.setStorageSync(QUICK_QUOTATION, state.formData)
    },
    changePrice(state, payload) {
      const { tab, data } = payload
      const { originalPrice, discountAmount, price } = data
      state.formData[tab].originalPrice = originalPrice
      state.formData[tab].discountAmount = discountAmount
      state.formData[tab].price = price
    },
    setFormData(state, payload) {
      const { formData, tab } = payload
      state.formData[tab] = Object.assign({}, state.formData[tab], formData)
      uni.setStorageSync(QUICK_QUOTATION, state.formData)
    },
    setFormBrandCategoryChannel(state, payload) {
      const { brand, category, channel } = payload
      state.formData.brand = brand
      state.formData.category = category
      state.formData.channel = channel
      uni.setStorageSync(QUICK_QUOTATION, state.formData)
    },
    setFormDataObj(state, payload) {
      console.log(88, payload)
      const { formData } = payload
      state.formData = Object.assign({}, state.formData, formData)
      uni.setStorageSync(QUICK_QUOTATION, state.formData)
    },
    // 清空记录
    clearFormData(state) {
      state.formData = null
      uni.removeStorageSync(QUICK_QUOTATION)
    }
  }
}
