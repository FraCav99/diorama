import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import GUI from "lil-gui";

// Canvas
const canvas = document.querySelector("canvas.webgl");

// GUI
const gui = new GUI();
const debug = {};

gui.add(gui, "reset").name("Reset all settings");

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
camera.position.set(6.5, 4.8, 7.5);
scene.add(camera);

// Controls
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.15, 0);
controls.enableDamping = true;
controls.update();

// Axes helper
const axesHelper = new THREE.AxesHelper(2);
//scene.add(axesHelper);

/**
 * Texture Loader
 */
const textureLoader = new THREE.TextureLoader();

/**
 * Diorama floor
 */
debug.floor = {
  width: 4,
  height: 4,
  widthSegments: 1,
  heightSegments: 1,
};

const floorARMTexture = textureLoader.load(
  "/textures/floor/old_wooden_floor_03_arm_1k.webp",
);

const floorColorTexture = textureLoader.load(
  "/textures/floor/old_wooden_floor_03_diff_1k.webp",
);
floorColorTexture.colorSpace = THREE.SRGBColorSpace;

const floorNormalTexture = textureLoader.load(
  "/textures/floor/old_wooden_floor_03_nor_gl_1k.webp",
);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(debug.floor.width, debug.floor.height),
  new THREE.MeshStandardMaterial({
    side: THREE.DoubleSide,
    map: floorColorTexture,
    normalMap: floorNormalTexture,
    aoMap: floorARMTexture,
    roughnessMap: floorARMTexture,
    metalnessMap: floorARMTexture,
  }),
);
floor.rotation.x = -Math.PI * 0.5;
floor.receiveShadow = true;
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

floorDebug.add(floorDebug, "reset").name("Reset settings");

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
    depth: 1,
  },
};

const pedestalSurface = debug.pedestal.surface;
const pedestalTrunkSize = debug.pedestal.trunk;

const pedestalGroup = new THREE.Group();
scene.add(pedestalGroup);

pedestalGroup.position.y = 0.001;

const pedestalSurfaceARMTexture = textureLoader.load(
  "/textures/surface/oak_veneer_05_arm_1k.webp",
);

const pedestalSurfaceColorTexture = textureLoader.load(
  "/textures/surface/oak_veneer_05_diff_1k.webp",
);
pedestalSurfaceColorTexture.colorSpace = THREE.SRGBColorSpace;

const pedestalSurfaceNormalTexture = textureLoader.load(
  "/textures/surface/oak_veneer_05_nor_gl_1k.webp",
);

const pedestalSurfaceGeometry = new THREE.BoxGeometry(
  debug.pedestal.surface.width,
  debug.pedestal.surface.height,
  debug.pedestal.surface.depth,
);

const pedestalSurfaceMaterial = new THREE.MeshStandardMaterial({
  roughness: 0.37,
  metalness: 0.78,
  map: pedestalSurfaceColorTexture,
  aoMap: pedestalSurfaceARMTexture,
  normalMap: pedestalSurfaceNormalTexture,
});

let currentY = 0;
const pedestalSurfaceBottom = new THREE.Mesh(
  pedestalSurfaceGeometry,
  pedestalSurfaceMaterial,
);

pedestalSurfaceBottom.position.y = currentY + pedestalSurface.height / 2;
pedestalSurfaceBottom.castShadow = true;
pedestalGroup.add(pedestalSurfaceBottom);

currentY += pedestalSurface.height;

const pedestalTrunkARMTexture = textureLoader.load(
  "/textures/pedestal/marble_01_arm_1k.webp",
);

const pedestalTrunkColorTexture = textureLoader.load(
  "/textures/pedestal/marble_01_diff_1k.webp",
);
pedestalTrunkColorTexture.colorSpace = THREE.SRGBColorSpace;

const pedestalTrunkNormalTexture = textureLoader.load(
  "/textures/pedestal/marble_01_nor_gl_1k.webp",
);

