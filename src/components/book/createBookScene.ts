import * as THREE from "three";

/**
 * Le livre du moment (le dernier coup de cœur du comité de lectrices), relié en toile,
 * qui s'élève au-dessus de la table et s'ouvre.
 * Séquence jouée une fois : 1. il s'élève, 2. le plat s'ouvre sur la garde,
 * 3. la page de garde tourne, 4. la page de titre reste ouverte.
 * Toutes les textures sont dessinées ici, en code.
 */

/** Le coup de cœur du moment : le livre que la scène relie et ouvre. */
export type FeaturedBook = {
  title: string;
  author: string;
  publisher: string;
  signature?: string;
};

export type BookSceneOptions = {
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  /** Couvre le cadre ; la scène le découpe à la silhouette du livre, seul endroit où il arrête la souris. */
  blocker: HTMLElement;
  reducedMotion: boolean;
  fonts: { sign: string; read: string };
  book: FeaturedBook;
};

export type BookScene = { dispose: () => void };

/** La scène a été abandonnée en cours de construction (le visiteur a quitté la page) ; tout est déjà libéré. */
export class BookSceneCancelled extends Error {}

/** Rend la main au navigateur : un tap, un défilement ou une saisie passe avant l'étape suivante. */
function yieldToMain(): Promise<void> {
  const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  return scheduler?.yield ? scheduler.yield() : new Promise((resolve) => setTimeout(resolve, 0));
}

const COLORS = {
  cloth: "#2e4bc6",
  clothDeep: "#22389a",
  stucco: "#efe6cf",
  ink: "#15120f",
  saffron: "#f3b61f",
  vermilion: "#e4572e",
  paper: "#f7f2e7",
  paperShade: "#e9e1cf",
};

// Dimensions (unités de scène)
const W = 1.38; // largeur de page
const H = 2.0; // hauteur de page
const T = 0.26; // épaisseur du bloc de pages
const B = 0.045; // épaisseur des plats
const O = 0.045; // chasse des plats

// Pose finale : la double page presque de face, à peine renversée (x), et la page de titre
// tournée vers le centre de l'écran, là où se tient le regard (y). Le livre se lève depuis
// une inclinaison un peu plus droite (RISE_TILT) et s'y pose.
const POSE = { x: -0.22, y: 0.2, z: 0.07 };
const RISE_TILT = 0.18;

const COVER_OPEN = Math.PI * 0.945;
const LEAF_OPEN = Math.PI * 0.932;

// Calendrier de la séquence, en millisecondes
const RISE = [0, 1100] as const;
const COVER = [450, 1950] as const;
const LEAF = [1750, 3150] as const;
const SETTLED = 3150;

// Une fois posé, le livre flotte (FLOAT) et s'incline à peine vers la souris (TILT), en radians et unités de scène.
const FLOAT = { y: 0.035, z: 0.012 };
const TILT = { x: 0.06, y: 0.08 };

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const progress = (now: number, [a, b]: readonly [number, number]) =>
  Math.min(1, Math.max(0, (now - a) / (b - a)));

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return { c, ctx };
}

