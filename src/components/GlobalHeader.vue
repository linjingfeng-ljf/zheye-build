<template>
  <nav class="navbar navbar-dark bg-primary justify-content-between mb-4 px-4">
    <!-- <a class="navbar-brand" href="#">者也专栏</a> -->
    <router-link class="navbar-brand" to="/">者也专栏</router-link>
    <!-- router-link 路由跳转标签，相当于 a 标签 -->
    <!-- to="/" 属性 相当于 href="#" 属性，具体跳转到哪里去 -->
    <!-- to 指向固定路由地址（字符串）；:to 指向动态路由地址（对象，模板字符串） -->
    <ul v-if="!user.isLogin" class="list-inline mb-0">
      <li class="list-inline-item">
        <!-- <a href="#" class="btn btn-outline-light my-2">登录</a> -->
        <router-link to="/login" class="btn btn-outline-light my-2">登录</router-link>
      </li>
      <li class="list-inline-item">
        <!-- <a href="#" class="btn btn-outline-light my-2">注册</a> -->
        <router-link to="/signup" class="btn btn-outline-light my-2">注册</router-link>
      </li>
    </ul>
    <ul v-else class="list-inline mb-0">
      <li class="list-inline-item">
        <!-- <a href="#" class="btn btn-outline-light my-2">你好 {{user.name}}</a> -->
        <!-- <Dropdown :title="`你好 ${user.name}`" /> -->
        <Dropdown :title="`你好 ${user.nickName}`">
          <DropdownItem>
            <router-link to="/create" class="dropdown-item">新建文章</router-link>
            <!-- 没有传参时，是 to -->
          </DropdownItem>
          <DropdownItem>
            <router-link :to="`/column/${user.column}`" class="dropdown-item">我的专栏</router-link>
            <!-- 有传参时，是 :to ，双引号里面可以是字符串模板 -->
          </DropdownItem>
          <DropdownItem :disabled="true">
            <a href="#" class="dropdown-item">编辑资料</a>
          </DropdownItem>
          <!-- 子组件传参如果是 布尔值并且为true 的话，都可以简写 -->
          <DropdownItem disabled>
            <a href="#" class="dropdown-item">退出登录</a>
          </DropdownItem>
        </Dropdown>
      </li>
    </ul>
  </nav>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue'
// defineComponent 在导出当前默认组件时使用，使当前组件的变量 方法 具有响应式
// PropType 将（数组，对象）构造函数，转换成类型，在变量的 type 属性上使用

import Dropdown from './Dropdown.vue'
import DropdownItem from './DropdownItem.vue'
import { UserProps } from '../store'

// 导出传参接口（有两个地方用到：一个是子组件在 props 里面声明变量时；一个是父组件传参时）
// export interface UserProps {
//   isLogin: boolean
//   name?: string
//   id?: number
// }

// 导出当前子组件
export default defineComponent({
  name: 'GlobalHeader',
  components: {
    Dropdown,
    DropdownItem
  },
  props: {
    user: {
      // type: Object as UserProps, // Object 构造函数 不能被 as 声明为对象类型
      type: Object as PropType<UserProps>, // PropType 将 Object 构造函数转换成类型
      required: true
    }
  }

  // 如果从父组件传进来的参数，不需要修改的话，是没必要在 setup() 方法里面返回当前值的
  // setup () {
  //   return {
  //     user
  //   }
  // }
})
</script>

<style></style>
