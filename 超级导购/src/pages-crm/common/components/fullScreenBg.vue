<template>
  <view class="member_container"></view>
</template>

<script>
import { mapGetters } from 'vuex'
import { mapActions } from 'vuex'
import env from '@/utils/env'
export default {
  props: {
    imageUrl: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      backgroundImg: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/registerMember.jpg`
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  watch: {
    ...mapGetters([])
  },
  created() {},
  methods: {
    ...mapActions(['selectDictMapByCon'])
  },

  async onLoad(query) {
    console.log('onLoad=query===', query)
  }
}
</script>

<style scoped lang="scss">
.member_container {
  width: 100%;
  background-image: url('https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/images/customer/registerMember.jpg');
  background-repeat: no-repeat;
  background-size: cover;
  background-position: 0 0;
  position: relative;
}
</style>
