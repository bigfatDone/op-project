import Vue from 'vue'
const CustomEvent = new Vue()
const emitFormEvent = params => {
  CustomEvent.$emit('formEvent', params)
}
const formControlEvent = (type, inst, options) => {
  CustomEvent.$emit('formEvent', {
    type,
    inst,
    options,
  })
}
export { emitFormEvent, formControlEvent }
export default CustomEvent
