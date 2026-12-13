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

// The pivot is what we move and rotate, so the chair spins around its own center
const pivot = new THREE.Group();
scene.add(pivot);

const loader = new GLTFLoader();
loader.load(
  'models/scene.gltf',
  (gltf) => {
    const chair = gltf.scene;

    // Measure the model, scale it to about 4.5 units tall and center it
    const box = new THREE.Box3().setFromObject(chair);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 4.5 / size.y;

    chair.scale.setScalar(scale);
    chair.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    pivot.add(chair);
  },
  undefined,
  (error) => console.error('Chair failed to load:', error)
);

// Keep the chair fully in view on any screen shape
function fitToScreen() {
  const aspect = window.innerWidth / window.innerHeight;
  camera.aspect = aspect;
  camera.position.z = aspect < 1 ? (7 / Math.max(aspect, 0.4)) * 0.75 : 7;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
fitToScreen();
window.addEventListener('resize', fitToScreen);

// Scroll animation: the chair spins and swings through the sections.
// matchMedia rebuilds it whenever the window crosses the 900px line.
gsap.registerPlugin(ScrollTrigger);

function buildScrollAnimation(side, chairScale, exit) {
  pivot.scale.setScalar(chairScale);
  pivot.position.set(side, 0, 0);
  pivot.rotation.y = 0;

  // Runs only while the hero scrolls away, then the chair is out of frame
  gsap
    .timeline({
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom 40%',
        scrub: 1
      }
    })
    .to(pivot.rotation, { y: Math.PI * 2, ease: 'none' }, 0)
    .to(pivot.position, { ...exit, ease: 'power1.in' }, 0);
}

const mm = gsap.matchMedia();
mm.add('(min-width: 900px)', () => buildScrollAnimation(2, 1, { x: 9 }));   // desktop: slides out to the right
mm.add('(max-width: 899px)', () => buildScrollAnimation(0, 0.7, { y: 7 })); // small screens: lifts out the top
// Text and card reveal animations (skipped for people who prefer reduced motion)
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.from('.hero-text > *', {
    opacity: 0,
    y: 30,
    duration: 0.9,
    stagger: 0.15,
    ease: 'power2.out'
  });

  gsap.utils
    .toArray('section h2, .service-card, .price-list li, .gallery-grid img, .visit-grid > div')
    .forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
}

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();