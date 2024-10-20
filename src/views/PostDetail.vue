<template>
  <div class="post-detail-page">
    <modal
      title="删除文章"
      :visible="modalIsVisible"
      @modal-on-close="modalIsVisible = false"
      @modal-on-confirm="hideAndDelete"
    >
      <p>确定要删除这篇文章吗？</p>
    </modal>
    <article class="w-75 mx-auto mb-5 pb-3" v-if="currentPost">
      <img v-if="currentImageUrl" :src="currentImageUrl" alt="currentPost.title" class="rounded-lg img-fluid my-4" />
      <h2 class="mb-4">{{ currentPost.title }}</h2>
      <div class="user-profile-component border-top border-bottom py-3 mb-5 align-items-center row g-0">
        <div class="col">
          <user-profile v-if="typeof currentPost.author === 'object'" :user="currentPost.author"></user-profile>
        </div>
        <span class="text-muted col text-right font-italic">发表于：{{ currentPost.createdAt }}</span>
      </div>
      <!-- v-html 是vue自带的属性，可以将HTML格式转换成文本内容 -->
      <div v-html="currentHTML"></div>
      <div v-if="showEditArea" class="btn-group mt-5">
        <router-link type="button" class="btn btn-success" :to="{ name: 'create', query: { id: currentPost._id } }"
          >编辑</router-link
        >
        <!-- router-link 可以当做 div 来使用，所以上面的 type="button"  -->
        <!-- :to="{ name: 'create', query: { id: currentPost._id }}" 跳转方式是带参数的，参数为 id (参考 main.ts 文件) -->

        <!-- <router-link type="button" class="btn btn-success" :to="`/create/${currentPost._id}`">编辑</router-link> -->
        <!-- :to="`/create/${currentPost._id}`" 跳转方式是不带参数的（参考 main.ts 文件） -->

        <button type="button" class="btn btn-danger" @click.prevent="modalIsVisible = true">删除</button>
      </div>
    </article>
  </div>
</template>

<script lang="ts">
import { defineComponent, onMounted, computed, ref } from 'vue'
import MarkdownIt from 'markdown-it' // 将 Markdown 格式转换成 HTML 格式
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import { GlobalDataProps, PostProps, ImageProps, UserProps, ResponseType } from '../store'
import UserProfile from '../components/UserProfile.vue'
import Modal from '../components/Modal.vue'
import createMessage from '../components/createMessage'

export default defineComponent({
  name: 'post-detail',
  components: {
    UserProfile,
    Modal
  },
  setup() {
    const store = useStore<GlobalDataProps>()
    const route = useRoute() // 用于获取路由的参数
    const router = useRouter() // 用于路由跳转
    const md = new MarkdownIt() // 创建 Markdown 对象
    const currentId = route.params.id // 获取路由跳转的参数
    const modalIsVisible = ref(false)

    onMounted(() => {
      store.dispatch('fetchPost', currentId)
    })

    // currentPost 当前文章的所有详细信息
    const currentPost = computed<PostProps>(() => store.getters.getCurrentPost(currentId))

    // 使用计算属性 computed 时，如果里面有 if 语句，那么两种情况都要返回 return
    const currentHTML = computed(() => {
      const { content, isHTML } = currentPost.value
      if (currentPost.value && content) {
        return isHTML ? content : md.render(content) // 将 Markdown 格式转换为 HTML 格式
      } else {
        return ''
      }
    })
    const currentImageUrl = computed(() => {
      if (currentPost.value && currentPost.value.image) {
        const { image } = currentPost.value
        return (image as ImageProps).url + '?x-oss-process=image/resize,w_850' // image as ImageProps 将image类型断言，在这里没什么必要，可能只是规范写法吧
      } else {
        return null
      }
    })
    const showEditArea = computed(() => {
      const { isLogin, _id } = store.state.user // 获取当前用户的登录信息和id
      if (currentPost.value && currentPost.value.author && isLogin) {
        // 文章有作者信息，并且当前用户已经登录过了
        const postAuthor = currentPost.value.author as UserProps // as 类型断言，只是为了 postAuthor 能方便拿到它里面的属性
        return postAuthor._id === _id
      } else {
        return false
      }
    })
    const hideAndDelete = () => {
      modalIsVisible.value = false
      store.dispatch('deletePost', currentId).then((rawData: ResponseType<PostProps>) => {
        const column = rawData.data.column || ''
        createMessage('删除成功，2秒后跳转到专栏页', 'success', 2000)
        setTimeout(() => {
          router.push({ name: 'column', params: { id: column } })
        }, 2000)
      })
    }
    return {
      currentPost,
      currentHTML,
      currentImageUrl,
      showEditArea,
      modalIsVisible,
      hideAndDelete
    }
  }
})
</script>
