<template>
  <h1>
    <!-- pre 标签，可以像 console.log 一样在页面上打印内容 -->
    <pre>{{ route }}</pre>
  </h1>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { useRoute } from 'vue-router'
// useRoute 获取路由信息，useRouter 设置路由跳转信息

export default defineComponent({
  setup() {
    const route = useRoute()
    return {
      route
    }
  }
})
</script>
