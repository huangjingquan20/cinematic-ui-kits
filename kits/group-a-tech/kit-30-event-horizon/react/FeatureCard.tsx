import { useEffect, useRef } from 'react'

function mountHorizon(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const tau = Math.PI * 2
  let seed = 747
  function random() {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  const stars = Array.from({length: 500}, () => ({
    x: random() * 680 - 340, y: random() * 340 - 170,
    size: .25 + random() ** 5, phase: random() * tau
  }))
  const dust = Array.from({length: 920}, () => ({
    radius: 73 + random() ** 1.6 * 165,
    phase: random() * tau, lift: (random() - .5) * 13,
    length: .008 + random() ** 3 * .18, bright: random()
  }))
  let targetX = 0, targetY = 0, x = 0, y = 0
  let hold = 0, tension = 0, wave = 2, time = 0, last = 0
  let frame = 0, visible = false, width = 1, height = 1
  const surface = canvas.parentElement!
  const button = surface.querySelector('button')!
  function glow(cx: number, cy: number, rx: number, ry: number, color: string) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(rx, ry)
    const gradient = ctx.createRadialGradient(0,0,0,0,0,1)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, 'rgba(50,10,0,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  function paint() {
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0)
    ctx.fillStyle = '#070709'
    ctx.fillRect(0,0,width,height)
    ctx.translate(width/2,height*.48)
    const scale = Math.min(width/410,height/274)
    ctx.scale(scale,scale)
    ctx.globalCompositeOperation = 'lighter'
    glow(-48,0,285,130,'#66250788')
    for (const s of stars) {
      const dx = s.x - x*180, dy = s.y - y*120
      const repel = 550/(dx*dx+dy*dy+220)
      ctx.fillStyle = 'rgba(255,223,199,' + (.48+.32*Math.sin(time+s.phase)) + ')'
      ctx.fillRect(s.x+dx*repel,s.y+dy*repel,s.size,s.size)
    }
    ctx.translate(x*9,y*5)
    ctx.rotate(-.165 + x*.145 + .018*Math.sin(time*.42))
    const burst = wave < 1 ? Math.sin(Math.PI*wave)*(1-wave) : 0
    const zoom = 1 - tension*.16 + burst*.23
    ctx.scale(zoom,zoom)
    const tilt = .15 + y*.078 + tension*.045
    // The rear half bends above the horizon. The near arc crosses its silhouette.
    function orbit(radius: number, start: number, end: number, lift: number, line: number, color: string) {
      ctx.beginPath()
      ctx.ellipse(0,lift,radius,radius*tilt,0,start,end)
      ctx.strokeStyle = color
      ctx.lineWidth = line
      ctx.stroke()
    }
    glow(0,-22,138,107,'#e04b1244')
    for(let j=0;j<95;j++){
      const r = 64+j*.48
      ctx.beginPath()
      ctx.arc(0,0,r,Math.PI, tau)
      ctx.lineWidth = 1.2
      ctx.strokeStyle = 'rgba(255,114,46,' + (.36*Math.exp(-j/20)*(.62+.38*Math.sin(j*4.55))) + ')'
      ctx.stroke()
    }
    for(let j=0;j<70;j++){
      orbit(78+j*2.35,Math.PI,tau,0,2,'rgba(245,93,37,'+(.045*(1-j/70))+')')
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#020204'
    ctx.beginPath()
    ctx.arc(0,0,63,0,tau)
    ctx.fill()
    ctx.globalCompositeOperation = 'lighter'
    for(const [line,alpha] of [[24,.055],[10,.14],[4,.35],[1.4,.96]]) {
      ctx.lineWidth = line
      ctx.strokeStyle = 'rgba(255,156,82,'+alpha+')'
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(0,0,64.5,Math.PI*.9,Math.PI*1.81)
    ctx.strokeStyle = '#ffdfae'
    ctx.lineWidth = 1.3
    ctx.stroke()
    glow(-79,5,118,35,'#ff520f96')
    glow(88,7,122,24,'#fd58135e')
    glow(0,14,255,18,'#ef601744')
    for(let j=0;j<78;j++){
      const fade = 1-j/78
      orbit(72+j*2.25,0,Math.PI,0,1.6,'rgba(255,116,40,'+(.125*fade*fade)+')')
    }
    for(const d of dust){
      const angle = (d.phase+time*1.2*(76/d.radius)**1.55)%tau
      const a = d.radius
      const bright = d.bright * (1.08-a/255)
      if(angle > Math.PI){
        const r = 64+(a-73)*.22
        ctx.beginPath()
        ctx.arc(0,0,r,angle,Math.min(tau,angle+d.length))
        ctx.lineWidth = .64
        ctx.strokeStyle = 'rgba(255,177,99,'+bright*.65+')'
        ctx.stroke()
      } else {
        orbit(a,angle,Math.min(Math.PI,angle+d.length*(1+tension*3)),d.lift,.45+d.bright*.57,'rgba(255,184,112,'+bright+')')
      }
    }
    orbit(80,0,Math.PI,0,1.1,'#ffe8b3')
    orbit(101,0,Math.PI,1,.7,'#ffc793')
    glow(-80,0,88,4,'#fff5bb')
    glow(-80,0,11,13,'#ffdda8')
    if(wave<1){
      ctx.strokeStyle='rgba(255,201,140,'+(1-wave)**2+')'
      ctx.lineWidth=1.5
      ctx.beginPath()
      ctx.arc(0,0,64+220*(1-(1-wave)**2),0,tau)
      ctx.stroke()
      glow(0,0,245,105,'rgba(255,140,60,'+burst*.65+')')
    }
    ctx.globalCompositeOperation='source-over'
  }
  function tick(now: number) {
    frame=0
    if(!canvas.isConnected) return dispose()
    const dt=Math.min(.05,(now-last)/1000)
    last=now
    const ease=1-Math.exp(-dt*7)
    x+=(targetX-x)*ease
    y+=(targetY-y)*ease
    tension+=(hold-tension)*ease
    time+=dt*(1+4*tension)
    wave+=dt*1.14
    paint()
    schedule()
  }
  function schedule(){
    if(visible && !still.matches && !frame) frame=requestAnimationFrame(tick)
  }
  function resize(){
    width=canvas.clientWidth || 1
    height=canvas.clientHeight || 1
    const ratio=Math.min(devicePixelRatio,2)
    canvas.width=width*ratio
    canvas.height=height*ratio
    paint()
  }
  const size=new ResizeObserver(resize)
  size.observe(canvas)
  const view=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    schedule()
  })
  view.observe(canvas)
  function press(){
    hold=1
    button.textContent='松开释放  ↑'
  }
  function release(){
    if(hold) wave=0
    hold=0
    button.textContent='按住蓄力  ↗'
  }
  surface.onpointermove=e=>{
    const rect=canvas.getBoundingClientRect()
    targetX=2*(e.clientX-rect.left)/width-1
    targetY=2*(e.clientY-rect.top)/height-1
  }
  surface.onpointerleave=()=>{ targetX=targetY=0 }
  surface.onpointerdown=e=>{
    if(e.button!==0) return
    surface.setPointerCapture(e.pointerId)
    press()
  }
  surface.onlostpointercapture=release
  surface.onpointerup=release
  surface.onpointercancel=release
  button.onkeydown=e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();press()}
  }
  button.onkeyup=e=>{ if(e.key===' '||e.key==='Enter') release() }
  button.onblur=release
  still.addEventListener('change',schedule)
  function dispose(){
    cancelAnimationFrame(frame)
    size.disconnect()
    view.disconnect()
    still.removeEventListener('change',schedule)
    surface.onpointermove=surface.onpointerleave=surface.onpointerdown=null
    surface.onpointerup=surface.onlostpointercapture=surface.onpointercancel=null
    button.onkeydown=button.onkeyup=button.onblur=null
  }
  return dispose
}

