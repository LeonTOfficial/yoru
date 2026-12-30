const $ = s=>document.querySelector(s)
const $$ = s=>[...document.querySelectorAll(s)]
const pad = n=>String(n+1).padStart(2,'0')
const pressed = (btn,value)=>btn.setAttribute('aria-pressed',String(value))
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const header=$('#header'),menu=$('#menu')
function toggleMenu(open){
  header.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen')
}
menu.onclick=()=>toggleMenu(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){toggleMenu(false);menu.focus()}})
const nav=$$('nav a')
function syncHeader(){
  header.classList.toggle('solid',scrollY>45)
  const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-4
  const active=bottom?nav.at(-1):nav.filter(a=>$(a.hash).getBoundingClientRect().top<=Math.max(92,innerHeight*.32)).at(-1)
  nav.forEach(link=>{
    link.classList.toggle('active',link===active)
    if(link===active)link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
syncHeader()
addEventListener('scroll',syncHeader,{passive:true})
addEventListener('resize',syncHeader)
function arrows(root,count,render){
  let index=0
  function go(to){
    index=(to+count)%count
    render(index)
  }
  $(root+' .prev').onclick=()=>go(index-1)
  $(root+' .next').onclick=()=>go(index+1)
  return go
}
function near(item,cb){
  if(!('IntersectionObserver' in window)){cb();return}
  const observer=new IntersectionObserver(entries=>{
    if(entries[0].isIntersecting){observer.disconnect();cb()}
  },{rootMargin:'140px'})
  observer.observe(item)
}
const slides=[['','Kiri Pass','LEON GT'],['kiri','Nebelschlucht','Haube'],['cockpit','Kiefernwald','Cockpit'],['tokyo','Tokyo Expressway','LEON GT']]
const frames=[$('.hero-images img')]
arrows('#start',4,i=>{
  const [file,place,view]=slides[i]
  if(!frames[i]){
    const img=new Image()
    img.className='extra'
    img.alt='Spielszene · '+place+' · '+view
    img.src='assets/media/'+file+'.webp'
    $('.hero-images').append(img)
    frames[i]=img
  }
  frames.forEach((frame,pos)=>{frame.classList.toggle('is-in',i===pos);frame.setAttribute('aria-hidden',String(pos!==i))})
  $('#start').classList.toggle('alt',i>0)
  $('#slide-num').textContent=pad(i)
  $('.line i').style.width=(25*(i+1))+'%'
  $('#location').textContent=place
  $('#car-tag').textContent=view
})

const cars=[
 [3,'LEON GT','2,8 L · R6 Biturbo',428,510,1545,'Vier runde Rückleuchten und ein fester Heckflügel. Unter der Haube sitzt ein Reihensechszylinder mit zwei Turboladern.'],
 [0,'RAIJIN R6','3,0 L · R6 Biturbo',510,635,1540,'Im langen Anstieg nach der Passstation spielen die beiden Turbolader ihre Stärke aus. Bleib beim Beschleunigen im höheren Gang.'],
 [1,'AKARI S','2,4 L · Boxer 4 Turbo',356,447,1235,'Der leichteste Straßenwagen der Garage lenkt besonders direkt ein. In den engen Wechselkurven auf dem Kiri Pass reicht ein kurzer Impuls.'],
 [2,'KAI V10','5,2 L · V10',685,724,1620,'Zehn Zylinder und sieben Gänge. Lass den Saugmotor auf der langen Geraden des Hikari Highway bis an die Marke von 8.800 Umdrehungen drehen.'],
 [4,'1990s Tuner Coupe','2,0 L · R4 Turbo',365,421,1280,'Im Cockpit sitzen die Zusatzinstrumente direkt neben dem Armaturenbrett. Vier Zylinder und ein kleiner Turbo treiben das kompakte Coupé an.'],
 [5,'Drift Sedan','3,2 L · R6 Turbo',550,648,1480,'Ein langer Radstand und ein kraftvoller Sechszylinder. Mit einem kurzen Zug an der Handbremse bringst du das Heck in die Kurve.'],
 [6,'Formula Race Car','2,4 L · V8',860,379,642,'Vor dir liegen die freistehenden Vorderräder, über dir der Halo. In der freien Fahrt auf Aonami 27 kannst du den Boost ohne Zeitlimit halten.'],
 [7,'VELTRA V27','1,6 L · V6 Turbo Hybrid',1090,678,798,'Der stärkste Wagen in YORU kombiniert einen V6 mit einem Hybridantrieb. Im Spiel öffnest du die Motorabdeckung mit V, auch während der Fahrt.']
]
let garage,selected=0,spin=false,night=false
const viewer=$('.viewer'),carView=$('#car-view'),poster=$('#car-still'),status=$('#car-status')
function ready(){
  viewer.classList.add('ready')
  status.hidden=true
  $('.tools').hidden=$('.spec .views').hidden=false
  $('.viewer .modeTag').textContent='3D  /  Ziehen zum Drehen'
  carView.tabIndex=0
  $('#cover').hidden=cars[selected][0]!==7
}
function fallback(){
  spin=false
  pressed($('#rotate'),false)
  viewer.classList.remove('ready')
  $('.tools').hidden=$('.spec .views').hidden=true
  status.hidden=false
  status.textContent='Vorschau · 3D nicht verfügbar'
  $('.viewer .modeTag').textContent='Studio'
  carView.tabIndex=-1
}
function spinMode(value){
  spin=value
  pressed($('#rotate'),spin)
  garage?.spin(spin)
}
function chooseCar(i){
  selected=i
  $('#cover').hidden=true
  pressed($('#cover'),false)
  const [id,name,engine,power,torque,mass,copy]=cars[i]
  $$('.car-btn').forEach((el,j)=>pressed(el,j===i))
  $('#car-name').textContent=poster.alt=name
  $('#engine').textContent=engine
  $('#car-copy').textContent=copy
  $('#car-num').textContent=$('.portal-id').textContent=pad(i)
  for(const [key,value] of Object.entries({ps:power,nm:torque,kg:mass})) $('#'+key).firstChild.nodeValue=value.toLocaleString('de-DE')+' '
  viewer.classList.remove('ready')
  poster.src='assets/cars/'+id+'.webp'
  carView.setAttribute('aria-label',name+' in 3D. Ziehen oder Pfeiltasten zum Drehen. Plus und Minus zum Zoomen.')
  if(garage){
    status.textContent='3D-Modell wird geladen …'
    status.hidden=false
    carView.tabIndex=-1
    $('.tools').hidden=$('.spec .views').hidden=true
    spinMode(false)
    garage.select(id)
  }
}
const goCar=arrows('#garage',cars.length,chooseCar)
cars.forEach(([id,name],i)=>{
  const button=document.createElement('button')
  button.className='car-btn'
  button.innerHTML='<span>'+pad(i)+'</span><img loading="lazy" alt="" src="assets/cars/'+id+'.webp"><strong>'+name+'</strong>'
  button.onclick=e=>{
    goCar(i)
    if(e.detail && matchMedia('(max-width:760px)').matches) $('#garage').scrollIntoView()
  }
  $('#cars').append(button)
})
goCar(0)
near(viewer,async()=>{
  try{
    const {mountCar}=await import('./showroom.js')
    garage=mountCar(carView,ready,fallback)
    await garage.select(cars[selected][0])
  }catch{fallback()}
})
$('#rotate').onclick=()=>spinMode(!spin)
carView.addEventListener('manual',()=>spinMode(false))
const studioDialog=$('#studio')
$('#enlarge').onclick=()=>{
  $('#studio-name').textContent=cars[selected][1]+' / 3D'
  studioDialog.append(viewer)
  studioDialog.showModal()
  carView.focus({preventScroll:true})
}
$('#studio .dialogbar button').onclick=()=>studioDialog.close()
studioDialog.onclick=e=>{if(e.target===studioDialog)studioDialog.close()}
studioDialog.onclose=()=>{
  $('.showroom').prepend(viewer)
  $('#enlarge').focus({preventScroll:true})
}
$('#cover').onclick=()=>{
  spinMode(false)
  const open=$('#cover').getAttribute('aria-pressed')!=='true'
  pressed($('#cover'),open)
  garage.open(open)
}
$('#more').onclick=()=>garage.zoom(.16)
$('#less').onclick=()=>garage.zoom(-.16)
$('#reset').onclick=()=>{spinMode(false);garage.focus('home');pressed($('#cover'),false);garage.open(false)}
$('#paintlight').onclick=()=>{
  night=!night
  viewer.classList.toggle('night',night)
  pressed($('#paintlight'),night)
  garage.night(night)
}
$$('[data-angle]').forEach(button=>button.onclick=()=>{spinMode(false);garage.focus(button.dataset.angle)})

let road,beam=true,playing=!reduce.matches
const roadCanvas=$('#road'),wet=$('#wetness')
function syncRoad(){
  $('#play-toggle span').textContent=playing?'Pause':'Fahren'
  $('#play-toggle use').setAttribute('href',playing?'#pause':'#play')
  road?.setPlaying(playing&&!dialog.open)
}
function wetness(){
  $('#wetValue').value=wet.value+' %'
  wet.style.setProperty('--progress',wet.value+'%')
  wet.setAttribute('aria-valuetext',wet.value+' Prozent')
  road.setWetness(wet.valueAsNumber/100)
}
const driveCopy=$('.roadcopy p').textContent
function roadPoster(){
  road?.setPlaying(false)
  roadCanvas.classList.remove('ready')
  roadCanvas.tabIndex=-1
  $('.road-controls').hidden=true
  $('.roadcopy .watch').hidden=false
  $('.roadcopy p').textContent='Das Scheinwerferlicht gleitet über die nasse Fahrbahn. Schau dir die Reflexionen in der Fahrt durch die Nebelschlucht an.'
  $('#road-desc').textContent='Aufnahme aus YORU'
}
near(roadCanvas,async()=>{
  try{
    const {mountRoad}=await import('./road.js')
    road=mountRoad(roadCanvas)
    roadCanvas.setAttribute('aria-label','3D-Passstraße mit Spiegelungen. Ziehen oder Pfeiltasten für die Perspektive. Pos1 zum Zurücksetzen.')
    function roadReady(){
      roadCanvas.tabIndex=0
      syncRoad();wetness()
      $('.road-controls').hidden=false
      $('.roadcopy .watch').hidden=true
      $('.roadcopy p').textContent=driveCopy
      $('#road-desc').textContent='3D-Webdemo  /  Perspektive mit Ziehen oder Pfeiltasten'
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(roadCanvas.tabIndex===0)roadCanvas.classList.add('ready')
      }))
    }
    roadCanvas.addEventListener('webglcontextlost',roadPoster)
    roadCanvas.addEventListener('webglcontextrestored',roadReady)
    roadReady()
  }catch{roadPoster()}
})
wet.oninput=wetness
$('#beam-toggle').onclick=()=>{beam=!beam;pressed($('#beam-toggle'),beam);road.setBeam(beam)}
$('#play-toggle').onclick=()=>{playing=!playing;syncRoad()}
reduce.addEventListener?.('change',()=>{if(reduce.matches){playing=false;syncRoad();spinMode(false)}})

