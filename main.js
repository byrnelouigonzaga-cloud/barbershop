import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 7);

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.6));

const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.5);
keyLight.position.set(4, 5, 5);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x88aaff, 1.2);
rimLight.position.set(-5, 2, -4);
scene.add(rimLight);

// The pivot is what we rotate, so the chair spins around its own center
const pivot = new THREE.Group();
pivot.position.x = 2;
scene.add(pivot);

const loader = new GLTFLoader();
loader.load(
  'models/scene.gltf',
  (gltf) => {
    const chair = gltf.scene;

    // Measure the model, scale it to about 3 units tall and center it
    const box = new THREE.Box3().setFromObject(chair);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 4.0 / size.y;

    chair.scale.setScalar(scale);
    chair.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    pivot.add(chair);
  },
  undefined,
  (error) => console.error('Chair failed to load:', error)
);
// Scroll animation: the chair spins and swings left and right through the sections
gsap.registerPlugin(ScrollTrigger);

const scrollTl = gsap.timeline({
  scrollTrigger: {
    trigger: 'main',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1
  }
});

scrollTl
  .to(pivot.rotation, { y: Math.PI * 4, duration: 4, ease: 'none' }, 0)
  .to(pivot.position, { x: -2, duration: 1, ease: 'power1.inOut' }, 0)
  .to(pivot.position, { x: 2, duration: 1, ease: 'power1.inOut' }, 1)
  .to(pivot.position, { x: -2, duration: 1, ease: 'power1.inOut' }, 2)
  .to(pivot.position, { x: 2, duration: 1, ease: 'power1.inOut' }, 3);
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});