interface FeatureCardProps { title?: string }

export function FeatureCard({title = '事件视界'}: FeatureCardProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (ref.current) return mountHorizon(ref.current)
  }, [])
  return <>
    <style>{`
.ck30-scene {position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;width:min(100%,580px);height:clamp(250px,78vh,376px);background:#070709;border:1px solid #473327;border-radius:18px;color:#fff0da;user-select:none;touch-action:pan-y;cursor:crosshair;font:11px/1.4 monospace;letter-spacing:.12em}
.ck30-scene canvas {position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.ck30-scene header,.ck30-scene footer {position:absolute;left:5%;right:5%;display:flex;align-items:center;justify-content:space-between}
.ck30-scene header {top:7%;font-size:10px}
.ck30-scene footer {bottom:7%}
.ck30-scene strong {font:500 19px/1.25 system-ui;letter-spacing:.12em}
.ck30-scene small {display:block;color:#ffb277;font:9px/1.5 monospace;letter-spacing:.17em}
.ck30-scene button {background:#21160ecc;color:#ffe0c1;border:1px solid #b47649;border-radius:30px;cursor:pointer;font:12px/1.4 system-ui;padding:9px 15px;transition:background .25s,box-shadow .25s}
.ck30-scene button:focus-visible {outline:2px solid white;outline-offset:3px}
.ck30-scene button:hover,.ck30-scene:active button {box-shadow:0 0 24px #ff833c44;background:#673419}
@media(prefers-reduced-motion:reduce){.ck30-scene button{transition:none}}
`}</style>
    <section className="ck30-scene">
  <canvas ref={ref} aria-hidden="true"></canvas>
  <header><span>◉　SINGULARITY</span><small>30 / 01</small></header>
  <footer><div><strong>{title}</strong><small>EVENT HORIZON</small></div>
  <button type="button">按住蓄力  ↗</button></footer>
</section>
  </>
}
