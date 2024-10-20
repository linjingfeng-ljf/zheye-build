// 这是个函数：判断点击的 dom 节点是否在下拉组件中
import { ref, Ref, onMounted, onUnmounted } from 'vue'
// Ref 与 useLoadMore.ts 文件的 ComputedRef 使用情况是同理的

type useClickOutsideType = (e: Ref<HTMLElement | null>) => Ref
// 给函数声明类型，这里用到了类型别名

// 需要传参一个下拉 dom 节点（响应式）
// 参考其他的 .vue 文件，发现在声明初始变量时，用了 ref() 的，它的类型都是 Ref
// Dropdown.vue 文件调用了这个函数，它的传参就是 ref() 声明的，所以需要 Ref 模块
const useClickOutside: useClickOutsideType = (elementRef: Ref<HTMLElement | null>) => {
  const isClickOutside = ref(false)
  const handler = (e: MouseEvent) => {
    if (elementRef.value) {
      if (elementRef.value.contains(e.target as HTMLElement)) {
        isClickOutside.value = false
      } else {
        isClickOutside.value = true
      }
    }
  }
  onMounted(() => {
    document.addEventListener('click', handler)
  })
  onUnmounted(() => {
    document.removeEventListener('click', handler)
  })
  return isClickOutside
}

export default useClickOutside
