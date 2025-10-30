export default {
  componentGroup: 'HtFormInputs',
  props: {
    displayStyle: String,
  },
  data() {
    return {
      curInputsDisplay: '',
    }
  },
  computed: {
    formInputsDisplay: function() {
      return this.displayStyle
        ? this.displayStyle
        : this.curInputsDisplay
        ? this.curInputsDisplay
        : ''
    },
  },
  created() {
    this.$on('formExtend:update', formExtend => {
      this.curInputsDisplay = formExtend.inputsDisplay
    })
  },
}
