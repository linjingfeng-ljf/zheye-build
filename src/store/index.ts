import { createStore, Commit } from 'vuex'
import axios, { AxiosRequestConfig } from 'axios'
import { arrToObj, objToArr } from '../hooks/helper'

// <P = {}> 传入一个泛型，动态改变 data 属性的类型
export interface ResponseType<P> {
  code: number
  msg: string
  data: P
}

export interface ImageProps {
  _id?: string
  url?: string
  createdAt?: string
  fitUrl?: string
}

export interface ColumnProps {
  _id: string
  title: string
  avatar?: ImageProps
  description: string
}

export interface UserProps {
  isLogin: boolean
  nickName?: string
  _id?: string
  column?: string
  email?: string
  avatar?: ImageProps
  description?: string
}

export interface PostProps {
  _id?: string
  title?: string
  excerpt?: string
  content?: string
  image?: ImageProps | string
  createdAt?: string
  column?: string
  author?: string | UserProps
  isHTML?: boolean
}

export interface GlobalErrorProps {
  status: boolean
  message?: string
}

interface ListProps<P> {
  [id: string]: P
  // [id: string] 整个表示对象属性里的键，id 是关键字，string 是数据类型
  // P 是属性的类型，用到了泛型，可以是自定义类型
}

// 创建所有数据的大类型
export interface GlobalDataProps {
  token: string
  loading: boolean
  // columns:  ColumnProps[]
  // posts: PostProps[]
  // columns: ListProps<ColumnProps>
  // posts: ListProps<PostProps>
  columns: { data: ListProps<ColumnProps>; currentPage: number; total: number }
  posts: { data: ListProps<PostProps>; loadedColumns: string[] }
  user: UserProps
  error: GlobalErrorProps
}

// 使用 async await axios 获取后端api接口
// 提取公共函数出来
const getAndCommit = async (url: string, mutationName: string, commit: Commit) => {
  // 如果不知道 commit 是什么类型，可以把鼠标放在原来没封装的 commit 上，它就会提示类型了
  // commit('setLoading', true) // 开始加载
  const { data } = await axios.get(url)
  // await axios.get(url) 相当于成功返回的 res
  // const { data } 相当于 res.data
  // await new Promise(resolve => setTimeout(resolve, 3000)) // 故意延时3秒
  // await 后面一定跟着 promise 对象，而 resolve 是固定写法，箭头函数体里面是个延时函数
  commit(mutationName, data)
  // commit('setLoading', false) // 结束加载
  return data
  // getAndCommit 调用之后会返回一个 promise 对象，想要获取这里的 data ，必须通过 promise对象.then(res=>console.log(res))
}

const postAndCommit = async (url: string, mutationName: string, commit: Commit, payload: any) => {
  const { data } = await axios.post(url, payload)
  commit(mutationName, data)
  return data
  // postAndCommit 调用之后会返回一个 promise 对象，想要获取这里的 data ，必须通过 promise对象.then(res=>console.log(res))
}

// 这个方法封装了不同类型的请求（get post patch），所以上面两种请求（get post）没有用到了
// 传参 或者 不同类型的请求，都是在 config 中修改的
const asyncAndCommit = async (
  url: string,
  mutationName: string,
  commit: Commit,
  config: AxiosRequestConfig = { method: 'get' },
  // config 默认是 AxiosRequestConfig 类型，而 AxiosRequestConfig 默认又是 { method: 'get' }
  extraData?: any
) => {
  const { data } = await axios(url, config)
  if (extraData) {
    commit(mutationName, { data, extraData })
  } else {
    commit(mutationName, data)
  }
  return data
  // asyncAndCommit 调用之后会返回一个 promise 对象，想要获取这里的 data ，必须通过 promise对象.then(res=>console.log(res))
}

