export default {
  mixins: [],
  data() {
    return {

    }
  },
  computed: {
    envVersion() {
      const accountInfo = uni.getAccountInfoSync()
      return accountInfo?.miniProgram?.envVersion || 'release'
    }
  },
  methods: {
  }
}
