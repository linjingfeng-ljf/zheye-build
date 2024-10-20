<template>
  <div class="home-page">
    <!-- <h2>{{ biggerColumnLen }}</h2> -->
    <section class="py-5 text-center container">
      <div class="row py-lg-5">
        <div class="col-lg-6 col-md-8 mx-auto">
          <img src="../assets/callout.svg" alt="callout" class="w-50" />
          <h2 class="font-weight-light">随心写作，自由表达</h2>
          <p>
            <a href="#" class="btn btn-primary my-2">开始写文章</a>
          </p>
        </div>
      </div>
    </section>
    <h4 class="font-weight-bold text-center">发现精彩</h4>
    <Uploader
      action="/upload"
      :beforeUpload="beforeUpload"
      @file-uploaded="onFileUploaded"
      @file-loaded-error="onFileUploadedError"
    >
      <!-- 用了 slot 插槽 -->
      <h2>点击上传</h2>
      <template #loading>
        <div class="spinner-border" role="status">
          <span class="sr-only">Loading...</span>
        </div>
      </template>
      <!-- #success="dataProps" 前面的 #success 是插槽的标识 name 属性。后面的 dataProps ，接收来自子组件 slot 的传参 -->
      <template #success="dataProps">
        <img :src="dataProps.uploadedData.data.url" width="500" />
      </template>
    </Uploader>
    <column-list :list="list"></column-list>
    <button class="btn btn-outline-primary mt-2 mb-5 mx-auto btn-block w-25" @click="loadMorePage" v-if="!isLastPage">
      加载更多
    </button>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
// import { listData } from '../data/listData'
import { ResponseType, ImageProps } from '../store'
import createMessage from '../components/createMessage'
import ColumnList from '../components/ColumnList.vue'
import Uploader from '../components/Uploader.vue'
import useLoadMore from '../hooks/useLoadMore'

export default defineComponent({
  name: 'Home',
  components: {
    ColumnList,
    Uploader
  },
  setup() {
    const store = useStore()
    // const listData = computed(() => store.state.columns)
    const listData = computed(() => store.getters.getColumns)
    const biggerColumnLen = computed(() => store.getters.biggerColumnsLen)
    const total = computed(() => store.state.columns.total)
    // 将鼠标放在 computed 上面，提示文字显示它的类似是 ComputedRef ，在 total 传入 useLoadMore 的时候，useLoadMore.ts 的文件需要调用 ComputedRef 类型，通过 from 'vue
    const currentPage = computed(() => store.state.columns.currentPage)

    // 在初始化的 onMounted 钩子函数里面，获取后端api接口数据
    onMounted(() => {
      // store.dispatch('fetchColumns')
      store.dispatch('fetchColumns', { currentPage: 1, pageSize: 3 })
      // dispatch 是固定写法，它去调用 store 里面的 actions 方法（异步）
      // fetchColumns 则对应着 actions 里面的方法名
      // { pageSize: 3 } 参数
    })

    // 上传前，先对文件进行判断
    const beforeUpload = (file: File) => {
      const isPNG = file.type === 'image/png'
      if (!isPNG) {
        createMessage('上传图片只能是 PNG 格式', 'error')
      }
      return isPNG
    }

    // 上传文件的成功回调
    const onFileUploaded = (rawData: ResponseType<ImageProps>) => {
      createMessage(`上传图片成功，ID为${rawData.data._id}`, 'success')
    }

    // 上传文件的失败回调
    const onFileUploadedError = (err: any) => {
      createMessage('上传失败', 'error')
      console.log(err)
    }

    const { loadMorePage, isLastPage } = useLoadMore('fetchColumns', total, {
      pageSize: 3,
      currentPage: currentPage.value ? currentPage.value + 1 : 2 // 这个变量表示，首页加载到了第几页。第一次传入的值为2，之后再重新打开这个页面时，它会拿到加载到第几页
    })

    return {
      list: listData,
      biggerColumnLen,
      beforeUpload,
      onFileUploaded,
      onFileUploadedError,
      loadMorePage,
      isLastPage
    }
  }
})
</script>
