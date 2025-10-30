<template>
  <el-dropdown class="handlePoint" @command="linkbookTo" v-if="bookLinkLists.length > 0" placement="bottom-start">
    <el-button type="primary">操作指引<i class="el-icon-arrow-down el-icon--right"></i> </el-button>
    <el-dropdown-menu slot="dropdown">
      <el-dropdown-item v-for="(list, index) in bookLinkLists" :key="index" :command="list.href">{{
        list.name
      }}</el-dropdown-item>
    </el-dropdown-menu>
  </el-dropdown>
</template>

<script>
export default {
  data() {
    return {
      bookLinkLists: '',
    }
  },
  watch: {
    $route(route) {
      if (route) {
        let bookLinkObject = null
        bookLinkObject = route.matched.find((item) => item.meta.bookLink)
        if (bookLinkObject !== null && bookLinkObject !== undefined) {
          this.bookLinkLists = bookLinkObject.meta.bookLink
        }
      }
    },
  },
  methods: {
    linkbookTo(href) {
      window.open(href, '_blank')
    },
  },
}
</script>

<style lang="scss" scoped>
.handlePoint {
  top: -16px;
  right: 30px;
}
</style>