function toTexture(c: HTMLCanvasElement, anisotropy: number) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function speckle(ctx: CanvasRenderingContext2D, w: number, h: number, count: number, color: string, alpha: number) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = Math.random() * alpha;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 1.5, 1 + Math.random() * 1.5);
  }
  ctx.restore();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Enveloppe convexe (chaîne monotone d'Andrew) : toujours parcourue dans le même sens. */
function convexHull(points: [number, number][]): [number, number][] {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const cross = (o: [number, number], a: [number, number], b: [number, number]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: [number, number][]) => {
    const out: [number, number][] = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(pts), ...half([...pts].reverse())];
}

function octagonPath(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, cut = 0.29) {
  const c = s * cut;
  ctx.beginPath();
  ctx.moveTo(x + c, y);
  ctx.lineTo(x + s - c, y);
  ctx.lineTo(x + s, y + c);
  ctx.lineTo(x + s, y + s - c);
  ctx.lineTo(x + s - c, y + s);
  ctx.lineTo(x + c, y + s);
  ctx.lineTo(x, y + s - c);
  ctx.lineTo(x, y + c);
  ctx.closePath();
}

/** Toile de reliure : trame fine, titre et auteur frappés couleur enduit. */
function drawCover(fonts: BookSceneOptions["fonts"], book: FeaturedBook) {
  const w = 1024;
  const h = Math.round((w * (H + 2 * O)) / (W + O));
  const { c, ctx } = makeCanvas(w, h);
  ctx.fillStyle = COLORS.cloth;
  ctx.fillRect(0, 0, w, h);
  // trame de la toile
  ctx.globalAlpha = 0.07;
  ctx.strokeStyle = "#ffffff";
  for (let y = 0; y < h; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y + Math.random());
    ctx.lineTo(w, y + Math.random());
    ctx.stroke();
  }
  ctx.strokeStyle = "#000000";
  for (let x = 0; x < w; x += 3) {
    ctx.beginPath();
    ctx.moveTo(x + Math.random(), 0);
    ctx.lineTo(x + Math.random(), h);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  speckle(ctx, w, h, 9000, "#0b1440", 0.18);
  // mors : léger creux le long du dos
  const mors = ctx.createLinearGradient(0, 0, 90, 0);
  mors.addColorStop(0, "rgba(0,0,0,0.28)");
  mors.addColorStop(0.5, "rgba(255,255,255,0.05)");
  mors.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mors;
  ctx.fillRect(0, 0, 90, h);
  // titre frappé
  ctx.fillStyle = COLORS.stucco;
  ctx.textBaseline = "alphabetic";
  ctx.font = `500 46px ${fonts.sign}`;
  ctx.fillText(book.author, 150, 220);
  ctx.font = `500 118px ${fonts.sign}`;
  wrapLines(ctx, book.title, w - 290).forEach((line, i) => ctx.fillText(line, 146, 370 + i * 112));
  ctx.font = `500 32px ${fonts.sign}`;
  ctx.fillText(book.publisher.toUpperCase(), 152, h - 150);
  octagonPath(ctx, w - 230, h - 196, 64);
  ctx.lineWidth = 6;
  ctx.strokeStyle = COLORS.stucco;
  ctx.stroke();
  // usure de la dorure
  speckle(ctx, w, h, 2500, COLORS.cloth, 0.45);
  return c;
}

/** Garde : pavage d'octogones et de petits carrés, encre et vermillon sur safran. */
function drawEndpaper() {
  const w = 1024;
  const h = Math.round((w * (H + 2 * O)) / (W + O));
  const { c, ctx } = makeCanvas(w, h);
  ctx.fillStyle = COLORS.saffron;
  ctx.fillRect(0, 0, w, h);
  const s = 112;
  const cut = 0.29;
  for (let y = -s; y < h + s; y += s) {
    for (let x = -s; x < w + s; x += s) {
      octagonPath(ctx, x + 6, y + 6, s - 12, cut);
      ctx.lineWidth = 5;
      ctx.strokeStyle = COLORS.ink;
      ctx.stroke();
      // petit carré dans l'interstice
      const q = s * cut * 0.9;
      ctx.save();
      ctx.translate(x + s, y + s);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = COLORS.vermilion;
      ctx.fillRect(-q / 2, -q / 2, q, q);
      ctx.restore();
    }
  }
  speckle(ctx, w, h, 6000, COLORS.ink, 0.08);
  return c;
}

function drawPaper(w: number, h: number) {
  const { c, ctx } = makeCanvas(w, h);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 5000, "#8a7a5c", 0.07);
  return { c, ctx };
}

/** Recto de la page de garde : l'ex-libris de la librairie, tamponné. */
function drawFlyleaf(fonts: BookSceneOptions["fonts"]) {
  const w = 1024;
  const h = Math.round((w * H) / W);
  const { c, ctx } = drawPaper(w, h);
  ctx.save();
  ctx.translate(w * 0.56, h * 0.6);
  ctx.rotate(-0.06);
  ctx.globalAlpha = 0.9;
  octagonPath(ctx, -230, -150, 460, 0.22);
  ctx.lineWidth = 9;
  ctx.strokeStyle = COLORS.vermilion;
  ctx.stroke();
  ctx.fillStyle = COLORS.vermilion;
  ctx.textAlign = "center";
  ctx.font = `italic 400 50px ${fonts.read}`;
  ctx.fillText("ex-libris", 0, -62);
  ctx.font = `500 70px ${fonts.sign}`;
  ctx.fillText("le grain des mots", 0, 20);
  ctx.font = `500 30px ${fonts.sign}`;
  ctx.fillText("2 COURS GAMBETTA  ·  MONTPELLIER", 0, 82);
  ctx.restore();
  // encre irrégulière du tampon
  speckle(ctx, w, h, 4000, COLORS.paper, 0.5);
  return c;
}

