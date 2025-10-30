<template>
  <div id="app">
    <FlowDefine />
  </div>
</template>

<script>
import FlowDefine from './FlowDefine';


export default {
  name: 'App',
  components: {
    FlowDefine
  }
}
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}
</style>
