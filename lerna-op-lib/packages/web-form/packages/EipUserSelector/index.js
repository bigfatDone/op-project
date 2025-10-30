import UserSelector from './src/index.vue'

UserSelector.install = function(Vue) {
  Vue.component(UserSelector.name, UserSelector)
}

export default UserSelector
