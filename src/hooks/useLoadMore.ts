import { useStore } from 'vuex'
import { ref, computed, ComputedRef } from 'vue'
// ComputedRef 与 useClickOutside.ts 文件的 Ref 使用情况是同理的

interface LoadParams {
  currentPage: number
  pageSize: number
}

const useLoadMore = (
  actionName: string,
  total: ComputedRef<number>,
  // 参考其他的 .vue 文件，发现用了计算属性 computed 的变量，它的类型都是 ComputedRef
  // Home.vue 文件调用了这个函数，它的传参就是 computed(()=>{}) 声明的，所以需要 ComputedRef 模块
  params: LoadParams = { currentPage: 2, pageSize: 5 }
) => {
  const store = useStore()
  const currentPage = ref(params.currentPage) // 响应式变量
  // const requestParams = {
  const requestParams = computed(() => ({
    currentPage: currentPage.value, // currentPage 是实时变化的，这里只会获取固定值，所以需要在外部添加计算属性 computed
    pageSize: params.pageSize
  }))

  // 加载更多的事件
  const loadMorePage = () => {
    store.dispatch(actionName, requestParams.value).then(() => {
      currentPage.value++
    })
  }
  const isLastPage = computed(() => {
    return Math.ceil(total.value / params.pageSize) < currentPage.value
  })
  return {
    loadMorePage, // 事件
    isLastPage, // 响应式变量
    currentPage // 响应式变量
  }
}

export default useLoadMore
