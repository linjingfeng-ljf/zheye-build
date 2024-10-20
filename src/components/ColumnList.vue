<template>
  <div class="row">
    <div v-for="column in columnList" :key="column._id" class="col-4 mb-4">
      <div class="card h-100 shadow-sm">
        <div class="card-body text-center">
          <img
            :src="column.avatar && column.avatar.fitUrl"
            :alt="column.title"
            class="rounded-circle border border-light my-3"
          />
          <h5 class="card-title">{{ column.title }}</h5>
          <p class="card-text text-left">{{ column.description }}</p>
          <!-- <a href="#" class="btn btn-outline-primary">进入专栏</a> -->
          <!-- <router-link :to="{ name: 'column', params: { id: column.id } }" class="btn btn-outline-primary"
            >进入专栏</router-link
          > -->
          <router-link :to="`/column/${column._id}`" class="btn btn-outline-primary">进入专栏</router-link>
          <!-- to 指向固定路由地址（字符串）；:to 指向动态路由地址（对象，模板字符串） -->
          <!-- js 路由跳转的写法，跟 router-link 标签的 :to 属性跳转写法一样的（对象形式） -->
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType, computed } from 'vue'
// defineComponent 在导出当前默认组件时使用，使当前组件的变量 方法 具有响应式
// PropType 将（数组，对象）构造函数，转换成类型，在变量的 type 属性上使用

import { ColumnProps } from '../store'
import { addColumnAvatar } from '../hooks/helper'
// 引入的是 .ts 文件，那么在路径上不用写 .ts 的后缀
// 引入的是 .vue 文件，那么在路径上要写 .vue 的后缀
// 引入的是默认函数或者组件，那么不用花括号 {} （在子组件中是 export default XXX）
// 引入的不是默认函数或者组件，那么要花括号 {} （在子组件中是 export XXX）

// 导出接口（有两个地方用到：一个是子组件在 props 里面声明变量时；一个是父组件传参时）
// export interface ColumnProps {
//   id: number
//   title: string
//   avatar?: string
//   // 设置图片可以选填
//   description: string
// }

// 导出当前组件
export default defineComponent({
  name: 'ColumnList',
  props: {
    list: {
      // type: Array as ColumnProps[], // Array 构造函数 不能被 as 声明为数组类型
      type: Array as PropType<ColumnProps[]>, // PropType 将 Array 构造函数转换成类型
      required: true
    }
  },
  setup(props) {
    // 写法一：修改属性（不带计算属性）
    // setup() 方法只有在初始化时才会执行，也就是说下面这种写法，只会在初始化时才会被调用
    // 但是子组件显然不应该如此，父组件可以多次传参，子组件跟随的参数也必须实时修改
    // 解决方法：“写法二” 的计算属性 computed
    // const columnList = props.list.map(column => {
    //   if (!column.avatar) {
    //     column.avatar = require('@/assets/column.jpg')
    //     // require 获取本地图片
    //     // @ 相当于 src 文件夹
    //   }
    //   return column
    // })

    // 写法二：修改属性（带计算属性）
    // 这种写法，推荐在子组件中使用
    // 子组件的参数可以实时跟随父组件的传参
    const columnList = computed(() => {
      return (
        // 注意：调用数组的方法时，先判断数组是否存在 &&
        props.list &&
        props.list.map(column => {
          // 多个地方使用，封装写法
          // if (!column.avatar) {
          //   column.avatar = { url: require('@/assets/column.jpg') }
          // } else {
          //   column.avatar.url = column.avatar.url + '?x-oss-process=image/resize,m_pad,h_50,w_50'
          // }
          addColumnAvatar(column, 50, 50)
          return column
        })
      )
    })

    return {
      columnList
    }
  }
})
</script>

<style scoped>
.card-body img {
  width: 50px;
  height: 50px;
}
</style>
