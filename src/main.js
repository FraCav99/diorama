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
  new THREE.MeshBasicMaterial({ color: "#ccc", side: THREE.DoubleSide }),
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
debug.dioramaBox = {
  width: 1,
  height: 1,
};

const dioramaBox = new THREE.Mesh(
  new THREE.BoxGeometry(debug.dioramaBox.width, debug.dioramaBox.height),
  new THREE.MeshBasicMaterial({
    color: "#f00",
  }),
);
dioramaBox.position.y = debug.dioramaBox.height / 2 + 0.001; // avoiding z-fighting
scene.add(dioramaBox);

/**
 * Diorama walls
 */
debug.walls = {
  width: 4,
  height: 3,
  widthSegments: 1,
  heightSegments: 1,
};

let wallGeometry = new THREE.PlaneGeometry(
  debug.walls.width,
  debug.walls.height,
);
const wall1 = new THREE.Mesh(
  wallGeometry,
  new THREE.MeshBasicMaterial({
    color: "rgb(18, 78, 199)",
    side: THREE.DoubleSide,
  }),
);
wall1.position.x = -debug.walls.width / 2;
wall1.position.y = debug.walls.height / 2;
wall1.rotation.y = Math.PI * 0.5;

const wall2 = new THREE.Mesh(
  wallGeometry,
  new THREE.MeshBasicMaterial({ color: "#2abe3e", side: THREE.DoubleSide }),
);
wall2.position.y = debug.walls.height / 2;
wall2.position.z = -debug.walls.width / 2;

scene.add(wall1, wall2);

const wallsDebug = gui.addFolder("Walls");

wallsDebug
  .add(debug.walls, "widthSegments")
  .min(1)
  .max(10)
  .step(1)
  .onFinishChange(tweakWallsGUI);

wallsDebug
  .add(debug.walls, "heightSegments")
  .min(1)
  .max(10)
  .step(1)
  .onFinishChange(tweakWallsGUI);

wallsDebug.add(wall1.material, "wireframe").name("Left wall wireframe");
wallsDebug.add(wall2.material, "wireframe").name("Right wall wireframe");

function tweakWallsGUI() {
  wallGeometry.dispose();

  wallGeometry = new THREE.PlaneGeometry(
    debug.walls.width,
    debug.walls.height,
    debug.walls.widthSegments,
    debug.walls.heightSegments,
  );

  wall1.geometry = wallGeometry;
  wall2.geometry = wallGeometry;
}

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