export default createStore<GlobalDataProps>({
  // 状态
  state: {
    // localStorage.getItem('token') 从浏览器本地获取数据
    token: localStorage.getItem('token') || '',
    loading: false,
    // columns: [],
    // posts: [],
    // columns: {},
    // posts: {},
    columns: { data: {}, currentPage: 0, total: 0 }, // data 用于存储首页的每一个专栏；currentPage 用于判断请求到第几页，避免下次重复调用；total 用于记录总数
    // 数组扁平化管理，将数组转换成对象 columns: { data: { _id: {} }, currentPage: 0, total: 0, columnsID: [ _id ] }, // data 里面的每一个属性就是原来数组的元素，columnsID 用来存放 data 对应的属性键 _id，它的作用是间接给对象的属性排序的
    // 参考网上例子： https://redux.js.org/usage/structuring-reducers/normalizing-state-shape
    posts: { data: {}, loadedColumns: [] }, // data 用于存储专栏页所有的文章；loadedColumns 用于是否请求过文章的接口，避免下次重复调用（数组里面存放着每一个专栏的id，而不是文章的id）
    user: { isLogin: false },
    error: { status: false }
  },

  // 修改 state 状态（直接），同步修改变量
  // 没有异步请求后端 api 接口的，使用 mutations 方法
  mutations: {
    // 不传参
    // login(state) {
    //   state.user = { isLogin: true, name: 'abc', id: 1, columnId: 1 }
    // },

    // 传参
    // state 是必填，获取变量状态
    // newPost 是传参，选填
    fetchColumns(state, rawData) {
      // state.columns = rawData.data.list
      // state.columns = arrToObj(rawData.data.list)
      // state.columns.data = arrToObj(rawData.data.list)
      // state.columns.isLoaded = true
      const { data } = state.columns
      const { list, count, currentPage } = rawData.data
      state.columns = {
        data: { ...data, ...arrToObj(list) },
        total: count,
        currentPage: currentPage * 1 // currentPage * 1  类型隐式转换，将 string 类型转换为 number 类型
      }
    },
    fetchColumn(state, rawData) {
      // state.columns = [rawData.data]
      // state.columns[rawData.data._id] = rawData.data
      state.columns.data[rawData.data._id] = rawData.data
    },
    // fetchPosts(state, rawData) {
    //   // state.posts = rawData.data.list
    //   state.posts = arrToObj(rawData.data.list)
    // },
    fetchPosts(state, { data: rawData, extraData: columnId }) {
      // { data: rawData, extraData: columnId } 整体表示从对象中获取属性
      // data 和 extraData 是对象的属性，rawData 和 columnId 是取了个别名
      state.posts.data = { ...state.posts.data, ...arrToObj(rawData.data.list) }
      // { ...state.posts.data, ...arrToObj(rawData.data.list) } 整体表示在原有的对象上，再添加一些对象的属性（... 表示把对象展开）
      state.posts.loadedColumns.push(columnId)
    },
    fetchPost(state, rawData) {
      // state.posts = [rawData.data]
      // state.posts[rawData.data._id] = rawData.data
      state.posts.data[rawData.data._id] = rawData.data
    },
    createPost(state, newPost) {
      // state.posts.push(newPost)
      // state.posts[newPost.data._id] = newPosts.data

      // 下面一行代码有bug：新增的文章会放在最下面（即新增的属性，放在对象的最后一位）
      // state.posts.data[newPost.data._id] = newPost.data

      // 解决方法1：将对象的最后一个属性，放在第一个位置
      const obj: { [key: string]: PostProps } = {}
      obj[newPost.data._id] = newPost.data
      state.posts.data = { ...obj, ...state.posts.data }

      // 解决方法2：先将对象转换为数组，再放进新增的元素，最后再转换为数组
      // const arr: PostProps[] = objToArr(state.posts.data)
      // arr.unshift(newPost.data)
      // state.posts.data = arrToObj(arr) // 配合 helper.ts 文件的 arrToObj 函数的参数类型修改

      // 解决方法3：在 posts 初始化数据结构时，除了给 posts 加 data 属性（对象），存放数据外；还应该给 posts 加 postsID 属性（数组），用来给 data 对象里面的属性排序
      // 推荐：方法3 > 方法1 > 方法2
    },
    updatePost(state, { data }) {
      // state.posts = state.posts.map(item => {
      //   if (item._id === data._id) {
      //     return data
      //   } else {
      //     return item
      //   }
      // })
      // state.posts[data._id] = data
      state.posts.data[data._id] = data
    },
    deletePost(state, { data }) {
      // state.posts = state.posts.filter(item => item._id !== data._id)
      // delete state.posts[data._id]
      delete state.posts.data[data._id]
    },
    setLoading(state, status) {
      state.loading = status
    },
    login(state, rawData) {
      const { token } = rawData.data
      state.token = token
      localStorage.setItem('token', token)
      // localStorage.setItem() 在浏览器本地设置数据
      axios.defaults.headers.common.Authorization = `Bearer ${token}`
      // 登录成功后，将以后每一次 axios 请求的头部标签 headers 设置默认值 `Bearer ${token}`
    },
    logout(state) {
      // 退出登录时，清除跟 token 有关的数据
      state.token = ''
      state.user = { isLogin: false }
      localStorage.removeItem('token')
      delete axios.defaults.headers.common.Authorization
    },
    fetchCurrentUser(state, rawData) {
      state.user = { isLogin: true, ...rawData.data }
    },
    setError(state, e: GlobalErrorProps) {
      state.error = e
    }
  },

  // 修改 state 状态（间接），先调用 actions 的方法，再调用 mutations 的方法，从而修改 state 状态，异步修改变量
  // 异步请求后端 api 接口的，使用 actions 方法
  actions: {
    // // 不传参
    // // context 是必填，获取状态管理器对象（还不是真实的对象实例，只是很像而已）
    // fetchColumns(context) {
    //   // axios 异步获取 api 接口
    //   axios.get('/columns').then(res => {
    //     // context.commit 调用上面的 mutations 同步方法，fetchColumns 就是具体的方法名
    //     context.commit('fetchColumns', res.data)
    //   })
    // },

    // // 传参
    // // {context} 是必填，获取状态管理器对象（还不是真实的对象实例，只是很像而已）
    // // cid 是传参，选填
    // fetchColumn({ commit }, cid) {
    //   axios.get(`/columns/${cid}`).then(res => {
    //     // commit 调用上面的 mutations 同步方法，fetchColumn 就是具体的方法名
    //     commit('fetchColumn', res.data)
    //   })
    // },
    // fetchPosts(content, cid) {
    //   axios.get(`/columns/${cid}/posts`).then(res => {
    //     content.commit('fetchPosts', res.data)
    //   })
    // }

    // { commit } 是去调用 mutations 的同步方法
    fetchColumns({ state, commit }, params = { currentPage: 1, pageSize: 6 }) {
      // return getAndCommit('/columns', 'fetchColumns', commit)
      // return asyncAndCommit('/columns', 'fetchColumns', commit)
      // if (!state.columns.isLoaded) {
      //   return asyncAndCommit('/columns', 'fetchColumns', commit)
      // }
      if (state.columns.currentPage < params.currentPage) {
        return asyncAndCommit(
          `/columns?currentPage=${params.currentPage}&pageSize=${params.pageSize}`,
          'fetchColumns',
          commit
        )
      }

      // 这里 return 返回的是一个 promise 对象
      // promise 对象供调用的时候，返回成功 .then() 或者失败 .catch() ，在回调函数中写逻辑代码
    },
    fetchColumn({ state, commit }, cid) {
      // return getAndCommit(`/columns/${cid}`, 'fetchColumn', commit)
      // return asyncAndCommit(`/columns/${cid}`, 'fetchColumn', commit)
      if (!state.columns.data[cid]) {
        return asyncAndCommit(`/columns/${cid}`, 'fetchColumn', commit)
      }
    },
    fetchPosts({ state, commit }, cid) {
      // return getAndCommit(`/columns/${cid}/posts`, 'fetchPosts', commit)
      // return asyncAndCommit(`/columns/${cid}/posts`, 'fetchPosts', commit)
      if (!state.posts.loadedColumns.includes(cid)) {
        return asyncAndCommit(`/columns/${cid}/posts`, 'fetchPosts', commit, { method: 'get' }, cid)
      }
    },
    fetchPost({ state, commit }, id) {
      // return getAndCommit(`/posts/${id}`, 'fetchPost', commit)
      // return asyncAndCommit(`/posts/${id}`, 'fetchPost', commit)
      const currentPost = state.posts.data[id]
      if (!currentPost || !currentPost.content) {
        // 文章不存在 或者 文章的详细信息content 不存在，则都要重新请求接口
        return asyncAndCommit(`/posts/${id}`, 'fetchPost', commit)
      } else {
        // 文章已经请求过了，需要返回一个 Promise 对象，人为手动增加，Promise.resolve({ data: currentPost })
        return Promise.resolve({ data: currentPost })
      }
    },
    fetchCurrentUser({ commit }) {
      // return getAndCommit('user/current', 'fetchCurrentUser', commit)
      return asyncAndCommit('user/current', 'fetchCurrentUser', commit)
    },
    login({ commit }, payload) {
      // return postAndCommit('/user/login', 'login', commit, payload)
      return asyncAndCommit('/user/login', 'login', commit, { method: 'post', data: payload })
    },
    createPost({ commit }, payload) {
      // return postAndCommit('/posts', 'createPost', commit, payload)
      return asyncAndCommit('/posts', 'createPost', commit, { method: 'post', data: payload })
      // 这里 return 返回的是一个 promise 对象
      // promise 对象供调用的时候，返回成功 .then() 或者失败 .catch() ，在回调函数中写逻辑代码
    },
    updatePost({ commit }, { id, payload }) {
      return asyncAndCommit(`/posts/${id}`, 'updatePost', commit, { method: 'patch', data: payload })
      // get 与 post 与 patch 的区别：
      // get：不带参数的请求
      // post：带参数的请求，修改的是所有参数
      // patch：带参数的请求，修改的是部分参数
    },
    deletePost({ commit }, id) {
      return asyncAndCommit(`/posts/${id}`, 'deletePost', commit, { method: 'delete' })
    },
    // 这是个可以连续调用多个 actions 方法的函数
    // { dispatch } 是去调用 actions 的异步方法
    loginAndFetch({ dispatch }, loginData) {
      // 先调用 dispatch 的一个方法，在它返回的 promise 对象中，再调用 dispatch 的另一个方法
      // 下面的两个 return 可以不填
      return dispatch('login', loginData).then(res => {
        dispatch('fetchCurrentUser')
        return res
      })
    }
  },

  modules: {},

  // 上面 state 状态的计算属性（动态变化）
  getters: {
    // 不传参（相当于一个函数）
    biggerColumnsLen(state) {
      // return state.columns.filter(item => +item._id > 2).length
      return objToArr(state.columns.data).filter(item => +item._id > 2).length
      // +item._id 将字符串 换成 数值
    },

    // 传参（属性对应着一个箭头函数，这个箭头函数的参数是 state 状态）
    // 箭头函数体里面又是一个箭头函数，内箭头的参数是 外部传参，逻辑在内箭头函数体里面写
    getColumnById: state => (id: string) => {
      // return state.columns && state.columns.find(item => item._id === id)
      return state.columns.data[id]
      // 注意：调用数组的方法时，先判断数组是否存在 &&
      // Number(item._id) 将字符串 换成 数值
    },
    getPostsByCid: state => (cid: string) => {
      // return state.posts && state.posts.filter(item => item.column === cid)
      return objToArr(state.posts.data).filter(item => item.column === cid)
      // 注意：调用数组的方法时，先判断数组是否存在 &&
    },
    getCurrentPost: state => (id: string) => {
      // return state.posts && state.posts.find(item => item._id === id)
      return state.posts.data[id]
      // 注意：调用数组的方法时，先判断数组是否存在 &&
    },
    getColumns: state => {
      return objToArr(state.columns.data)
    }
  }
})
