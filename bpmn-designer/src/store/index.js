import Vue from 'vue';
import Vuex from 'vuex';
import User from './modules/user'
import createPersistedState from 'vuex-persistedstate'
import {$env} from "@/helper";
Vue.use(Vuex);

export default new Vuex.Store({
  state: {
  },
  getters: {
  },
  mutations: {
  },
  actions: {
  },
  modules: {
    User
  },
  plugins: [createPersistedState({
    storage:window.sessionStorage,
    key: $env.SubAppCode,
    reducer(state)  {
      return {
        // 只储存state中的userInfo
        User: state.User
      }
    }
  })]
});
