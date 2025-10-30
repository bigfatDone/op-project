import Step from './src/index.vue'

Step.install = function(Vue) {
  Vue.component(Step.name, Step)
}

export default Step
