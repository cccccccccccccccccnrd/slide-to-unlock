import {
  WebGLRenderer,
  PerspectiveCamera,
  Scene,
  Group,
  PMREMGenerator,
  HemisphereLight,
  DirectionalLight,
  ACESFilmicToneMapping
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const canvas = document.querySelector('#c')
const scrolls = document.querySelectorAll('.s')

// movement-504.glb is meshopt-compressed (gltf-transform meshopt, 42 MB -> 8 MB)
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const renderer = new WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true
})
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.toneMapping = ACESFilmicToneMapping
const scene = new Scene()

renderer.setSize(canvas.clientWidth, canvas.clientHeight)

// camera sits ~200 units away (zoom is off): keep near/far tight around the model so its thin stacked layers don't z-fight
const camera = new PerspectiveCamera(2, canvas.clientWidth / canvas.clientHeight, 180, 225)
camera.position.set(0, 200, 0)
camera.rotation.set(0, 0, 180)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableZoom = false
controls.enablePan = false
controls.target.set(0, -1.25, 0)
controls.update()

// lighting as in the Movement 504 viewer on wistoff.de: room environment, hemisphere and key light
const pmrem = new PMREMGenerator(renderer)
const room = new RoomEnvironment()
scene.environment = pmrem.fromScene(room, 0.04).texture
scene.environmentIntensity = 0.65
room.dispose()
pmrem.dispose()
scene.add(new HemisphereLight(0xffffff, 0xd5d5d5, 1))
const key = new DirectionalLight(0xffffff, 2.5)
key.position.set(-2, 7, 5)
scene.add(key)

// Movement 504 (inflatable slide + pillow), from wistoff.de/#movement-504.
// Metric model (about 4.7 m long, X downhill, Y up); scaled and moved to sit where the old stu.gltf was.
const model = new Group()
model.scale.setScalar(2)
model.position.set(0, -2.9, 0)
scene.add(model)

loader.load('movement-504.glb', (gltf) => {
  // hide the climbing handles on the back (straps, retainers, reinforcements, orange webbing)
  const handles = []
  gltf.scene.traverse((node) => {
    if (/^Rear_(Orange_Climbing_)?Handle_/.test(node.name)) handles.push(node)
  })
  handles.forEach((node) => node.removeFromParent())
  model.add(gltf.scene)
}, undefined, (error) => {
  console.error(error)
})

function render() {
  requestAnimationFrame(render)
  camera.rotation.z += 0.0001
  /* scrolls.forEach((s) => s.scrollTop += camera.rotation.z * 100 / 2) */
  renderer.render(scene, camera)
}
render()

window.addEventListener('resize', () => {
  renderer.setSize(document.body.clientWidth, document.body.clientHeight)
  camera.aspect = document.body.clientWidth / document.body.clientHeight
  camera.updateProjectionMatrix()
})

canvas.addEventListener('wheel', (event) => {
  event.preventDefault()
  scrolls.forEach((s) => s.scrollTop += event.deltaY)
})

console.log(`%c𝒮𝓁𝒾𝒹𝑒 𝓉𝑜 𝒰𝓃𝓁𝑜𝒸𝓀 (2007-)`, 'padding: 0.5em; color: white; font-size: 2em;')