/**
 * Verso de la page de garde : là où un livre porte sa justification de tirage,
 * celui-ci dit où et quand on le trouve.
 */
function drawFlyleafBack(fonts: BookSceneOptions["fonts"]) {
  const w = 1024;
  const h = Math.round((w * H) / W);
  const { c, ctx } = drawPaper(w, h);
  // ombre de la gouttière, côté droit sur une page de gauche
  const gutter = ctx.createLinearGradient(w, 0, w - 120, 0);
  gutter.addColorStop(0, "rgba(60,45,25,0.22)");
  gutter.addColorStop(1, "rgba(60,45,25,0)");
  ctx.fillStyle = gutter;
  ctx.fillRect(w - 120, 0, 120, h);
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = "center";
  const cx = w / 2 - 20;
  ctx.font = `italic 400 44px ${fonts.read}`;
  ctx.fillText("Ce livre se trouve", cx, h - 470);
  ctx.fillText("au 2 cours Gambetta, à Montpellier,", cx, h - 410);
  ctx.font = `500 34px ${fonts.sign}`;
  ctx.fillText("LE LUNDI  14H – 19H", cx, h - 320);
  ctx.fillText("DU MARDI AU SAMEDI  10H – 19H", cx, h - 270);
  ctx.fillRect(cx - 40, h - 210, 80, 4);
  return c;
}

/** Page de titre du coup de cœur, sur le dessus du bloc de pages. */
function drawTitlePage(fonts: BookSceneOptions["fonts"], book: FeaturedBook) {
  const w = 1024;
  const h = Math.round((w * H) / W);
  const { c, ctx } = drawPaper(w, h);
  // ombre de la gouttière
  const gutter = ctx.createLinearGradient(0, 0, 120, 0);
  gutter.addColorStop(0, "rgba(60,45,25,0.22)");
  gutter.addColorStop(1, "rgba(60,45,25,0)");
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, 120, h);
  ctx.fillStyle = COLORS.ink;
  const x0 = 210;
  ctx.font = `500 52px ${fonts.sign}`;
  ctx.fillText(book.author, x0, 420);
  ctx.font = `italic 400 118px ${fonts.read}`;
  const lines = wrapLines(ctx, book.title, w - x0 - 120);
  lines.forEach((line, i) => ctx.fillText(line, x0, 590 + i * 122));
  ctx.fillRect(x0, 590 + lines.length * 122, 120, 5);
  ctx.font = `500 34px ${fonts.sign}`;
  ctx.fillText(book.publisher.toUpperCase(), x0, h - 150);
  return c;
}

/** Le papier du comité de lectrices, glissé entre les pages. */
function drawSlip(fonts: BookSceneOptions["fonts"], book: FeaturedBook) {
  const { c, ctx } = makeCanvas(512, 784);
  ctx.fillStyle = "#fbe26a";
  ctx.fillRect(0, 0, 512, 784);
  speckle(ctx, 512, 784, 2500, "#8a6a10", 0.08);
  ctx.fillStyle = COLORS.ink;
  ctx.font = `500 58px ${fonts.sign}`;
  ctx.fillText("coup de cœur", 44, 110);
  ctx.font = `italic 400 44px ${fonts.read}`;
  ctx.fillText("du comité", 46, 180);
  ctx.fillText("de lectrices", 46, 232);
  if (book.signature) {
    ctx.font = `500 40px ${fonts.sign}`;
    ctx.fillText(book.signature, 46, 320);
  }
  return c;
}

/** Tranche : feuillets serrés. */
function drawEdges() {
  const { c, ctx } = makeCanvas(64, 512);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = `rgba(120,100,70,${0.08 + Math.random() * 0.14})`;
    ctx.fillRect(0, y, 64, 1);
  }
  return c;
}

/**
 * Construit la scène par petites étapes, en rendant la main entre chacune : sur un téléphone moyen, tout faire
 * d'un coup bloquait la page près de deux secondes, au moment où l'on veut taper « Venir à la librairie ».
 * `isCancelled` est consulté après chaque étape.
 */
