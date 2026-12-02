import "./style.css";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { asThreeJS } from "./pixelizer.js";
import Alpine from 'alpinejs';
import AnchorJS from 'anchor-js';

// not the best practice, but oh well ;)
THREE.ColorManagement.enabled = false;

import spaceUrl from './assets/space.jpg';
import laughiconUrl from './assets/laughicon.png';
import moonUrl from './assets/moon.jpg';
import normalUrl from './assets/normal.jpg';
import apiDocsHtml from './api.md';

function buildTOCGraph(level, i, headings, ids) {
  if (!headings[i].id) {
    headings[i].id = headings[i].textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    ids.push(headings[i].id);
    
    const count = ids.filter(item => item === headings[i].id).length;
    
    if (count != 1) headings[i].id += `-${count - 1}`;
  }
  
  const g = { heading: headings[i].innerHTML, id: headings[i].id, childHeadings: [] };
  console.log(ids);
  let j = i + 1;
  while (j < headings.length) {
    const e = headings[j];
    const eLevel = parseInt(e.tagName.replace("H",""));
    if (eLevel <= level) break; // stop when same or higher level
    g.childHeadings.push(buildTOCGraph(eLevel, j, headings, ids));
    // skip past the subtree we just consumed
    while (j+1 < headings.length && parseInt(headings[j+1].tagName.replace("H","")) > eLevel) {
      j++;
    }
    j++;
  }
  return g;
}

function buildTOCView(g, parentElement) {
  const li = document.createElement("li");

  const a = document.createElement("a");
  a.href = `#${g.id}`;
  a.innerHTML = g.heading;
  li.appendChild(a);

  if (g.childHeadings.length > 0) {
    const ul = document.createElement("ul");
    for (let subG of g.childHeadings) {
      buildTOCView(subG, ul);
    }
    li.appendChild(ul);
  }

  parentElement.appendChild(li);
}