const pedestalTrunk = new THREE.Mesh(
  new THREE.BoxGeometry(
    debug.pedestal.trunk.width,
    debug.pedestal.trunk.height,
    debug.pedestal.trunk.depth,
  ),
  new THREE.MeshStandardMaterial({
    map: pedestalTrunkColorTexture,
    normalMap: pedestalTrunkNormalTexture,
    metalnessMap: pedestalTrunkARMTexture,
    roughnessMap: pedestalTrunkARMTexture,
    aoMap: pedestalTrunkARMTexture,
  }),
);
pedestalTrunk.position.y = currentY + pedestalTrunkSize.height / 2;
pedestalTrunk.castShadow = true;
pedestalGroup.add(pedestalTrunk);

currentY += pedestalTrunkSize.height;
const pedestalSurfaceUp = new THREE.Mesh(
  pedestalSurfaceGeometry,
  pedestalSurfaceMaterial,
);
pedestalSurfaceUp.position.y = currentY + pedestalSurface.height / 2;
pedestalSurfaceUp.castShadow = true;
pedestalGroup.add(pedestalSurfaceUp);

currentY += pedestalSurface.height;

const exhibitsGroup = new THREE.Group();
exhibitsGroup.position.y = currentY;
pedestalGroup.add(exhibitsGroup);

/**
 * Sphere
 */
const exhibitSphereNormalTexture = textureLoader.load(
  "/textures/sphere/rocky_terrain_02_nor_gl_1k.webp",
);

const exhibitSphereARMTexture = textureLoader.load(
  "/textures/sphere/rocky_terrain_02_arm_1k.webp",
);

const exhibitSphereColorTexture = textureLoader.load(
  "/textures/sphere/rocky_terrain_02_diff_1k.webp",
);
exhibitSphereColorTexture.colorSpace = THREE.SRGBColorSpace;

debug.exhibitSphere = {
  roughness: 0.2,
  metalness: 0.8,
};
const exhibitSphere = new THREE.Mesh(
  new THREE.SphereGeometry(0.5, 32, 32),
  new THREE.MeshStandardMaterial({
    roughness: debug.exhibitSphere.roughness,
    metalness: debug.exhibitSphere.metalness,
    map: exhibitSphereColorTexture,
    normalMap: exhibitSphereNormalTexture,
    aoMap: exhibitSphereARMTexture,
    roughnessMap: exhibitSphereARMTexture,
    metalnessMap: exhibitSphereARMTexture,
  }),
);
exhibitSphere.position.y = 0.55;
exhibitSphere.castShadow = true;
exhibitSphere.receiveShadow = true;
exhibitsGroup.add(exhibitSphere);

/**
 * Sphere debug
 */
const exhibitsSphereDebug = gui.addFolder("Sphere");

exhibitsSphereDebug.add(exhibitsSphereDebug, "reset").name("Reset settings");

exhibitsSphereDebug
  .add(debug.exhibitSphere, "metalness")
  .min(0)
  .max(1)
  .step(0.01)
  .onFinishChange((v) => {
    debug.exhibitSphere.metalness = v;
    exhibitSphere.material.metalness = v;
  });

exhibitsSphereDebug
  .add(debug.exhibitSphere, "roughness")
  .min(0)
  .max(1)
  .step(0.01)
  .onFinishChange((v) => {
    debug.exhibitSphere.roughness = v;
    exhibitSphere.material.roughness = v;
  });

/**
 * Pedestal debug
 */
const pedestalDebug = gui.addFolder("Pedestal");

pedestalDebug.add(pedestalDebug, "reset").name("Reset settings");

const pedestalDebugSurfaces = pedestalDebug.addFolder("Surfaces");
pedestalDebugSurfaces.add(pedestalSurfaceMaterial, "roughness", 0, 1, 0.01);
pedestalDebugSurfaces.add(pedestalSurfaceMaterial, "metalness", 0, 1, 0.01);

const pedestalDebugTrunk = pedestalDebug.addFolder("Trunk");
pedestalDebugTrunk.add(pedestalTrunk.material, "roughness", 0, 1, 0.01);
pedestalDebugTrunk.add(pedestalTrunk.material, "metalness", 0, 1, 0.01);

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

