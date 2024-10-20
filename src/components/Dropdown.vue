<template>
  <div class="drowdown" ref="dropdownRef">
    <!-- ref 属性就是给当前 dom 节点一个别名，方便下面的 script 逻辑代码调用 -->
    <!-- ref 放在dom节点里面，与 App.vue 文件的放在子组件里面有区别。在script逻辑里面，获取ref的信息不同 -->
    <!-- a 标签的点击事件，一般都在 click 后面加上 .prevent ，阻止事件冒泡 -->
    <a href="#" class="btn btn-outline-light my-2 dropdown-toggle" @click.prevent="toggleOpen">{{ title }}</a>
    <ul class="dropdown-menu" :style="{ display: 'block' }" v-if="isOpen">
      <!-- <li class="dropdown-item">
        <a href="#">选项一</a>
      </li>
      <li class="dropdown-item">
        <a href="#">选项二</a>
      </li>-->

      <!-- 封装下拉选项的思想：两种方法 -->
      <!-- 方法一（不推荐）：父组件给当前组件传参一个选项数组，这个选项数组再用 v-for 循环到上面的 li 标签上 -->
      <!-- 方法二（推荐）：将当前组件的 li 标签再封装成孙组件，在父组件的文件里面直接调用这个子组件和孙组件，此时选项数组的使用是在父组件上的 -->

      <slot></slot>
      <!-- slot 标签就是采用“写法二”的，这里放着所有的孙组件（在 GlobalHeader.vue 文件中可看到） -->
    </ul>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue'
// 导入 vue 模块，需要花括号

import useClickOutside from '../hooks/useClickOutside'
// 导入处理函数：不需要后缀 .ts ，不需要花括号

// import ColumnList, { ColumnProps } from './components/ColumnList.vue'
// 导入子组件，需要后缀 .vue ，默认子组件不带花括号，其余的（函数，类型）需要包裹在花括号里

export default defineComponent({
  name: 'Dropdown',
  props: {
    title: {
      type: String,
      required: true
    }
  },
  setup() {
    // 在 vue2 中，获取 ref 节点，是使用 this.$refs.dropdownRef
    // 在 vue3 中，setup() 方法是在生命周期最开始的时候执行的，此时没有 this ，所以不能使用 this.$refs.dropdownRef
    // vue3 解决方法：创建一个响应式的变量，ref 后面允许带泛型，将这个变量的类型声明为 HTMLElement|null
    const dropdownRef = ref<HTMLElement | null>(null)
    // 将鼠标放在 ref 上面，提示文字显示它的类似是 Ref ，在 dropdownRef 传入 useClickOutside 的时候，useClickOutside.ts 的文件需要调用 Ref 类型，通过 from 'vue
    const isOpen = ref(false)
    const toggleOpen = () => {
      isOpen.value = !isOpen.value
    }
    const isClickOutside = useClickOutside(dropdownRef)
    // 每次点击鼠标都会显示最新的标识 isClickOutside 为true或者为false
    // 但是下面的逻辑只会进行一次（setup 方法只进行一次），所以下面的逻辑应该用 watch 来监听
    // if (isClickOutside.value && isOpen.value) {
    //   isOpen.value = false
    // }
    watch(isClickOutside, () => {
      if (isClickOutside.value && isOpen.value) {
        isOpen.value = false
      }
    })
    // 原始没封装的代码，之所以不用 watch 来监听，那是因为判断的逻辑已经写在 document 的点击事件里面了

    // 以下代码封装到 useClickOutside.ts 处理函数中
    // const handler = (e: MouseEvent) => {
    //   if (dropdownRef.value) {
    //     // 这里表示 dropdownRef 节点已经创建
    //     // console.log(dropdownRef.value) // 打印下拉组件的 dom 节点
    //     if (
    //       // dom 节点的 contains() 方法，判断A节点是否被B节点包裹
    //       // e.target 鼠标点击的 dom 节点，它的类型为 HTMLElement|null ，这里用 as 把它断言为 HTMLElement
    //       !dropdownRef.value.contains(e.target as HTMLElement) &&
    //       isOpen.value
    //     ) {
    //       // 鼠标点击的节点不在 dropdownRef 组件里面 并且 下拉组件还是打开的
    //       isOpen.value = false
    //     }
    //   }
    // }
    // // 组件初始化 钩子函数
    // onMounted(() => {
    //   document.addEventListener('click', handler)
    // })
    // // 组件销毁 钩子函数
    // onUnmounted(() => {
    //   document.removeEventListener('click', handler)
    // })
    // 以上代码封装到 useClickOutside.ts 处理函数中

    return {
      dropdownRef,
      isOpen,
      toggleOpen
    }
  }
})
</script>

<style></style>
