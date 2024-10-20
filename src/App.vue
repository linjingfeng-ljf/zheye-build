<template>
  <div class="container">
    <global-header :user="currentUser"></global-header>
    <!-- <Message v-if="error.status" type="error" :message="error.message" @close-message="closeMessage"></Message> -->
    <Loader v-if="isLoading" text="拼命加载中..." background="rgba(0,0,0,0.8)"></Loader>
    <router-view></router-view>
    <footer class="text-center py-4 text-secondary bg-light mt-6">
      <small>
        <ul class="list-inline mb-0">
          <li class="list-inline-item">© 2020 者也专栏</li>
          <li class="list-inline-item">课程</li>
          <li class="list-inline-item">文档</li>
          <li class="list-inline-item">联系</li>
          <li class="list-inline-item">更多</li>
        </ul>
      </small>
    </footer>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, watch } from 'vue'
import { useStore } from 'vuex'
// import axios from 'axios'
import { GlobalDataProps } from './store' // 可以让 store 得到更完整的类型补全（这个引入写不写都无所谓）
import 'bootstrap/dist/css/bootstrap.min.css'
import GlobalHeader from './components/GlobalHeader.vue'
import Loader from './components/Loader.vue'
import createMessage from './components/createMessage'
// import Message from './components/Message.vue'
// import GlobalHeader, { UserProps } from './components/GlobalHeader.vue'

// const currentUser: UserProps = {
//   isLogin: false
//   // isLogin: true,
//   // name: 'ljf',
//   // id: 123
// }

export default defineComponent({
  name: 'App',
  components: {
    GlobalHeader,
    Loader
    // Message
  },
  setup() {
    const store = useStore<GlobalDataProps>()
    // 从 store 中取得并显示在 template 中的动态变化的数据，使用 computed 进行包裹（保证 store 里面的变量能够动态更新）
    const currentUser = computed(() => store.state.user)
    // console.log(store.state.) // 把鼠标放在 . 的后面，能够提示对象里面的属性（得益于引入了 GlobalDataProps ）
    const isLoading = computed(() => store.state.loading)
    // const token = computed(() => store.state.token)
    const error = computed(() => store.state.error)
    const closeMessage = (flag: boolean) => {
      console.log('接收子组件的自定义事件，关闭错误弹窗', flag)
      // store.commit('setError', { status: false })
      // 关闭弹窗后，把全局状态 store.state.error.status 设置为 false（才能保证下一次报错时会弹出提示框）
    }

    // 事实证明，onMounted 里面的这个方法，仍然不能解决 持久化登录状态
    // 原因：刷新或者重载时，会去调用 axios 方法，但是这是异步请求，所以 isLogin 为 false 就被接收了（显示为未登录状态）
    // 解决方法：在路由跳转之前，做逻辑判断（main.ts 文件里的 router.beforeEach()）
    // onMounted(() => {
    //   // 每次刷新或者重新加载时，保证 持久化登录状态
    //   // 刷新时，项目恢复初始值，此时的 isLogin 为 false ，但是它的 token 值已经存在（证明以前登录过），那么就跳过登录过程
    //   // 有了 token ，可以正常访问后端 api 接口
    //   // currentUser token isLoading 这些通过计算属性 computed 获得的数据，使用时必须在它们的后面加上 .value
    //   if (!currentUser.value.isLogin && token.value) {
    //     axios.defaults.headers.common.Authorization = `Bearer ${token.value}`
    //     store.dispatch('fetchCurrentUser')
    //   }
    // })

    // 监听请求api接口是否出错了，出错的话，再去调用 createMessage 函数，它用来弹窗报错提示框
    watch(
      // 第一个参数是监听的变量 error.value.status ，这是对象的属性值（js类型），但是这里要求的是响应式变量，所以就用箭头函数解析出来
      // 如果要监听多个变量，那么第一个参数就是数组形式，多个监听变量都是数组的每一个元素（对象的属性仍然以箭头函数来解析）
      () => error.value.status,
      // 第二个参数才是对监听到的变量，做出逻辑处理，代码写在这里
      // 它的括号里有2个参数，改变前和改变后，不过很少用到
      () => {
        const { status, message } = error.value
        if (status) {
          // 请求 api 接口出错，调用 createMessage 函数，它有两个参数必填（由 createMessage.ts 文件创建这个函数时决定的 ）
          createMessage(message || '', 'error', 1000)
        }
      }
    )

    return {
      currentUser, // 响应式变量（从 store 里面获取到的）
      isLoading, // 响应式变量（从 store 里面获取到的）
      error, // 响应式变量（从 store 里面获取到的）
      closeMessage // 事件
    }
  }
})
</script>
>
