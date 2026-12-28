const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function createMeadow(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const root = document.documentElement
  const buffers: WebGLBuffer[] = []
  function error(message: string | null): never {
    throw new Error(message || 'WebGL error')
  }
  function program(vs: string, fs: string) {
    const p = gl.createProgram() || error('Cannot create program')
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const shader = gl.createShader(type) || error('Cannot create shader')
      gl.shaderSource(
        shader,
        '#version 300 es\nprecision highp float;\n' + source,
      )
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        error(gl.getShaderInfoLog(shader))
      gl.attachShader(p, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      error(gl.getProgramInfoLog(p))
    return p
  }
  const screenVS = `
out vec2 uv;
void main(){
  uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`
  const noise = `
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
       mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}`
  const sky = program(
    screenVS,
    `
in vec2 uv;
uniform float aspect;
uniform float seconds;
uniform float night;
out vec4 pixel;
${noise}
void main(){
  float h=clamp((uv.y-.48)*1.95,0.,1.);
  vec3 c=mix(vec3(.985,.625,.566),vec3(.918,.68,.626),smoothstep(0.,.72,h));
  c=mix(c,vec3(.765,.575,.623),pow(h,3.));
  vec2 p=vec2(uv.x*aspect-seconds*.005,uv.y);
  c+=.025*(noise2(p*vec2(3.,38.))-.5)+.016*(noise2(p*vec2(8.,75.))-.5);
  vec2 sun=(uv-vec2(.066, .59 + .172*night))*vec2(aspect,1.);
  sun.y+=.024;
  float d=length(sun);
  c+=vec3(1.,.83,.32)*(.26*exp(-d*5.)+.65*exp(-d*24.));
  c=mix(c,vec3(1.),1.-smoothstep(.032,.034,max(abs(sun.x),abs(sun.y))));
  if (night > .5) {
    c = mix(vec3(.56,.38,.54),vec3(.075,.096,.245),pow(h,.52));
    vec2 pos = uv*vec2(aspect,1.)*47.;
    float star = hash(floor(pos));
    vec2 v=fract(pos)-.2-.6*vec2(star,hash(floor(pos)+8.));
    if (star>.89) c+=smoothstep(.08,.35,h)*(.45+.21*sin(star*256.+seconds*1.5))*(1.-smoothstep(.012,.068,length(v)));
    c+=vec3(.46,.51,.86)*exp(-d*12.)*.7;
    c=mix(c,vec3(.94,.965,1.),1.-smoothstep(.029,.031,max(abs(sun.x),abs(sun.y))));
  }
  c *= 1.-.28*smoothstep(.8,1.,uv.y);
  pixel=vec4(c,0.);
}`,
  )
  // Every blade, flower petal, cloud ledge and terrain tile is a 3D cuboid.
  // The last attribute identifies the shared sway pivot or cloud drift speed.
  const meadow = program(
    `
layout(location=0) in vec3 corner;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 center;
layout(location=3) in vec3 size;
layout(location=4) in vec3 tint;
layout(location=5) in vec4 motion;
uniform float seconds;
uniform float night;
uniform float aspect;
out vec3 color;
out float distanceZ;
void main(){
  float kind=motion.w;
  vec3 p=center+corner*size;
  vec3 n=normal;
  float focal=max(1.04,aspect*.46);
  if(kind==3.){
    // Drift a whole cloud together, keeping the side faces in perspective.
    float u=mod(motion.x+seconds*.7*motion.y+1.25,2.5)-1.25;
    p.x+=u*aspect*center.z/focal;
    p.y+=1.15;
    float light=n.y>.5?1.09:n.y<-.5?.80:n.x<-.5?1.12:.94;
    color=mix(tint*light+vec3(.045,.02,.02),vec3(1.,.80,.72),.18);
  } else {
    if(kind==1.||kind==2.){
float wave=seconds*1.34-motion.x*.66-motion.z*.74;
float a=(.078*sin(wave)+.04*sin(wave*1.8+seconds*.53)+.018*sin(seconds*3.5+motion.x*4.))*(kind==1.?.86:.55);
mat2 swing=mat2(cos(a),sin(a),-sin(a),cos(a));
p.xy=motion.xy+swing*(p.xy-motion.xy);
n.xy=swing*n.xy;
    }
    float field=.5+.25*sin(p.z*1.85+p.x*.57)+.25*cos(p.x*.81-p.z*.97);
    float light=mix(.64,1.,smoothstep(.23,.67,field));
    float sun=max(0.,dot(n,normalize(vec3(-.87,.62,.65))));
    float top=max(n.y,0.);
    float base=(kind==1.?mix(.58,1.,corner.y+.5):1.);
    vec3 warm=vec3(1.,.91,.56);
    color=tint*base*(vec3(.70,.695,.74)+light*(.48*sun+.30*top)*warm);
    if(kind==0. && size.y<.32)color*=.66+.34*light;
    if(kind==1.)color+=top*vec3(.11,.077,.017)*light;
    if(kind==2.)color=color*.9+.09*top;
    float fog=1.-exp(-max(0.,p.z-8.)*.021);
    float glow=1.-smoothstep(-1.,.52,p.x/p.z);
    color=mix(color,vec3(1.,.666,.475),fog*.87);
    color+=vec3(1.,.58,.16)*glow*smoothstep(7.,50.,p.z)*.38;
  }
  if(night>.5){
    if(kind==3.)color=color.bgr*vec3(.31,.32,.46)+vec3(.04,.04,.11);
    else {
float luma=dot(color,vec3(.28,.58,.14));
color=mix(color,vec3(luma),.17)*vec3(.29,.45,.69)+vec3(.015,.028,.13);
color+=max(n.y,0.)*vec3(.04,.062,.12);
if(kind==2.)color+=tint*vec3(.23,.14,.28);
color+=vec3(.16,.09,.18)*smoothstep(16.,52.,p.z);
    }
  }
  float z=p.z;
  gl_Position=vec4(2.*p.x*focal/aspect,2.*(p.y-1.86)*focal-.025*z,1.005*z-.5,z);
  distanceZ=kind==3.?80.:z;
}
`,
    `
in vec3 color;
in float distanceZ;
out vec4 pixel;
void main(){
  float coc=smoothstep( .248,.445,1./distanceZ);
  pixel=vec4(color,coc);
}`,
  )
  const finish = program(
    screenVS,
    `
uniform sampler2D frame;
uniform vec2 resolution;
in vec2 uv;
out vec4 pixel;
${noise}
void main(){
  vec4 base=textureLod(frame,uv,0.);
  vec3 col=base.rgb;
  // Gather a small aperture in the near field, leaving the horizon sharp.
  float blur=max(base.a,.82*textureLod(frame,uv,3.).a);
  if(blur>.02) {
    float r=blur*resolution.y*.018;
    float lod=clamp(log2(max(1.,r*.42)),0.,3.);
    vec3 acc=vec3(0.);
    for(int i=0;i<12;i++){
float a=float(i)*2.4;
vec2 off=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/12.);
acc+=textureLod(frame,uv+off*r/resolution,lod).rgb;
    }
    col=mix(col,acc/12.,smoothstep(.02,.18,blur));
  }
  vec3 bloom=textureLod(frame,uv,4.).rgb;
  col+=.20*max(vec3(0.),bloom-.63);
  col*=1.0-.135*dot(uv-.5,uv-.5);
  col+=(hash(gl_FragCoord.xy)-.5)*.011;
  pixel=vec4(col,1.);
}`,
  )

  // Deterministic placement makes reset reproduce the same meadow.
  let seed = 970217
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const between = (a: number, b: number) => a + (b - a) * rand()
  const rgb = (c: number, k = 1) => [
    ((c >> 16) * k) / 255,
    (((c >> 8) & 255) * k) / 255,
    ((c & 255) * k) / 255,
  ]
  const cells: number[] = []
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number[],
    kind = 0,
    px = 0,
    py = 0,
    pz = 0,
  ) {
    cells.push(x, y, z, w, h, d, ...c, px, py, pz, kind)
  }
  function land(x: number, z: number) {
    const rise = Math.max(0, Math.min(1, (z - 12) / 10))
    return (
      Math.round(
        (0.055 * Math.sin(0.7 * x + 0.54 * z) +
          rise *
            (0.24 +
              0.38 * Math.sin(x * 0.29 + z * 0.21) +
              0.24 * Math.cos(0.36 * z) +
              0.74 * Math.sin(x * 0.1 + 0.4))) *
          10,
      ) / 10
    )
  }
  function trail(z: number) {
    return (
      0.19 +
      0.32 * Math.sin(z * 0.61) -
      0.19 * Math.cos(z * 0.29) +
      Math.max(0, z - 7) * 0.33
    )
  }
  function onTrail(x: number, z: number) {
    return (
      z < 9.9 &&
      Math.abs(x - trail(z)) < 0.98 - 0.021 * z + 0.07 * Math.sin(z * 4.4)
    )
  }
  // Ground tiles near the camera and successively larger voxels at distance.
  for (let z = 2.12; z < 41;) {
    const d = z < 8 ? 0.195 : z < 16 ? 0.32 : 0.72
    for (let x = -Math.ceil((z * 1.25) / d) * d; x < z * 1.25; x += d) {
      const path = onTrail(x, z),
        y = land(x, z)
      const band = 0.5 + 0.5 * Math.sin(z * 2.1 + x * 0.9)
      const color = path ? (band < 0.43 ? 0x465515 : 0x877520) : 0x53651a
      box(
        x,
        y - 0.87,
        z,
        d + 0.006,
        1.74,
        d + 0.006,
        rgb(color, between(0.68, 1.17)),
      )
    }
    z += d
  }
  const grass = [
    0x95a529, 0xb5b630, 0x869b1c, 0xa0ac20, 0xa0b131, 0xa8b333, 0x82941b,
    0xbfbd34,
  ]
  for (let z = 2.23; z < 35;) {
    const step = z < 9 ? 0.148 : z < 17 ? 0.22 : z < 26 ? 0.312 : 0.439
    for (let x = -z * 1.16; x < z * 1.16; x += step) {
      const u = x + step * between(-0.42, 0.42),
        v = z + step * between(-0.38, 0.38)
      const path = onTrail(u, v)
      if (path && rand() > 0.025) continue
      const y = land(u, v),
        w = step * between(0.64, 1.03)
      const h = path
        ? between(0.07, 0.21)
        : between(0.32, 0.7) + 0.073 * Math.sin(u * 3 + z * 2)
      const k =
        between(0.79, 1.12) * (0.87 + 0.14 * Math.sin(z * 1.64 + u * 0.81))
      const c = rgb(grass[Math.floor(rand() * grass.length)], k)
      box(u, y + h * 0.5 - 0.03, v, w, h + 0.06, w * 0.94, c, 1, u, y, v)
    }
    z += step
  }
  const petals = [
    0xfff8ef, 0xff678b, 0x5254de, 0xf34834, 0xffaf2f, 0x9a53ce, 0xff8799,
    0xffed4a,
  ]
  function flower(x: number, z: number, h: number, s: number, index: number) {
    const y = land(x, z),
      tint = rgb(petals[index], between(1.04, 1.23))
    const stem = rgb(0x52771a, between(0.9, 1.14))
    const angle = between(-0.65, 0.65)
    function part(
      dx: number,
      dy: number,
      dz: number,
      w: number,
      height: number,
      d: number,
      c: number[],
    ) {
      box(x + dx, y + dy, z + dz, w, height, d, c, 2, x, y, z)
    }
    part(0, h * 0.49, 0, s * 0.46, h, s * 0.46, stem)
    if (z < 10)
      part(s * 0.55, h * 0.55, 0, s, 0.49 * s, s * 0.64, rgb(0x7f9b2c))
    const center = rgb(index === 7 ? 0xf49818 : 0xffc32f, 1.13)
    part(0, h, -s * 0.19, s * 0.98, s * 0.98, s * 1.04, center)
    part(0, h + s, 0, s, s, s * 0.92, tint)
    part(0, h - s, 0, s, s, s * 0.92, tint)
    for (const side of [-1, 1])
      part(side * s, h, side * angle * s, s, s, s * 0.95, tint)
  }
  // Near flowers frame both edges of the path.
  const featured: Parameters<typeof flower>[] = [
    [-0.19, 2.44, 0.59, 0.133, 1],
    [1.13, 3.14, 0.92, 0.165, 0],
    [-1.16, 3.34, 1.02, 0.155, 0],
    [-2.63, 3.87, 1.19, 0.15, 3],
    [2.84, 3.98, 1.13, 0.155, 1],
    [3.2, 4.06, 1.03, 0.16, 4],
    [-0.47, 5.36, 1.06, 0.13, 2],
    [1.22, 4.97, 0.97, 0.128, 0],
    [0.32, 4.89, 0.8, 0.083, 1],
    [-2.06, 4.5, 1.05, 0.13, 2],
    [-0.96, 4.45, 0.88, 0.1, 6],
    [0.92, 5.76, 0.89, 0.106, 6],
    [-3.05, 4.25, 1.27, 0.135, 5],
    [2.54, 5.17, 0.95, 0.136, 5],
  ]
  for (const f of featured) flower(...f)
  for (let i = 0; i < 492; i++) {
    const z = between(4.2, 21),
      x = between(-0.99, 0.99) * z
    if (
      onTrail(x, z) ||
      featured.some(
        ([u, v]) => Math.abs(x - u) < 0.34 && Math.abs(z - v) < 0.55,
      )
    )
      continue
    const h = between(0.59, 1.14) + (rand() < 0.08 ? 0.33 : 0)
    const c = z > 9.7 && rand() < 0.76 ? 7 : Math.floor(rand() * petals.length)
    const size = between(0.076, 0.126)
    if (z > 10 || (i % 3 !== 0 && z > 5.2)) flower(x, z, h, size, c)
  }
  for (let i = 0; i < 1560; i++) {
    const z = between(9.85, 33),
      x = between(-z, z)
    if (onTrail(x, z)) continue
    const h = between(0.57, 1.09),
      s = between(0.07, 0.155)
    box(
      x,
      land(x, z) + h,
      z,
      s,
      s * 1.2,
      s,
      rgb(rand() < 0.82 ? 0xffed42 : 0xffd849, 1.32),
      1,
      x,
      land(x, z),
      z,
    )
  }
  // Broken silhouettes on the skyline.
  for (let i = 0; i < 215; i++) {
    const z = between(32, 66),
      x = between(-1.35, 1.35) * z
    const h =
      1.19 +
      0.4 * Math.sin(x * 0.52) +
      0.87 * Math.cos(x * 0.18) +
      rand() * 1.48
    box(
      x,
      (h - 4) / 2,
      z,
      between(1.2, 4),
      h + 4,
      2.7,
      rgb(rand() < 0.5 ? 0x756836 : 0x7f7427, between(0.8, 1.18)),
    )
  }
  // Cloud positions are fractions of the panorama. Width is measured in screen heights.
  function cloud(
    x: number,
    height: number,
    w: number,
    speed: number,
    color: number,
  ) {
    const z = 30,
      base = 1.86 + ((height - 0.522) * z) / 1.04,
      scale = (w * z) / 1.04
    const c = rgb(color)
    for (const [dx, dy, sx, sy, sz] of [
      [0, 0, 1, 0.26, 0.72],
      [0.015, 0.19, 0.83, 0.13, 0.54],
      [-0.03, 0.32, 0.46, 0.135, 0.41],
    ]) {
      box(
        dx * scale,
        base + dy * scale,
        z,
        sx * scale,
        sy * scale,
        sz * scale,
        c,
        3,
        x - 0.5,
        speed,
        0,
      )
    }
  }
  cloud(-0.005, 0.8, 0.215, 0.016, 0xe9b593)
  cloud(0.465, 0.71, 0.101, 0.015, 0xf89c9b)
  cloud(0.698, 0.781, 0.108, 0.017, 0xffeddb)
  cloud(0.84, 0.658, 0.093, 0.014, 0xfba4a4)
  cloud(0.986, 0.636, 0.102, 0.013, 0xffeee2)
  cloud(-0.26, 0.79, 0.09, 0.013, 0xffe6d7)
  cloud(-0.44, 0.677, 0.134, 0.016, 0xfcb7a6)
  cloud(-0.68, 0.74, 0.094, 0.016, 0xffe1da)
  cloud(-0.96, 0.83, 0.123, 0.015, 0xffd9c0)
  cloud(-1.21, 0.655, 0.093, 0.016, 0xf8aaaa)

  const cube: number[] = []
  for (let axis = 0; axis < 3; axis++)
    for (const sign of [-1, 1]) {
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const pos = [0, 0, 0],
          n = [0, 0, 0]
        pos[axis] = sign * 0.5
        n[axis] = sign
        pos[(axis + 1) % 3] = a * sign * 0.5
        pos[(axis + 2) % 3] = b * 0.5
        cube.push(...pos, ...n)
      }
    }
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  function attributes(
    data: number[],
    first: number,
    sizes: number[],
    divisor: number,
  ) {
    const buffer = gl.createBuffer() || error('Cannot create buffer')
    buffers.push(buffer)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    const stride = sizes.reduce((a, b) => a + b) * 4
    let offset = 0
    sizes.forEach((size, i) => {
      gl.enableVertexAttribArray(first + i)
      gl.vertexAttribPointer(first + i, size, gl.FLOAT, false, stride, offset)
      gl.vertexAttribDivisor(first + i, divisor)
      offset += size * 4
    })
  }
  attributes(cube, 0, [3, 3], 0)
  attributes(cells, 2, [3, 3, 3, 4], 1)
  const count = cells.length / 13
  cells.length = 0
  gl.bindVertexArray(null)

  const framebuffer = gl.createFramebuffer(),
    texture = gl.createTexture(),
    depth = gl.createRenderbuffer()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE)
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  )
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0,
  )
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
  gl.framebufferRenderbuffer(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.RENDERBUFFER,
    depth,
  )

  let time = 0,
    previous = 0,
    raf = 0
  let ready = false
  function sizeScene() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(devicePixelRatio, 1.6, 1710 / w, 1100 / h)
    if (
      canvas.width === Math.round(w * ratio) &&
      canvas.height === Math.round(h * ratio) &&
      ready
    )
      return
    canvas.width = Math.round(w * ratio)
    canvas.height = Math.round(h * ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      canvas.width,
      canvas.height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    )
    gl.renderbufferStorage(
      gl.RENDERBUFFER,
      gl.DEPTH_COMPONENT24,
      canvas.width,
      canvas.height,
    )
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      error('浏览器无法创建此场景的渲染缓冲区。')
    if (ready) render()
    ready = true
  }
  function bindSceneProgram(p: WebGLProgram) {
    gl.useProgram(p)
    gl.uniform1f(
      gl.getUniformLocation(p, 'aspect'),
      canvas.width / canvas.height,
    )
    gl.uniform1f(gl.getUniformLocation(p, 'seconds'), time)
    gl.uniform1f(
      gl.getUniformLocation(p, 'night'),
      root.classList.contains('dark') ? 1 : 0,
    )
  }
  function render() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    bindSceneProgram(sky)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    bindSceneProgram(meadow)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    gl.frontFace(gl.CW)
    gl.bindVertexArray(vao)
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count)
    gl.bindVertexArray(null)
    gl.disable(gl.CULL_FACE)
    gl.disable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.useProgram(finish)
    gl.uniform2f(
      gl.getUniformLocation(finish, 'resolution'),
      canvas.width,
      canvas.height,
    )
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function tick(now: number) {
    if (previous && now - previous < 31) {
      raf = requestAnimationFrame(tick)
      return
    }
    if (previous) time += Math.min(0.12, (now - previous) / 1000)
    previous = now
    render()
    raf = requestAnimationFrame(tick)
  }

  function update() {
    cancelAnimationFrame(raf)
    previous = 0
    if (document.hidden) return
    render()
    if (!reduced.matches) raf = requestAnimationFrame(tick)
  }
  sizeScene()
  const size = new ResizeObserver(sizeScene)
  size.observe(canvas)
  const changes = new MutationObserver(update)
  changes.observe(root, { attributeFilter: ['class'] })
  reduced.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
  update()

  return () => {
    cancelAnimationFrame(raf)
    size.disconnect()
    changes.disconnect()
    reduced.removeEventListener('change', update)
    document.removeEventListener('visibilitychange', update)
    gl.useProgram(null)
    gl.deleteVertexArray(vao)
    for (const buffer of buffers) gl.deleteBuffer(buffer)
    gl.deleteFramebuffer(framebuffer)
    gl.deleteTexture(texture)
    gl.deleteRenderbuffer(depth)
    for (const p of [sky, meadow, finish]) gl.deleteProgram(p)
  }
}

export function mountMeadow(canvas: HTMLCanvasElement) {
  let dispose: (() => void) | undefined
  function start() {
    try {
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: false })
      if (!gl) {
        canvas.hidden = true
        return
      }
      canvas.hidden = false
      dispose = createMeadow(canvas, gl)
    } catch (error) {
      console.warn(error)
      canvas.hidden = true
    }
  }
  function lost(event: Event) {
    event.preventDefault()
    dispose?.()
    dispose = undefined
    canvas.hidden = true
  }
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', start)
  const firstFrame = requestAnimationFrame(start)
  return () => {
    cancelAnimationFrame(firstFrame)
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('webglcontextrestored', start)
    dispose?.()
  }
}
