// 图片 img 的渲染显示
import { ColumnProps, UserProps, ImageProps, PostProps } from '../store'
type useFitUrlType = (data: ImageProps, width: number, height: number, format?: string[]) => void

export const generateFitUrl: useFitUrlType = (data: ImageProps, width: number, height: number, format = ['m_pad']) => {
  if (data && data.url) {
    const formatStr = format.reduce((prev, current) => {
      return current + ',' + prev
    }, '')
    // 数组的 .reduce 方法（有两个参数：第一个是箭头函数，第二个是初次循环的 prev 值）
    // prev 上一次的返回结果（也就是上一次的 return current + ',' + prev ）
    // current 当前循环的数组元素
    // 最后一个 '' 是初次循环的 prev 值
    data.fitUrl = data.url + `?x-oss-process=image/resize,${formatStr}h_${height},w_${width}`
  } else {
    data.fitUrl = require('@/assets/column.jpg')
  }
}

export function addColumnAvatar(data: ColumnProps | UserProps, width: number, height: number) {
  if (data.avatar) {
    generateFitUrl(data.avatar, width, height)
  } else {
    // 传入的 data 有两种类型：ColumnProps 和 UserProps（根据不同的类型显示不同的图片）
    // data as ColumnProps 先把 data 断言为 ColumnProps ，找到 ColumnProps 有，而 UserProps 没有的属性，就是 title
    // parseCol.title 如果存在，那么就是 ColumnProps 类型，就显示 @/assets/column.jpg
    const parseCol = data as ColumnProps
    data.avatar = {
      fitUrl: require(parseCol.title ? '@/assets/column.jpg' : '@/assets/avatar.jpg')
    }
  }
}

// -----------------------------------------------------------------------

// 上传图片前的判断
type ErrorType = 'format' | 'size' | null
interface CheckCondition {
  format?: string[]
  size?: number
}
interface beforeUploadCheckReturn {
  passed: boolean
  error: ErrorType
}
type beforeUploadCheckType = (file: File, condition: CheckCondition) => beforeUploadCheckReturn
// 返回是对象类型时，不能只是简单的写 {} 或者 object ，而是要写 interface 的接口，具体写明对象里面的属性

export const beforeUploadCheck: beforeUploadCheckType = (file: File, condition: CheckCondition) => {
  const { format, size } = condition
  const isValidFormat = format ? format.includes(file && file.type) : true
  const isValidSize = size ? file.size / 1024 / 2014 < size : true
  let error: ErrorType = null
  if (!isValidFormat) {
    error = 'format'
  }
  if (!isValidSize) {
    error = 'size'
  }
  return {
    passed: isValidFormat && isValidSize,
    error
  }
}

// ---------------------------------------------------------------------------------

// 例子：数组转对象，对象转数组
interface TestProps {
  _id: string
  name: string
}

const dataArr: TestProps[] = [
  { _id: '1', name: 'a' },
  { _id: '2', name: 'b' }
]

// T 用到的是泛型，固定传参 arr 是什么类型的数组
// <T extends { _id: string }> 约束 T 默认有 _id: string 的属性
export const arrToObj = <T extends { _id: string }>(arr: Array<T>) => {
  // export const arrToObj = <T extends PostProps>(arr: Array<T>) => {
  // <T extends PostProps>(arr: Array<T> 配合 store/index.ts 文件的 createPost 函数参数类型修改

  // 数组的 reduce 方法，第一个参数是箭头函数，函数内的 prev 表示上一次循环的返回值，current 表示这次循环的当前值；第二个参数是第一次循环的当前值
  return arr.reduce((prev, current) => {
    if (current._id) {
      prev[current._id] = current // 将数组的每一个元素，转换成对象的每一个属性
    }
    return prev
  }, {} as { [key: string]: T }) // as 对初始值类型断言，[key: string] 整个表示对象属性里的键，key 是关键字，string 是数据类型；T 是要跟随传参数组的元素的
}
// console.log('数组转对象', arrToObj(dataArr))

const dataObj: { [key: string]: TestProps } = {
  // [key: string] 整个表示对象属性里的键，key 是关键字，string 是数据类型
  1: { _id: '1', name: 'a' },
  2: { _id: '2', name: 'b' }
}

// T 用到的是泛型，固定传参 obj 是什么类型的对象
// [key: string] 整个表示对象属性里的键，key 是关键字，string 是数据类型
export const objToArr = <T>(obj: { [key: string]: T }) => {
  return Object.keys(obj).map(
    // Object.keys(obj) 获取 obj 所有的键，组成数组
    // map 循环，通过 key 键，找到对应的属性值，最后再重新组成有属性值的数组
    key => obj[key]
  )
}
// console.log('对象转数组', objToArr(dataObj))
