<template>
  <div class="column-detail-page w-75 mx-auto">
    <div class="column-info row mb-4 border-bottom pb-4 align-items-center" v-if="column">
      <div class="col-3 text-center">
        <img :src="column.avatar && column.avatar.fitUrl" :alt="column.title" class="rounded-circle border w-100" />
      </div>
      <div class="col-9">
        <h4>{{ column.title }}</h4>
        <p class="text-muted">{{ column.description }}</p>
      </div>
    </div>
    <post-list :list="list"></post-list>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'
// import { listData, testPosts } from '../data/listData'
import { ColumnProps } from '../store'
import { addColumnAvatar } from '../hooks/helper'
import PostList from '../components/PostList.vue'

export default defineComponent({
  components: {
    PostList
  },
  setup() {
    const route = useRoute()
    const currentId = route.params.id
    // route.params.id 是字符串，将 String 转为 Number ，可以使用 Number() 或者 +

    // // 通过路由传参的 id ，与主页列表匹配，找到即可（find）
    // const column = listData.find(item => item.id === currentId)
    // // 如果没有花括号，并且代码都在一行上，ESLint 不会报错
    // // 如果有花括号，并且代码多行，ESlint 报错，解决方法：加多一个 return

    // // 通过路由传参的 id ，与详情页列表匹配，找到每一项（filter）
    // const list = testPosts.filter(item => {
    //   return item.columnId === currentId
    //   // 如果没有花括号，并且代码都在一行上，ESLint 不会报错
    //   // 如果有花括号，并且代码多行，ESlint 报错，解决方法：加多一个 return
    // })

    const store = useStore()
    // 在初始化的 onMounted 钩子函数里面，获取后端api接口数据
    onMounted(() => {
      store.dispatch('fetchColumn', currentId)
      store.dispatch('fetchPosts', currentId)
      // dispatch 是固定写法，它去调用 store 里面的 actions 方法（异步）
      // fetchPosts 则对应着 actions 里面的方法名
      // currentId 传参
    })

    const column = computed(() => {
      const selectColumn = store.getters.getColumnById(currentId) as ColumnProps | undefined
      if (selectColumn) {
        addColumnAvatar(selectColumn, 100, 100)
      }
      return selectColumn
    })
    const list = computed(() => store.getters.getPostsByCid(currentId))
    // 计算属性里面，如果函数体只有一行代码，那么就可以省略 return

    return {
      column,
      list
    }
  }
})
</script>