const routes=[
 ['Kiri Pass','Bergstraße · 12 km','grat','Die gelben Linien führen durch die Nebelschlucht. Am Mondgrat weichen die Bäume und geben den Blick auf die Gipfel frei.'],
 ['Hikari Highway','Endlose Gerade','hikari','Drei Spuren führen von der Stadt zum Hafen. Mit einem Formelwagen kannst du in der freien Fahrt endlos beschleunigen.'],
 ['Aonami 27','Küstenstraße · 12 km','aonami','Hinter der Korallenbrücke beginnt der Anstieg zum Leon-Pass. An den Windrädern vorbei führt die Straße wieder hinab zur Mizu-Bucht.'],
 ['Tokyo Expressway','Stadtautobahn','tokyo','Nasse Hochstraßen, Leuchtreklamen und dichter Verkehr. Halte dich bei Sumida links für die Abfahrt aus der Hauptstrecke.'],
 ['Minato Bay','Hafenrundkurs','minato','Drei Abzweigungen verändern die Runde durch den Hafen. Nimm die erste Gasse und halte auf der Brücke Ausschau nach dem Riesenrad.'],
 ['Kurobe-Tal','Alpenstraße','kurobe','Fahre unter dem Bahnviadukt hindurch. Nach dem Tunnel öffnet sich links der Blick auf die Staumauer und ihre beiden Überläufe.'],
 ['Sagami-Küste','Küstenstraße','sagami','Am Leuchtturm vorbei geht es über die weiße Bogenbrücke. Die Nebenstrecke führt direkt an den Fischerhäusern entlang.'],
 ['Hakone-Pass','Passstraße','hakone','Hinter der roten Talbrücke bringt dich die erste Abfahrt nach Motohakone. Links im Wasser steht das rote Tor.']
]
const goRoute=arrows('#strecken',routes.length,i=>{
  const [name,terrain,asset,copy]=routes[i]
  $('#route-image').src='assets/media/'+asset+'.webp'
  $('#route-image').alt='Spielszene · '+name
  $('#route-num').textContent=pad(i)
  $('#route-name').textContent=name
  $('#route-copy').textContent=copy
  $('#terrain').textContent=terrain
  $$('.route-btn').forEach((button,j)=>pressed(button,i===j))
})
routes.forEach(([name],i)=>{
  const button=document.createElement('button')
  button.className='route-btn'
  button.innerHTML='<span>'+pad(i)+'</span>'+name
  button.onclick=e=>{
    goRoute(i)
    if(e.detail && matchMedia('(max-width:760px)').matches) $('#strecken').scrollIntoView()
  }
  $('#routes').append(button)
})
goRoute(0)
const dialog=$('#media-dialog'),video=$('video'),photo=$('#full-image')
function showMedia(film){
  const route=$('#route-image')
  if(!film){photo.src=route.src;photo.alt=route.alt}
  $('#caption').textContent=film?'Kiri Pass   /   Gameplay · 00:32':route.alt
  video.hidden=!film
  photo.hidden=film
  dialog.showModal()
  syncRoad()
  if(film)video.play().catch(()=>{})
}
$$('[data-film]').forEach(btn=>btn.onclick=()=>showMedia(true))
$('#open-image').onclick=()=>showMedia(false)
$('.dialogbar button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>{video.pause();video.currentTime=0;syncRoad()}