const wallNormalTexture = textureLoader.load(
  "/textures/wall/red_brick_nor_gl_1k.webp",
);
const wallARMTexture = textureLoader.load(
  "/textures/wall/red_brick_arm_1k.webp",
);
const wallColorTexture = textureLoader.load(
  "/textures/wall/red_brick_diff_1k.webp",
);
wallColorTexture.colorSpace = THREE.SRGBColorSpace;

const wallMaterial = new THREE.MeshStandardMaterial({
  side: THREE.DoubleSide,
  map: wallColorTexture,
  normalMap: wallNormalTexture,
  aoMap: wallARMTexture,
  roughnessMap: wallARMTexture,
  metalnessMap: wallARMTexture,
});

const wall1 = new THREE.Mesh(wallGeometry, wallMaterial);
wall1.position.x = -debug.walls.width / 2;
wall1.position.y = debug.walls.height / 2;
wall1.rotation.y = Math.PI * 0.5;
wall1.receiveShadow = true;

const wall2 = new THREE.Mesh(wallGeometry, wallMaterial);
wall2.position.y = debug.walls.height / 2;
wall2.position.z = -debug.walls.width / 2;
wall2.receiveShadow = true;

scene.add(wall1, wall2);

const wallsDebug = gui.addFolder("Walls");

wallsDebug.add(wallsDebug, "reset").name("Reset settings");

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

const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5);
directionalLight.position.set(3.5, 6, 4);
directionalLight.target.position.set(0, 0.8, 0);
directionalLight.castShadow = true;

// Resolution and cleaness of the shadows
directionalLight.shadow.mapSize.set(1024, 1024);
directionalLight.shadow.bias = -0.0005;
directionalLight.shadow.normalBias = 0.02;

const shadowCam = directionalLight.shadow.camera;
shadowCam.left = -3.5;
shadowCam.right = 3.5;
shadowCam.top = 4.5;
shadowCam.bottom = -2.5;
shadowCam.near = 1;
shadowCam.far = 18;
shadowCam.updateProjectionMatrix();

scene.add(directionalLight, directionalLight.target);

let lightHelper = null;
let cameraHelper = null;

function updateShadowDebug() {
  directionalLight.target.updateMatrixWorld();
  shadowCam.updateProjectionMatrix();
  if (lightHelper !== null) {
    lightHelper.update();
  }
  if (cameraHelper !== null) {
    cameraHelper.update();
  }
}

const directionalLightDebug = gui.addFolder("Directional light");

directionalLightDebug
  .add(directionalLightDebug, "reset")
  .name("Reset settings");

directionalLightDebug.add(directionalLight, "intensity", 0, 8, 0.05);

const axis = ["x", "y", "z"];
for (const coordinate of axis) {
  directionalLightDebug
    .add(directionalLight.position, coordinate, -12, 12, 0.1)
    .onChange(updateShadowDebug);
}

directionalLightDebug
  .add(shadowCam, "left", -10, 0, 0.1)
  .onChange(updateShadowDebug);
directionalLightDebug
  .add(shadowCam, "right", 0, 10, 0.1)
  .onChange(updateShadowDebug);
directionalLightDebug
  .add(shadowCam, "top", 0, 12, 0.1)
  .onChange(updateShadowDebug);
directionalLightDebug
  .add(shadowCam, "bottom", -10, 0, 0.1)
  .onChange(updateShadowDebug);
directionalLightDebug
  .add(shadowCam, "near", 0.1, 10, 0.1)
  .onChange(updateShadowDebug);
directionalLightDebug
  .add(shadowCam, "far", 1, 40, 0.5)
  .onChange(updateShadowDebug);

const helpersDebug = { showHelpers: false };
directionalLightDebug
  .add(helpersDebug, "showHelpers")
  .name("helpers")
  .onChange((v) => {
    if (v) {
      lightHelper = new THREE.DirectionalLightHelper(directionalLight);
      cameraHelper = new THREE.CameraHelper(directionalLight.shadow.camera);
      scene.add(lightHelper, cameraHelper);
    } else {
      scene.remove(lightHelper, cameraHelper);
      lightHelper.dispose();
      cameraHelper.dispose();
      lightHelper = null;
      cameraHelper = null;
    }
  });

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
});
renderer.shadowMap.enabled = true;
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
