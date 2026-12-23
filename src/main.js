import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import GUI from "lil-gui";

// Canvas
const canvas = document.querySelector("canvas.webgl");

// GUI
const gui = new GUI();
const debug = {};

// Scene
const scene = new THREE.Scene();

// Timer
const timer = new THREE.Timer();

// Sizes
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
};

window.addEventListener("resize", function () {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  renderer.setSize(sizes.width, sizes.height);

  // For devices with an higher pixel ratio, better use a lower value of 2
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

window.addEventListener("keydown", (event) => {
  if (event.key === "f") {
    if (!document.fullscreenElement) {
      canvas.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }
});

// Camera
const camera = new THREE.PerspectiveCamera(
  35,
  sizes.width / sizes.height,
  0.1,
  1000,
);
camera.position.z = 6;
scene.add(camera);

// Controls
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// Axes helper
const axesHelper = new THREE.AxesHelper(2);
//scene.add(axesHelper);

/**
 * Diorama floor
 */
debug.floor = {
  width: 4,
  height: 4,
  widthSegments: 1,
  heightSegments: 1,
};

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(debug.floor.width, debug.floor.height),
  new THREE.MeshBasicMaterial({ color: "#ccc" }),
);
floor.rotation.x = -Math.PI * 0.5;
scene.add(floor);

// Floor debug
const floorDebug = gui.addFolder("Floor");

function tweakFloorGUI() {
  floor.geometry.dispose();

  floor.geometry = new THREE.PlaneGeometry(
    debug.floor.width,
    debug.floor.height,
    debug.floor.widthSegments,
    debug.floor.heightSegments,
  );
}

floorDebug
  .add(debug.floor, "width")
  .min(1)
  .max(10)
  .step(0.1)
  .onFinishChange(tweakFloorGUI);

floorDebug
  .add(debug.floor, "height")
  .min(1)
  .max(10)
  .step(0.1)
  .onFinishChange(tweakFloorGUI);

floorDebug
  .add(debug.floor, "widthSegments")
  .min(1)
  .max(10)
  .step(1)
  .onFinishChange(tweakFloorGUI);

floorDebug
  .add(debug.floor, "heightSegments")
  .min(1)
  .max(10)
  .step(1)
  .onFinishChange(tweakFloorGUI);

floorDebug.add(floor.material, "wireframe");

/**
 * Diorama base
 */
const dioramaBox = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshBasicMaterial({
    color: "#f00",
  }),
);
dioramaBox.position.y = dioramaBox.scale.y / 2;
scene.add(dioramaBox);

// Put precisely the base of diorama on top of the floor.
const box = new THREE.Box3().setFromObject(dioramaBox);
const size = new THREE.Vector3();
box.getSize(size);
dioramaBox.position.y = size.y / 2;

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
});
renderer.setSize(sizes.width, sizes.height);

function tick() {
  // Update timer
  timer.update();

  // Update controls
  controls.update();

  // Renderer
  renderer.render(scene, camera);

  // Call tick again on the next frame
  window.requestAnimationFrame(tick);
}

tick();
