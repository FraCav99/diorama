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
  new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, color: "#ccc" }),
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
 * Diorama pedestal
 */
debug.pedestal = {
  surface: {
    width: 1.25,
    height: 0.1,
    depth: 1.25,
  },
  trunk: {
    width: 1,
    height: 1,
  },
};

const pedestalSurface = debug.pedestal.surface;
const pedestalTrunkSize = debug.pedestal.trunk;

const pedestalGroup = new THREE.Group();
scene.add(pedestalGroup);

pedestalGroup.position.y = 0.001;

const pedestalSurfaceGeometry = new THREE.BoxGeometry(
  debug.pedestal.surface.width,
  debug.pedestal.surface.height,
  debug.pedestal.surface.depth,
);

const pedestalSurfaceMaterial = new THREE.MeshStandardMaterial({
  roughness: 0.6,
  metalness: 0.1,
});

let currentY = 0;
const pedestalSurfaceBottom = new THREE.Mesh(
  pedestalSurfaceGeometry,
  pedestalSurfaceMaterial,
);

pedestalSurfaceBottom.position.y = currentY + pedestalSurface.height / 2;

pedestalGroup.add(pedestalSurfaceBottom);

currentY += pedestalSurface.height;
const pedestalTrunk = new THREE.Mesh(
  new THREE.BoxGeometry(
    debug.pedestal.trunk.width,
    debug.pedestal.trunk.height,
  ),
  new THREE.MeshStandardMaterial({
    color: "#450",
    roughness: 0.8,
    metalness: 0.0,
  }),
);
pedestalTrunk.position.y = currentY + pedestalTrunkSize.height / 2;
pedestalGroup.add(pedestalTrunk);

currentY += pedestalTrunkSize.height;
const pedestalSurfaceUp = new THREE.Mesh(
  pedestalSurfaceGeometry,
  pedestalSurfaceMaterial,
);
pedestalSurfaceUp.position.y = currentY + pedestalSurface.height / 2;
pedestalGroup.add(pedestalSurfaceUp);

currentY += pedestalSurface.height;

const exhibitsGroup = new THREE.Group();
exhibitsGroup.position.y = currentY;
pedestalGroup.add(exhibitsGroup);

const exhibitSphere = new THREE.Mesh(
  new THREE.SphereGeometry(0.5, 32, 32),
  new THREE.MeshStandardMaterial({
    color: "#ffd166",
    roughness: 0.2,
    metalness: 0.8,
  }),
);
exhibitSphere.position.y = 0.55;
exhibitsGroup.add(exhibitSphere);

const pedestalDebug = gui.addFolder("Pedestal Material");
pedestalDebug.add(pedestalSurfaceMaterial, "roughness", 0, 1, 0.01);
pedestalDebug.add(pedestalSurfaceMaterial, "metalness", 0, 1, 0.01);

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

/**
 * Lights
 */
const ambientLight = new THREE.AmbientLight(0xffffff, 3);
scene.add(ambientLight);

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
});
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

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