export async function createBookScene(
  { canvas, container, blocker, reducedMotion, fonts, book: featured }: BookSceneOptions,
  isCancelled: () => boolean,
): Promise<BookScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0.15, -0.65, 7.4);
  camera.lookAt(0, -0.04, 0);

  // Une seule lumière, au-dessus et à gauche, comme les ombres CSS de la table.
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x2b211b, 1.55));
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
  sun.position.set(-2.6, 3.4, 6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -3.2;
  sun.shadow.camera.right = 3.2;
  sun.shadow.camera.top = 3.2;
  sun.shadow.camera.bottom = -3.2;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 20;
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  // Le plateau, derrière le livre : il ne reçoit que l'ombre.
  const catcher = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.ShadowMaterial({ color: 0x080503, opacity: 0.42 }),
  );
  catcher.position.z = -1.55;
  catcher.receiveShadow = true;
  scene.add(catcher);

  // Ce qu'il faudra libérer, noté au fil de la construction, qui peut s'arrêter à chaque étape.
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [catcher.material as THREE.Material];
  const cleanups: (() => void)[] = [];
  let raf = 0;
  function dispose() {
    cancelAnimationFrame(raf);
    for (const cleanup of cleanups) cleanup();
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.geometry.dispose();
    });
    for (const mat of materials) mat.dispose();
    for (const tex of textures) tex.dispose();
    renderer.dispose();
  }
  async function step() {
    await yieldToMain();
    if (isCancelled()) {
      dispose();
      throw new BookSceneCancelled();
    }
  }
  await step();

  // Textures : une par étape, chaque toile fait jusqu'à 1024 px de côté.
  async function texture(draw: () => HTMLCanvasElement) {
    const tex = toTexture(draw(), aniso);
    textures.push(tex);
    await step();
    return tex;
  }
  const texCover = await texture(() => drawCover(fonts, featured));
  const texEndpaper = await texture(drawEndpaper);
  const texFlyleaf = await texture(() => drawFlyleaf(fonts));
  const texTitle = await texture(() => drawTitlePage(fonts, featured));
  const texSlip = await texture(() => drawSlip(fonts, featured));
  const texEdgesSide = await texture(drawEdges);
  const texEdgesTop = texEdgesSide.clone();
  textures.push(texEdgesTop);
  texEdgesTop.rotation = Math.PI / 2;
  texEdgesTop.center.set(0.5, 0.5);
  texEdgesTop.needsUpdate = true;
  const texPaper = await texture(() => drawPaper(512, 742).c);
  // Vue de dos, la face arrière d'un plan est en miroir : on retourne la texture.
  const texFlyBack = await texture(() => drawFlyleafBack(fonts));
  texFlyBack.wrapS = THREE.RepeatWrapping;
  texFlyBack.repeat.x = -1;
  texFlyBack.offset.x = 1;

  const cloth = new THREE.MeshStandardMaterial({ color: COLORS.clothDeep, roughness: 0.9 });
  const coverMat = new THREE.MeshStandardMaterial({ map: texCover, roughness: 0.85 });
  const endpaperMat = new THREE.MeshStandardMaterial({ map: texEndpaper, roughness: 0.95 });
  const paperMat = new THREE.MeshStandardMaterial({ map: texPaper, roughness: 0.95 });
  const edgeSideMat = new THREE.MeshStandardMaterial({ map: texEdgesSide, roughness: 1 });
  const edgeTopMat = new THREE.MeshStandardMaterial({ map: texEdgesTop, roughness: 1 });
  const titleMat = new THREE.MeshStandardMaterial({ map: texTitle, roughness: 0.95 });
  const flyFrontMat = new THREE.MeshStandardMaterial({ map: texFlyleaf, roughness: 0.95, side: THREE.FrontSide });
  const flyBackMat = new THREE.MeshStandardMaterial({ map: texFlyBack, roughness: 0.95, side: THREE.BackSide });
  const slipMat = new THREE.MeshStandardMaterial({ map: texSlip, roughness: 0.9, side: THREE.DoubleSide });
  materials.push(cloth, coverMat, endpaperMat, paperMat, edgeSideMat, edgeTopMat, titleMat, flyFrontMat, flyBackMat, slipMat);

  // Hiérarchie : pose (inclinaison fixe) > float (flottement, souris) > book (recentrage)
  const pose = new THREE.Group();
  pose.rotation.set(POSE.x, POSE.y, POSE.z);
  const float = new THREE.Group();
  const book = new THREE.Group();
  pose.add(float);
  float.add(book);
  scene.add(pose);

  const boardGeo = new THREE.BoxGeometry(W + O, H + 2 * O, B);
  const back = new THREE.Mesh(boardGeo, [cloth, cloth, cloth, cloth, endpaperMat, cloth]);
  back.position.set((W + O) / 2, 0, -B / 2);

  const spine = new THREE.Mesh(new THREE.BoxGeometry(B, H + 2 * O, T + 2 * B), cloth);
  spine.position.set(-B / 2, 0, T / 2);

  // BoxGeometry : [+x, -x, +y, -y, +z, -z]
  const pages = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), [
    edgeSideMat,
    paperMat,
    edgeTopMat,
    edgeTopMat,
    titleMat,
    paperMat,
  ]);
  pages.position.set(W / 2, 0, T / 2);

  const coverPivot = new THREE.Group();
  coverPivot.position.set(0, 0, T);
  const front = new THREE.Mesh(boardGeo, [cloth, cloth, cloth, cloth, coverMat, endpaperMat]);
  front.position.set((W + O) / 2, 0, B / 2);
  coverPivot.add(front);

  // Page de garde : un plan segmenté qu'on courbe en tournant.
  const SEG = 36;
  const leafGeo = new THREE.PlaneGeometry(W, H, SEG, 1);
  leafGeo.translate(W / 2, 0, 0);
  const leafPos = leafGeo.attributes.position as THREE.BufferAttribute;
  const leafX: number[] = [];
  for (let i = 0; i < leafPos.count; i++) leafX.push(leafPos.getX(i));
  const leafPivot = new THREE.Group();
  leafPivot.position.set(0, 0, T + 0.006);
  const leafFront = new THREE.Mesh(leafGeo, flyFrontMat);
  const leafBack = new THREE.Mesh(leafGeo, flyBackMat);
  leafPivot.add(leafFront, leafBack);

  // Glissé sous la page de titre : seule la partie qui dépasse du haut du livre se voit.
  const slip = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.92), slipMat);
  slip.position.set(W * 0.7, H / 2 + 0.2, T - 0.012);
  slip.rotation.z = -0.07;

  book.add(back, spine, pages, coverPivot, leafPivot, slip);
  for (const m of [back, spine, pages, front, leafFront, leafBack, slip]) {
    m.castShadow = true;
    m.receiveShadow = true;
  }

  function bendLeaf(p: number) {
    const base = p * LEAF_OPEN;
    const curl = Math.sin(p * Math.PI) * 0.85;
    const dx = W / SEG;
    const cols: { x: number; z: number }[] = [{ x: 0, z: 0 }];
    for (let i = 0; i < SEG; i++) {
      const t = i / SEG;
      const a = Math.min(Math.PI * 0.99, base + curl * t * t);
      const prev = cols[i];
      cols.push({ x: prev.x + dx * Math.cos(a), z: prev.z + dx * Math.sin(a) });
    }
    for (let v = 0; v < leafPos.count; v++) {
      const col = Math.round((leafX[v] / W) * SEG);
      leafPos.setX(v, cols[col].x);
      leafPos.setZ(v, cols[col].z);
    }
    leafPos.needsUpdate = true;
    leafGeo.computeVertexNormals();
  }

  let shownAt = 0;
  function applyState(now: number) {
    shownAt = now;
    const rise = easeOutExpo(progress(now, RISE));
    const cover = easeInOutCubic(progress(now, COVER));
    const leaf = easeInOutCubic(progress(now, LEAF));
    float.position.y = -0.38 * (1 - rise);
    float.position.z = -0.4 * (1 - rise);
    pose.rotation.x = POSE.x + RISE_TILT * (1 - rise);
    coverPivot.rotation.y = -cover * COVER_OPEN;
    book.position.x = -W / 2 + (W / 2) * cover;
    bendLeaf(leaf);
  }

  /**
   * Découpe `blocker` à la silhouette du livre posé, pour toutes les poses du flottement et de l'inclinaison vers
   * la souris : un clic sur le livre ne tombe pas sur le livre de la table caché dessous, et l'ombre portée laisse
   * passer les clics. Une enveloppe par pièce du livre, réunies : une seule couvrirait aussi le vide autour du
   * papier du comité.
   */
  const parts = [back, spine, pages, front, leafFront, slip];
  const signs = [-1, 1];
  const poses = reducedMotion
    ? [[0, 0, 0, 0]]
    : signs.flatMap((a) =>
        signs.flatMap((b) => signs.flatMap((c) => signs.map((d) => [a * FLOAT.y, b * TILT.x, c * TILT.y, d * FLOAT.z]))),
      );
  const corner = new THREE.Vector3();
  function outline(width: number, height: number) {
    const was = shownAt;
    const kept = { y: float.position.y, x: float.rotation.x, ry: float.rotation.y, z: float.rotation.z };
    applyState(SETTLED);
    for (const mesh of parts) mesh.geometry.computeBoundingBox();
    camera.updateMatrixWorld();
    const points = parts.map(() => [] as [number, number][]);
    for (const [y, rx, ry, rz] of poses) {
      float.position.y = y;
      float.rotation.set(rx, ry, rz);
      pose.updateMatrixWorld(true);
      parts.forEach((mesh, i) => {
        const { min, max } = mesh.geometry.boundingBox!;
        for (let c = 0; c < 8; c++) {
          corner.set(c & 1 ? max.x : min.x, c & 2 ? max.y : min.y, c & 4 ? max.z : min.z);
          corner.applyMatrix4(mesh.matrixWorld).project(camera);
          points[i].push([((corner.x + 1) / 2) * width, ((1 - corner.y) / 2) * height]);
        }
      });
    }
    applyState(was);
    float.position.y = kept.y;
    float.rotation.set(kept.x, kept.ry, kept.z);
    const d = points
      .map((pts) => `M${convexHull(pts).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`)
      .join("");
    blocker.style.clipPath = `path(nonzero, "${d}")`;
  }
  cleanups.push(() => blocker.style.removeProperty("clip-path"));

  // Taille
  function resize() {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Le livre ouvert doit tenir dans le cadre, quelle que soit sa proportion ; le recul minimal
    // garde le papier du comité sous le menu sur les écrans bas (1280×720, 1366×768).
    const fit = Math.max(1.12, 1.18 / camera.aspect);
    camera.position.z = 7.4 * fit;
    camera.updateProjectionMatrix();
    outline(width, height);
  }
  resize();

  // Avant la première image : les textures partent vers la carte graphique une par une, puis les shaders se
  // compilent sans bloquer la page quand le navigateur le permet (KHR_parallel_shader_compile).
  for (const tex of textures) {
    renderer.initTexture(tex);
    await step();
  }
  await renderer.compileAsync(scene, camera);
  await step();

  const ro = new ResizeObserver(() => {
    resize();
    if (!running) renderer.render(scene, camera);
  });
  ro.observe(container);
  cleanups.push(() => ro.disconnect());

  // Souris : le livre s'incline à peine vers le pointeur.
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  function onPointer(e: PointerEvent) {
    tilt.tx = (e.clientY / window.innerHeight - 0.5) * 2 * TILT.x;
    tilt.ty = (e.clientX / window.innerWidth - 0.5) * 2 * TILT.y;
  }

  let running = false;
  let visible = true;
  let start = -1;

  function frame(t: number) {
    if (start < 0) start = t;
    const now = t - start;
    applyState(now);
    if (now > SETTLED) {
      const idle = (now - SETTLED) / 1000;
      float.position.y = Math.sin(idle * ((2 * Math.PI) / 6.5)) * FLOAT.y;
      float.rotation.z = Math.sin(idle * ((2 * Math.PI) / 9)) * FLOAT.z;
    }
    tilt.x += (tilt.tx - tilt.x) * 0.05;
    tilt.y += (tilt.ty - tilt.y) * 0.05;
    float.rotation.x = tilt.x;
    float.rotation.y = tilt.y;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  function play() {
    if (running || reducedMotion || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame((t) => {
      // Reprendre la séquence là où elle s'était arrêtée.
      if (start >= 0) start = t - pausedAt;
      frame(t);
    });
  }
  let pausedAt = 0;
  function pause() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(raf);
    pausedAt = performance.now() - start;
  }

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else pause();
    },
    { threshold: 0.05 },
  );
  function onVisibility() {
    if (document.hidden) pause();
    else play();
  }

  if (reducedMotion) {
    applyState(SETTLED);
    renderer.render(scene, camera);
  } else {
    applyState(0);
    renderer.render(scene, camera);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    io.observe(container);
    cleanups.push(() => {
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    });
  }

  return { dispose };
}
