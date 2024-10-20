// import { createApp } from 'vue'
// import App from './App.vue'
// import router from './router'
// import store from './store'

// createApp(App).use(store).use(router).mount('#app')

import { createApp } from 'vue'
import App from './App.vue'
import store from './store'
// 在 .vue 文件调用 路由router 和 状态管理器store ，是用它们固有的方法 useRouter 和 useStore（import）
// 在 .ts 文件调用 路由router 和 状态管理器store ，是用文件路径的方式（import）

import axios from 'axios'

// -------------------------------------------------------------------------
// 以下这部分的创建路由，相当于 引入的 import router from './router'
import { createRouter, createWebHistory } from 'vue-router'
// createWebHistory 路由，现代浏览器常用的
import Home from './views/Home.vue'
import Login from './views/Login.vue'

// 创建路由
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/', // 路径
      name: 'home', // 别名
      component: Home // 路由组件
    },
    {
      path: '/login',
      name: 'login',
      component: Login,
      meta: { redirectAlreadyLogin: true } // 路由元信息，可以作为当前路由的判断标识（用于导航守卫具体跳转到哪些页面去）
    },
    {
      path: '/column/:id', // 可在路径后面添加动态路由，: 后面跟着的 id 就是一个动态变量
      name: 'column',
      component: () => import('./views/ColumnDetail.vue')
    },
    {
      path: '/create',
      name: 'create',
      component: () => import('./views/CreatePost.vue'),
      meta: { requiredLogin: true }
    },
    {
      path: '/signup',
      name: 'signup',
      component: () => import('./views/Signup.vue'),
      meta: { redirectAlreadyLogin: true }
    },
    {
      path: '/posts/:id',
      name: 'post',
      component: () => import('./views/PostDetail.vue')
    }
  ]
})

// 路由前置导航守卫（用于路由跳转之前的判断）
// router.beforeEach((to, from, next) => {
//   // to 这是个对象，路由准备跳转到那里去的
//   // from 这是个对象，路由从那里来的
//   // next 这是个函数，必须执行
//   if (to.name !== 'login' && !store.state.user.isLogin) {
//     next({ name: 'login' })
//   } else {
//     // 其他条件下必须写 next() ，才能保证路由跳转
//     next()
//     // 禁止路由跳转 next(false)
//     // next(false)
//   }
// })

// 添加路由守卫（使用元信息）
router.beforeEach((to, from, next) => {
  // 持久化登录
  const { user, token } = store.state
  const { requiredLogin, redirectAlreadyLogin } = to.meta

  if (user.isLogin) {
    if (redirectAlreadyLogin) {
      // 已登录，如果要去往登录页或者注册页的话，就直接跳转到主页
      next('/')
    } else {
      next()
    }
  } else {
    if (token) {
      // 未登录但是有 token ，先去 axios 请求后端 api 接口
      axios.defaults.headers.common.Authorization = `Bearer ${token}`
      store
        .dispatch('fetchCurrentUser')
        .then(() => {
          if (redirectAlreadyLogin) {
            // 请求成功，证明 token 有效，并且也显示“已登录”状态了，如果要去往登录页或者注册页的话，就直接跳转到主页
            next('/')
          } else {
            next()
          }
        })
        .catch(err => {
          // 请求失败，证明 token 无效，那么就清除跟 token 有关的数据，最后再跳转到登录页
          console.error(err)
          localStorage.removeItem('token')
          store.commit('logout')
          next('/login')
        })
    } else {
      if (requiredLogin) {
        // 未登录并且没有 token ，如果要去往创建文章页（创建文章页需要登录后才能访问），就直接跳转到登录页
        next('/login')
      } else {
        next()
      }
    }
  }
})
// 以上这部分的创建路由，相当于 引入的 import router from './router'
// -------------------------------------------------------------------------

// -----------------------------------------------------------------------
// 以下部分为异步请求
// 异步获取api接口：方法一（一个完整的api地址）
// axios.get('http://apis.imooc.com/api/columns?icode=5FC1C7F14A06E816').then(res => {
//   console.log(res.data)
// })

// 异步获取api接口：方法二（提取共用的api地址）
// api 公共前缀地址
axios.defaults.baseURL = 'http://apis.imooc.com/api/'

// 请求后端api接口之前的判断（拦截器）
// api 公共传参（固定写法），这里是把公共的传参 icode 写进去
// 下面的 icode 值是从慕课网获取的 token 值，可以在课程右侧的项目接口校验码找到
axios.interceptors.request.use(config => {
  // 请求api接口之前，先弹出 加载效果
  store.commit('setLoading', true)
  // 请求api接口之前，先把上一次的全局状态 store.state.error.status 设置为 false（才能保证每次报错时会弹出提示框）
  store.commit('setError', { status: false })

  // get 请求，icode 添加到 url 中
  config.params = { ...config.params, icode: '52D0735F071ACF72' }
  // 其他请求，icode 添加到 body 中
  // 如果是上传文件，icode 添加到 FormData 中
  if (config.data instanceof FormData) {
    config.data.append('icode', '52D0735F071ACF72')
  } else {
    // 普通的 body 对象，icode 添加到 data 中
    config.data = { ...config.data, icode: '52D0735F071ACF72' }
  }
  return config
})

// 请求后端api接口之后的判断（拦截器）
axios.interceptors.response.use(
  // config 成功的回调
  config => {
    store.commit('setLoading', false)
    return config
  },
  // err 失败的回调
  err => {
    const { error } = err.response.data
    store.commit('setError', { status: true, message: error })
    store.commit('setLoading', false)
    return Promise.reject(err.response.data)
    // 上面的 return Promise.reject() 一定要写
    // 外部组件请求 api 接口失败，调用它的时候，还必须 .catch() 来使用；否则在浏览器的打印中，会报一个无相关紧要的出错
  }
)

// // 真正调接口（不传参）
// axios.get('/columns').then(res => {
//   console.log(res.data)
// })
// // 真正调接口（传参）
// axios.get('/columns', { params: { key: 'hello' } }).then(res => {
//   console.log(res.data)
// })
// 以上部分为异步请求
// -----------------------------------------------------------------------

// ------------------------------------------------------------------------
// 以下部分为 async await
// async function hello() {
//   return 'Hello'
// }
// console.log(hello()) // 返回 Promise 对象
// hello().then(res => {
//   console.log(res)
// })

// async function hello() {
//   // async 跟着函数（名）
//   // await 在函数体内，await 后面跟着 promise 对象
//   const greeting = await Promise.resolve('Hello')
//   return greeting
// }
// console.log(hello()) // 返回 Promise 对象
// hello().then(res => {
//   console.log(res)
// })
// 以上部分为 async await
// -----------------------------------------------------------------------
createApp(App)
  .use(store)
  .use(router)
  .mount('#app')