(async function() {
  const canvas = document.querySelector("#bg");

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
  });
  
  const textureLdr = new THREE.TextureLoader();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    window.devicePixelRatio
  );

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  camera.position.setZ(30);
  camera.position.setX(-3);

  const composer =
    new EffectComposer(renderer);

  composer.addPass(
    new RenderPass(scene, camera)
  );

  const pixelizer = await asThreeJS({
    initialSqSize: 5,
  });

  composer.addPass(pixelizer);
  
  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    composer.setSize(width, height);
  }

  window.addEventListener("resize", resize);
  resize();

  renderer.render(scene, camera);

  // Torus

  const geometry = new THREE.TorusGeometry(10, 3, 16, 100);
  const material = new THREE.MeshStandardMaterial({ color: 0xff6347 });
  const torus = new THREE.Mesh(geometry, material);

  scene.add(torus);

  // Lights

  const pointLight = new THREE.PointLight(0xffffff);
  pointLight.position.set(5, 5, 5);
  pointLight.intensity = Math.PI;
  pointLight.decay = 0;

  const ambientLight = new THREE.AmbientLight(0xffffff);
  ambientLight.intensity = Math.PI;
  ambientLight.decay = 0;
  
  scene.add(pointLight, ambientLight);

  // Helpers

  // const lightHelper = new THREE.PointLightHelper(pointLight)
  // const gridHelper = new THREE.GridHelper(200, 50);
  // scene.add(lightHelper, gridHelper)

  // const controls = new OrbitControls(camera, renderer.domElement);

  function addStar() {
    const geometry = new THREE.SphereGeometry(0.25, 24, 24);
    const material = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const star = new THREE.Mesh(geometry, material);

    const [x, y, z] = Array(3)
      .fill()
      .map(() => THREE.MathUtils.randFloatSpread(100));

    star.position.set(x, y, z);
    scene.add(star);
  }

  Array(200).fill().forEach(addStar);

  // Background

  const spaceTexture = textureLdr.load(spaceUrl);
  scene.background = spaceTexture;

  // Avatar

  const laughTexture = textureLdr.load(laughiconUrl, (tex) => {
    // Disable magnification interpolation (upscaling)
    tex.magFilter = THREE.NearestFilter;

    // Disable minification interpolation (downscaling)
    tex.minFilter = THREE.NearestFilter;

    // Optional: If you don't need mipmaps, you can also disable them
    tex.generateMipmaps = false;

    tex.needsUpdate = true;
  });

  const laugh = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), new THREE.MeshBasicMaterial({ map: laughTexture }));

  scene.add(laugh);

  // Moon

  const moonTexture = textureLdr.load(moonUrl);
  const normalTexture = textureLdr.load(normalUrl);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(3, 32, 32),
    new THREE.MeshStandardMaterial({
      map: moonTexture,
      normalMap: normalTexture,
    })
  );

  scene.add(moon);

  moon.position.z = 30;
  moon.position.setX(-10);

  laugh.position.z = -5;
  laugh.position.x = 2;

  // Scroll Animation

  function moveCamera() {
    const t = (document.body.getBoundingClientRect().top / Math.max(
      document.body.scrollHeight, 
      document.body.offsetHeight, 
      document.documentElement.clientHeight, 
      document.documentElement.scrollHeight, 
      document.documentElement.offsetHeight
    )) * 8000;
    
    moon.rotation.x += 0.025;
    moon.rotation.y += 0.0375;
    moon.rotation.z += 0.025;

    laugh.rotation.y += 0.01;
    laugh.rotation.z += 0.01;

    camera.position.z = t * -0.01;
    camera.position.x = t * -0.0002;
    camera.rotation.y = t * -0.0002;
  }

  document.body.onscroll = moveCamera;
  moveCamera();

  Alpine.data('play', () => ({
    _dither: 0.15,
    get dither() { return this._dither; },
    set dither(v) {
      v = Number(v);
      
      this._dither = v;
      pixelizer.setDitherStrength(v);
    },
    
    _pxSize: 5,
    get pxSize() { return this._pxSize; },
    set pxSize(v) {
      v = Number(v);
      
      this._pxSize = v;
      pixelizer.setPixelSize(v);
    },
    
    get enabled() { return pixelizer.enabled; },
    set enabled(v) { pixelizer.enabled = v; },
    
    _perfect: false,
    get perfect() { return this._perfect; },
    set perfect(v) {
      this._perfect = v;
      pixelizer.setPerfectlyAccurateMode(v);
    },
    
    genConf() {
      // If you don't understand this function please ask your agent to
      // parse it, idc anymore
      return `\
// Generated using the pixelizer.js playground
// https://tiash.is-cool.dev/pixelizerjs
{
  initialSqSize: ${JSON.stringify(this.pxSize)}, ${!this.adaptive ? (this.paletteArr !== null ? `
  palette: /* ${this.palette} */ ${
    JSON.stringify(this.paletteArr, null, 2)
      .split('\n')
      .map((line, index) => (index === 0 ? line : '  ' + line))
      .join('\n')
  }` : "") : `
  xAdaptivePalette: ${this.adaptive},`
}
  perfectlyAccurate: ${this.perfect},
  dithering: ${this.dither},
}`;
    },
    
    _adaptive: false,
    get adaptive() { return this._adaptive; },
    set adaptive(v) {
      this._adaptive = v;
      pixelizer.xSetAdaptivePalette(v);
    },
    
    copyConf() {
      navigator.clipboard.writeText(
        this.genConf()
      );

      this.error = "Configuration copied!";

      setTimeout(() => {
        if (this.error === "Configuration copied!") {
          this.error = "";
        }
      }, 2000);
    },
    
    error: "",
    palette: "Resurrect 64 by Kerrie Lake on Lospec (default)",
    paletteArr: null,
    
    async loadLospecPalette(e) {
      const id = document.getElementById("lospec-palette").value
        .toLowerCase()
        .replaceAll(" ", "-")
        .replace(/[^a-zA-Z0-9-]/g, "");
      
      this.error = "Loading...";
      
      try {
        const res = await fetch(`https://lospec.com/palette-list/${id}.json`);
        if (!res.ok) {
          this.error = `Request failed (HTTP error ${res.status})`;
          return; 
        }
        
        const obj = await res.json();
        pixelizer.setPalette(obj.colors);
        
        this.palette = `${obj.name} by ${obj.author || "(Anonymous)"} on Lospec`;
        this.paletteArr = obj.colors;
        this.error = "";
      } catch (err) {
        this.error = `Palette "${id}" not found or request blocked (CORS/Network error).`;
        console.error("Fetch threw an error:", err);
      }
    },
    
    loadJSONPalette(e) {
      const json = document.getElementById("json-palette").value;
      
      try {
        const palette = JSON.parse(json);
        pixelizer.setPalette(palette);
        
        this.palette = "whatever ;)";
        this.paletteArr = palette;
      
        this.error = "";
      } catch (err) {
        this.error = err;
      }
    },
  }));

  window._pixelizer = pixelizer;
  
  document.getElementById("docs").innerHTML = apiDocsHtml;

  const docContainer = document.getElementById("docs");
  const headers = docContainer.querySelectorAll("h1, h2, h3, h4, h5, h6");
  const tocNav = document.getElementById("toc");
  const ids = [];

  if (tocNav && headers.length > 0) {
    buildTOCView(buildTOCGraph(1, 0, headers, ids), tocNav);
  }
 
  const anchors = new AnchorJS();
  anchors.options["class"] = "anchor";
  anchors.add("#docs h1, #docs h2, #docs h3, #docs h4, #docs h5, #docs h6");
  
  Alpine.start();

  // Animation Loop

  function animate() {
    requestAnimationFrame(animate);

    torus.rotation.x += 0.02;
    torus.rotation.y += 0.01;
    torus.rotation.z += 0.02;

    moon.rotation.x += 0.01;

    composer.render();
  }

  animate();
})();