<template>
  <div class="post-list">
    <article v-for="post in posts" :key="post._id" class="card mb-3 shadow-sm">
      <div class="card-body">
        <h4>
          <router-link :to="`/posts/${post._id}`">{{ post.title }}</router-link>
          <!-- :to="`/posts/${post._id}`" 跳转方式是带参数的，参数为 id （参考 main.ts 文件） -->
        </h4>
        <div class="row my-3 align-items-center">
          <div v-if="post.image && typeof post.image !== 'string'" class="col-4">
            <img :src="post.image.fitUrl" :alt="post.title" class="rounded-lg w-100" />
          </div>
          <p :class="{ 'col-8': post.image }" class="text-muted">{{ post.excerpt }}</p>
        </div>
        <span class="text-muted">{{ post.createdAt }}</span>
      </div>
    </article>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, computed } from 'vue'
import { PostProps, ImageProps } from '../store'
import { generateFitUrl } from '../hooks/helper'

export default defineComponent({
  props: {
    list: {
      required: true,
      type: Array as PropType<PostProps[]>
    }
  },

  setup(props) {
    // setup() 方法只有在初始化时才会执行，也就是说只会调用一次，但是子组件显然不应该如此，父组件可以多次传参，子组件跟随的参数也必须实时修改
    // 子组件想要动态修改来自父组件的传参时，就必须使用 computed 属性
    const posts = computed(() => {
      return (
        // 注意：调用数组的方法时，先判断数组是否存在 &&
        props.list &&
        props.list.map(post => {
          generateFitUrl(post.image as ImageProps, 200, 110, ['m_fill'])
          return post
        })
      )
    })
    return {
      posts
    }
  }
})
</script>

<style scoped>
.post-list h4 a {
  text-decoration: none;
  color: #1a1a1a;
}
.post-list h4 a:hover {
  color: #0d6efd;
}
</style>
