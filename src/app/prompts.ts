export const effects = {
  auto: '自动匹配',
  silk: '流光',
  sunset: '落日',
  orbit: '星旋',
}

export type Prompt = {
  id: string
  name: string
  body: string
  effect: keyof typeof effects
}

export const defaultPrompts: Prompt[] = [
  {
    id: 'prompt:silk',
    name: '极光流纱',
    body: '用细密的光丝织出一条半透明的极光。让薄荷绿和冰蓝色的丝带沿深蓝夜空缓缓起伏，在交叠处泛出柔白的光。点缀少量星尘，保持镜头静止，让波峰自然地向前流动。',
    effect: 'auto',
  },
  {
    id: 'prompt:sunset',
    name: '落日山海',
    body: '画一轮杏黄色的落日，悬在层层远山之间。天空从珊瑚粉过渡到暖橙，几只飞鸟掠过山谷。让湖面泛起细碎的波纹，夕阳的倒影随水波明灭。',
    effect: 'auto',
  },
  {
    id: 'prompt:orbit',
    name: '星尘漩涡',
    body: '在深邃的靛蓝色宇宙中，用数千颗金色和淡紫色的粒子勾勒出倾斜的螺旋星系。星尘围绕明亮的核心缓慢旋转，内圈比外圈转得更快，少数亮星交替闪烁。',
    effect: 'auto',
  },
]
