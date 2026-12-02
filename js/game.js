
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const TILE = 60;
const WORLD_COLS = 13;
const WORLD_ROWS = 19;
const WORLD_WIDTH = WORLD_COLS * TILE;
const WORLD_HEIGHT = WORLD_ROWS * TILE;


// ===============================
// ASSASSINATOR AUDIO SYSTEM
// ===============================

const backgroundMusic = new Audio("assets/audio/background.wav");
backgroundMusic.loop = true;
backgroundMusic.volume = 0.35;
backgroundMusic.preload = "auto";

const gunshotSound = new Audio("assets/audio/gunshot.wav");
gunshotSound.volume = 0.75;
gunshotSound.preload = "auto";

const stabSound = new Audio("assets/audio/stab.wav");
stabSound.volume = 0.85;
stabSound.preload = "auto";

let audioStarted = false;

function startGameAudio() {
  if (audioStarted) return;

  audioStarted = true;

  backgroundMusic.play().catch(error => {
    console.log("Background music could not start:", error);
  });

  window.removeEventListener("pointerdown", startGameAudio);
  window.removeEventListener("keydown", startGameAudio);
}

window.addEventListener("pointerdown", startGameAudio);
window.addEventListener("keydown", startGameAudio);


// ASSASSINATOR DIRECTIONAL SPRITE
const playerSprite = new Image();

playerSprite.src = "assets/assassinator_directional.png";

let playerSpriteLoaded = false;

playerSprite.onload = () => {
  playerSpriteLoaded = true;
  console.log("ASSASSINATOR directional sprite loaded!");
};

playerSprite.onerror = () => {
  console.error("Could not load directional player sprite.");
};

let screenWidth = 720;
let screenHeight = 827;

// ASSASSINATOR GUARD WALK SPRITE
const guardSprite = new Image();

guardSprite.src = "assets/assassinator_guard_walk_6x4_final.png";

let guardSpriteLoaded = false;

guardSprite.onload = () => {
  guardSpriteLoaded = true;
  console.log("ASSASSINATOR guard sprite loaded!");
};

guardSprite.onerror = () => {
  console.error("Could not load guard sprite.");
};


function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;

  const rect = canvas.parentElement.getBoundingClientRect();

  screenWidth = rect.width;
  screenHeight = rect.height;

  canvas.width = Math.round(screenWidth * dpr);
  canvas.height = Math.round(screenHeight * dpr);

  canvas.style.width = screenWidth + "px";
  canvas.style.height = screenHeight + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}


addEventListener("resize", resizeCanvas);
resizeCanvas();

const map = Array.from({ length: WORLD_ROWS },
  () => Array(WORLD_COLS).fill(0));

for (let x = 0; x < WORLD_COLS; x++) {
  map[0][x] = 1;
  map[WORLD_ROWS - 1][x] = 1;
}
for (let y = 0; y < WORLD_ROWS; y++) {
  map[y][0] = 1;
  map[y][WORLD_COLS - 1] = 1;
}


let obstacles = [];

let concreteCount = 0;
let woodenCount = 0;
let cargoCount = 0;


// Generate a different but repeatable maze for each level.


function generateLevelLayout(level) {

  const layouts = {

    // LEVEL 1 - Original layout
    1: [
      "XXXXXXXXXXXXX",
      "X.WCC...CCCCX",
      "X.....W....CX",
      "XCCC.WW...BBX",
      "X.......CCCCX",
      "XC.C.CB.....X",
      "X..C.BB.CB..X",
      "X.CC....CCC.X",
      "X.....B.C...X",
      "X..C.BC.C.B.X",
      "XB.C.BB.C...X",
      "XCCC....CCCCX",
      "XWW........WX",
      "X.....BB....X",
      "X.CC.CCBCC..X",
      "X.CC.CC.CC..X",
      "X..W........X",
      "X.....P.....X",
      "XXXXXXXXXXXXX"
    ],

    // LEVEL 2 - Original layout
    2: [
      "XXXXXXXXXXXXX",
      "X..CW....C.BX",
      "XB.WW.C.....X",
      "XB.....B.C..X",
      "XB.WW..B.CB.X",
      "X..WC....CC.X",
      "X......W....X",
      "X..BB..W....X",
      "X.CCB.WW....X",
      "X.CCB...CCCCX",
      "X.......C...X",
      "XC..B...CB..X",
      "X..WWW..CBB.X",
      "X.CCCCC.C...X",
      "X...WWW.....X",
      "X.C.C.C.C.BBX",
      "X..........BX",
      "XWW...PBB..WX",
      "XXXXXXXXXXXXX"
    ],

    // LEVEL 3 - New symbol system
    
    3: [
      "XXXXXXXXXXXXX",
      "XBDDD......RX",
      "X..D..WWB.WRX",
      "X.....RRD..WX",
      "X.DDD..DD...X",
      "X.WRD.....B.X",
      "X..RD.BBDDD.X",
      "X.....GGD...X",
      "XRC.C..BD.CWX",
      "XRW.......RRX",
      "X....BB.....X",
      "X.D.DDDDD.D.X",
      "X.D.WWDR..D.X",
      "X....WDR....X",
      "XRD...D..BD.X",
      "XRD.C.D.CBD.X",
      "XR..B...BB..X",
      "XRW...P....WX",
      "XXXXXXXXXXXXX"
    ],


    // LEVEL 4 - New symbol system
    4: [
     "XXXXXXXXXXXXX",
     "XDDDDDDDDDDDX",
     "XD..DW......X",
     "XD.GD...RR..X",
     "XD.GD.C.WC.BX",
     "X.......WW.GX",
     "X..D.DB....GX",
     "X..D.D....DDX",
     "X.GD.D....DDX",
     "X.GD.DG.....X",
     "X..D.DG.RR..X",
     "X.......CW..X",
     "X.RDDD.....WX",
     "X.RDDD.C.WWWX",
     "X..DDD...RDDX",
     "X......C.RDDX",
     "XR.DD....WRRX",
     "XR.DDBP...RRX",
     "XXXXXXXXXXXXX"
    ],

    // LEVEL 5 - New symbol system
    5: [
     "XXXXXXXXXXXXX",
     "X....RR.....X",
     "X.RR..W.CG..X",
     "X..GG...RG..X",
     "X.DDDD.GRB.WX",
     "X.DB...GC..WX",
     "X.D.........X",
     "X....D..GG..X",
     "X..DDDB..C.WX",
     "X...GGW....BX",
     "XG..........X",
     "XGC.C.DDDD..X",
     "XBB.....BD.BX",
     "XB...BD....BX",
     "X...GGDB.D..X",
     "X.C.CBDDDD..X",
     "X..........RX",
     "XB.GG.P..C.RX",
     "XXXXXXXXXXXXX"
    ],

    // LEVEL 6 - New symbol system
    6: [
     "XXXXXXXXXXXXX",
     "X...........X",
     "X.DDD..W..D.X",
     "X..D...DDDD.X",
     "X.BDGG.RR...X",
     "X..........WX",
     "X.DDDD.C.WCWX",
     "X.DW.D...WRRX",
     "X....D......X",
     "X.DDDD.DD.D.X",
     "X......D..D.X",
     "X...RRWD.WD.X",
     "X.DDDDRDDDD.X",
     "X.D..DR.....X",
     "X.DW.....RR.X",
     "X.DDDD.C.WC.X",
     "X...........X",
     "XWB.C.P.C.RRX",
     "XXXXXXXXXXXXX"
   ],

   // LEVEL 7 - New symbol system  
   7: [
     "XXXXXXXXXXXXX",
     "X....DDD...WX",
     "XW.W..D..W..X",
     "XR.DD...WRR.X",
     "XR.DDR..WW..X",
     "X....R......X",
     "X......DDDW.X",
     "X.GB........X",
     "X.GDD.W.DDD.X",
     "X..DD..RD...X",
     "XR.DD..RDB..X",
     "XR.....BDGB.X",
     "X...RR..DG..X",
     "X.DDDDD.D...X",
     "X...WWW.....X",
     "X.C.C.C.C...X",
     "X..........WX",
     "XRR...PWW..WX",
     "XXXXXXXXXXXXX"
   ],
    
   // LEVEL 8 - New symbol system
   8: [
     "XXXXXXXXXXXXX",
     "X...D.....GGX",
     "X.B.DG..D.C.X",
     "XDD.DG..D...X",
     "X......BDGC.X",
     "X.C.C..BDG..X",
     "X.RRW..BDB..X",
     "XDDDDD..DBC.X",
     "X........BB.X",
     "X.BBGG......X",
     "XCBDDDDDD.DDX",
     "X....RRW...DX",
     "XC.D......WDX",
     "X..D....RRWDX",
     "XC.DDD.DDDDDX",
     "XG...D.D..GGX",
     "XG.C........X",
     "XBGG..P..WRRX",
     "XXXXXXXXXXXXX"
   ],

   // LEVEL 9 -  New symbol system
    9: [
     "XXXXXXXXXXXXX",
     "X..DDDDDD...X",
     "X..DDDDDD.W.X",
     "XR..GGBB..W.X",
     "XR..........X",
     "XD.DD..RR..DX",
     "XDWDD..WDD.DX",
     "XDWDD...DD.DX",
     "XRR.....DD.BX",
     "X...WW.....BX",
     "X..DDW..DD.BX",
     "X..DD..BDD..X",
     "X......BB...X",
     "XW..........X",
     "XD..DDDDD..DX",
     "XD..DDDDD.RDX",
     "X.........RGX",
     "X.GGB.P....GX",
     "XXXXXXXXXXXXX"
   ],

   // LEVEL 10 - New symbol system
    10: [
     "XXXXXXXXXXXXX",
     "X...DD......X",
     "X.C.DD...BC.X",
     "X...........X",
     "XG.DDDDDDD..X",
     "XG.DD......WX",
     "X..DD.DDDD.RX",
     "XW....DDDD.RX",
     "XR.DDDD.....X",
     "XR.DDDD.DD..X",
     "X.....D.DD.GX",
     "X..DD.D.DD.GX",
     "XR.DD.D....BX",
     "XR.DD.DDDD..X",
     "XW.DD.DDDD..X",
     "X......GG...X",
     "X..........WX",
     "XRRW..P...RRX",
     "XXXXXXXXXXXXX"
    ],

  



  };

  const layout = layouts[level] || layouts[1];

  const concrete = [];
  const concreteWalls = [];
  const wooden = [];
  const woodenFormations = [];
  const cargo = [];
  const cargoFormations = [];

  const errors = [];

  // Validate the grid dimensions and symbols.
  for (let y = 0; y < layout.length; y++) {

    if (layout[y].length !== WORLD_COLS) {
      errors.push(`Row ${y + 1} has an incorrect width.`);
      continue;
    }

    for (let x = 0; x < layout[y].length; x++) {

      const symbol = layout[y][x];

      if (!"X.CDWRBGP".includes(symbol)) {
        errors.push(
          `Unknown symbol '${symbol}' at row ${y + 1}, column ${x + 1}.`
        );
      }
    }
  }

  // Find pairs of R or G.
  function collectPairs(symbol) {

    const used = new Set();
    const formations = [];

    // Check horizontal pairs first.
    for (let y = 0; y < layout.length; y++) {
      for (let x = 0; x < WORLD_COLS - 1; x++) {

        const key1 = `${x},${y}`;
        const key2 = `${x + 1},${y}`;

        if (
          layout[y][x] === symbol &&
          layout[y][x + 1] === symbol &&
          !used.has(key1) &&
          !used.has(key2)
        ) {

          formations.push([x, y, 2, 1]);

          used.add(key1);
          used.add(key2);
        }
      }
    }

    // Check remaining vertical pairs.
    for (let y = 0; y < layout.length - 1; y++) {
      for (let x = 0; x < WORLD_COLS; x++) {

        const key1 = `${x},${y}`;
        const key2 = `${x},${y + 1}`;

        if (
          layout[y][x] === symbol &&
          layout[y + 1][x] === symbol &&
          !used.has(key1) &&
          !used.has(key2)
        ) {

          formations.push([x, y, 1, 2]);

          used.add(key1);
          used.add(key2);
        }
      }
    }

    // Report every unmatched symbol.
    for (let y = 0; y < layout.length; y++) {
      for (let x = 0; x < WORLD_COLS; x++) {

        if (
          layout[y][x] === symbol &&
          !used.has(`${x},${y}`)
        ) {
          errors.push(
            `Unmatched ${symbol} at row ${y + 1}, column ${x + 1}.`
          );
        }
      }
    }

    return formations;
  }

  const woodenFormationsFound = collectPairs("R");
  const cargoFormationsFound = collectPairs("G");

  // Stop generation if the layout contains errors.
  if (errors.length > 0) {

    console.error("ASSASSINATOR layout errors:", errors);

    alert(
      `LEVEL ${level} LAYOUT ERROR:\n\n` +
      errors.join("\n")
    );

    return false;
  }

  // Read all independent objects and concrete wall tiles.
  for (let y = 0; y < layout.length; y++) {
    for (let x = 0; x < WORLD_COLS; x++) {

      const symbol = layout[y][x];

      if (symbol === "C") {
        concrete.push([x, y, 1, 1]);
      }

      else if (symbol === "D") {
        concreteWalls.push([x, y, 1, 1]);
      }

      else if (symbol === "W") {
        wooden.push([x, y, 1, 1]);
      }

      else if (symbol === "B") {
        cargo.push([x, y, 1, 1]);
      }
    }
  }

  // Build the complete obstacle list.
  obstacles = [
    ...concrete,
    ...concreteWalls,
    ...wooden,
    ...woodenFormationsFound,
    ...cargo,
    ...cargoFormationsFound
  ];

  // Keep category information for the drawing system.
  obstacles.concreteIndependent = concrete;
  obstacles.concreteWalls = concreteWalls;
  obstacles.woodenIndividuals = wooden;
  obstacles.woodenFormations = woodenFormationsFound;
  obstacles.cargoIndividuals = cargo;
  obstacles.cargoFormations = cargoFormationsFound;

  concreteCount = concrete.length + concreteWalls.length;
  woodenCount = wooden.length + woodenFormationsFound.length;
  cargoCount = cargo.length + cargoFormationsFound.length;

  // Clear the previous collision map.
  for (let y = 0; y < WORLD_ROWS; y++) {
    for (let x = 0; x < WORLD_COLS; x++) {
      map[y][x] = 0;
    }
  }

  // Mark solid objects and boundary walls.
  for (let y = 0; y < layout.length; y++) {
    for (let x = 0; x < WORLD_COLS; x++) {

      const symbol = layout[y][x];

      if ("XCDWBRG".includes(symbol)) {
        map[y][x] = 1;
      }
    }
  }

  return true;
}


const player = {
  x: TILE * 6.5,
  y: TILE * 17.5,
  speed: 190,
  radius: 19,
  health: 100,
  maxHealth: 100,
  angle: -Math.PI / 2,
  walkTime: 0
};

const camera = { x: 0, y: 0, smoothness: 5 };

const keys = {};
let path = [];
let pathIndex = 0;
let targetGuard = null;
let chaseStartTile = "";
let chaseGoalTile = "";
let eliminated = 0;
const bloodStains = [];
// KEY COLLECTION SYSTEM
let missionKey = null;
let keyCollected = false;

let keyNotificationTime = 0;
let keyNotificationY = -70;
let lastTime = 0;
// MENU AND GAME STATE
let gameStarted = false;
let gamePaused = false;
let currentLevel = 1;
// Mission progression.
let highestUnlockedLevel = Number(
  localStorage.getItem("assassinatorUnlockedLevel") || 1
);

highestUnlockedLevel = Math.max(1, Math.min(10, highestUnlockedLevel));
let message = "";
let messageTime = 0;

const directions = [
  [0, -1], [0, 1], [-1, 0], [1, 0]
];

function isWalkable(x, y) {
  return x >= 0 && y >= 0 &&
    x < WORLD_COLS && y < WORLD_ROWS &&
    map[y][x] === 0;
}

function canStandAt(x, y) {
  const r = player.radius;
  return [
    [x-r, y-r], [x+r, y-r],
    [x-r, y+r], [x+r, y+r]
  ].every(([px, py]) =>
    isWalkable(Math.floor(px/TILE), Math.floor(py/TILE))
  );
}

function nearestWalkableTile(col, row) {
  if (isWalkable(col, row)) return { x: col, y: row };

  for (let r = 1; r <= 5; r++) {
    for (let y = row-r; y <= row+r; y++) {
      for (let x = col-r; x <= col+r; x++) {
        if (Math.max(Math.abs(x-col), Math.abs(y-row)) === r &&
            isWalkable(x, y)) return { x, y };
      }
    }
  }
  return null;
}

function placeMissionKey() {
  missionKey = null;
  keyCollected = false;

  // Level 10 does not require a key.
  if (currentLevel === 10) return;

  const candidates = [];

  const startX = Math.floor(player.x / TILE);
  const startY = Math.floor(player.y / TILE);

  // Find every walkable tile connected to the player.
const reachable = new Set();
const queue = [{ x: startX, y: startY }];

reachable.add(`${startX},${startY}`);

for (let i = 0; i < queue.length; i++) {
  const current = queue[i];

  for (const [dx, dy] of directions) {
    const x = current.x + dx;
    const y = current.y + dy;
    const key = `${x},${y}`;

    if (!isWalkable(x, y) || reachable.has(key)) continue;

    reachable.add(key);
    queue.push({ x, y });
  }
}

  for (let y = 1; y < WORLD_ROWS - 1; y++) {
    for (let x = 1; x < WORLD_COLS - 1; x++) {

      if (!isWalkable(x, y)) continue;
      if (!reachable.has(`${x},${y}`)) continue;

      // Keep the key away from the player's starting area.
      const distance = Math.hypot(
        x - startX,
        y - startY
      );

      if (distance < 5) continue;

      // Avoid placing the key directly beside a guard.
      const nearGuard = guards.some(guard =>
        Math.hypot(
          x - Math.floor(guard.x / TILE),
          y - Math.floor(guard.y / TILE)
        ) < 3
      );

      if (nearGuard) continue;

      candidates.push({ x, y });
    }
  }

  if (candidates.length === 0) {
    console.error("No valid key position found for level", currentLevel);
    return;
  }

  const chosen =
    candidates[Math.floor(Math.random() * candidates.length)];

  missionKey = {
    x: (chosen.x + 0.5) * TILE,
    y: (chosen.y + 0.5) * TILE,
    collected: false
  };
}


function clearLine(x1, y1, x2, y2) {
  const distance = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.ceil(distance / 4);

  for (let i = 1; i < steps; i++) {
    const t = i / steps;

    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;

    const tileX = Math.floor(x / TILE);
    const tileY = Math.floor(y / TILE);

    if (!isWalkable(tileX, tileY)) {
      return false;
    }
  }

  return true;
}

function angleDifference(a, b) {
  return Math.atan2(Math.sin(a-b), Math.cos(a-b));
}

// A* pathfinding.
function findPath(start, goal, safe = false, avoidGuards = false, movingGuard = null) {
  const key = (x,y) => `${x},${y}`;
  const startKey = key(start.x,start.y);
  const goalKey = key(goal.x,goal.y);

  const open = [{
    x:start.x, y:start.y, g:0, f:0
  }];

  const costs = new Map([[startKey,0]]);
  const previous = new Map();
  const closed = new Set();

  while (open.length) {
    open.sort((a,b) => a.f-b.f);
    const current = open.shift();
    const ck = key(current.x,current.y);

    if (closed.has(ck)) continue;
    closed.add(ck);

    if (ck === goalKey) {
  const result = [];
  let k = goalKey;

  // Reconstruct the complete path, including the destination tile.
  while (k !== startKey) {
    const [x, y] = k.split(",").map(Number);

    // Include the current tile in the route.
    result.unshift({ x, y });

    const p = previous.get(k);

    if (!p) return [];

    k = key(p.x, p.y);
  }

  return result.map(p => ({
    x: (p.x + 0.5) * TILE,
    y: (p.y + 0.5) * TILE
  }));
}

    for (const [dx,dy] of directions) {
      const nx = current.x+dx;
      const ny = current.y+dy;
      if (!isWalkable(nx,ny)) continue;
      // Treat other guards as temporary obstacles during patrol.
     if (avoidGuards) {
      const occupied = guards.some(other => {
     if (other === movingGuard || other.dead) return false;

      return (
      Math.floor(other.x / TILE) === nx &&
      Math.floor(other.y / TILE) === ny
    );
  });

  if (occupied) continue;
}

      const nk = key(nx,ny);
      if (closed.has(nk)) continue;

      const wx = (nx+0.5)*TILE;
      const wy = (ny+0.5)*TILE;

      let penalty = 0;
      if (safe) {
        for (const guard of guards) {
          if (guard.dead || guard.state === "alert") continue;
          if (guardCanSeePoint(guard,wx,wy)) penalty += 8;
        }
      }

      const newCost = current.g+1+penalty;

      if (!costs.has(nk) || newCost < costs.get(nk)) {
        costs.set(nk,newCost);

        // Store the previous tile, not the destination tile.
        previous.set(nk, {
          x: current.x,
          y: current.y
        });

        const heuristic = Math.abs(goal.x-nx)+Math.abs(goal.y-ny);
        open.push({
          x:nx,y:ny,g:newCost,f:newCost+heuristic
        });
      }
    }
  }
  return [];
}

function makeGuard(x, y, patrol) {
  return {
    x: x * TILE + TILE / 2,
    y: y * TILE + TILE / 2,
    angle: Math.random() * Math.PI * 2,

    // Controlled movement and slower patrol.
speed: 52 + Math.random() * 8,
patrolSpeed: 22 + Math.random() * 6,

    patrol: patrol.map(([px, py]) => ({
      x: px * TILE + TILE / 2,
      y: py * TILE + TILE / 2
    })),

    // Independent patrol route.
    patrolPath: [],
    patrolPathIndex: 0,
    patrolTarget: null,
    
    // Patrol obstruction handling.
     blockedTimer: 0,
    isBlocked: false,

    // Different starting delay for every guard.
    patrolPause: Math.random() * 2,
    lookAroundTime: 0,
    initialPatrol: true,

    state: "patrol",
dead: false,
shotCooldown: 0,

// Chase path and movement tracking.
chasePath: [],
chasePathIndex: 0,
chaseTargetTile: null,
isMoving: false,
    suspicion: 0,
    lastSeenX: x * TILE + TILE / 2,
    lastSeenY: y * TILE + TILE / 2,
    searchTimer: 0,
    searchPath: [],
searchPathIndex: 0,

// Coordinated investigation system.
investigationPhase: null,
investigationTimer: 0,
investigationCenterX: 0,
investigationCenterY: 0,
investigationPoints: [],
investigationPointIndex: 0,
investigationSlotIndex: 0  
};
}


function choosePatrolDestination(guard) {
  const start = {
    x: Math.floor(guard.x / TILE),
    y: Math.floor(guard.y / TILE)
  };

  const candidates = [];

  for (let y = 1; y < WORLD_ROWS - 1; y++) {
    for (let x = 1; x < WORLD_COLS - 1; x++) {
      if (!isWalkable(x, y)) continue;

      const distance = Math.hypot(
        x - start.x,
        y - start.y
      );

      // Avoid choosing a destination too close.
      if (distance < 3) continue;

      // Keep the player's starting area safer
      // during each guard's first patrol journey.
      if (guard.initialPatrol) {
        const safeDistance = Math.hypot(
          x - 6.5,
          y - 17.5
        );

        if (safeDistance < 4) continue;
      }

      const newPath = findPath(
  start,
  { x, y },
  false,
  true,
  guard
);

      if (!newPath || newPath.length === 0) continue;

      // Prefer destinations away from other guards.
      let separationScore = 100;

      for (const other of guards) {
        if (other === guard || other.dead) continue;

        const otherX = other.x / TILE;
        const otherY = other.y / TILE;

        const guardDistance = Math.hypot(
          x - otherX,
          y - otherY
        );

        separationScore = Math.min(
          separationScore,
          guardDistance
        );

        // Also consider destinations already selected
        // by other guards.
        if (other.patrolTarget) {
          const targetDistance = Math.hypot(
            x - other.patrolTarget.x,
            y - other.patrolTarget.y
          );

          separationScore = Math.min(
            separationScore,
            targetDistance
          );
        }
      }

      candidates.push({
        destination: { x, y },
        path: newPath,
        score: separationScore
      });
    }
  }

  if (candidates.length === 0) {
    return false;
  }

  // Prefer well-separated destinations, but retain randomness.
  candidates.sort((a, b) => b.score - a.score);

  const choiceCount = Math.max(
    1,
    Math.ceil(candidates.length * 0.2)
  );

  const choice = candidates[
    Math.floor(Math.random() * choiceCount)
  ];

  guard.patrolTarget = choice.destination;
  guard.patrolPath = choice.path;
  guard.patrolPathIndex = 0;
  guard.initialPatrol = false;

  return true;
}


function getRandomGuardStarts() {
  const sections = [
    { minX: 1, maxX: 6, minY: 1, maxY: 8 },
    { minX: 7, maxX: 11, minY: 1, maxY: 8 },
    { minX: 1, maxX: 6, minY: 9, maxY: 16 },
    { minX: 7, maxX: 11, minY: 9, maxY: 16 }
  ];

  const selected = [];

  for (const section of sections) {
    const candidates = [];

    for (let y = section.minY; y <= section.maxY; y++) {
      for (let x = section.minX; x <= section.maxX; x++) {
        if (!isWalkable(x, y)) continue;

        // Keep the player's starting area clear.
        if (Math.hypot(x - 6.5, y - 17.5) < 4) {
          continue;
        }

        // Keep starting positions separated.
        const tooClose = selected.some(position =>
          Math.hypot(
            x - position.x,
            y - position.y
          ) < 5
        );

        if (!tooClose) {
          candidates.push({ x, y });
        }
      }
    }

    if (candidates.length === 0) {
      continue;
    }

    const choice = candidates[
      Math.floor(Math.random() * candidates.length)
    ];

    selected.push(choice);
  }

  return selected;
}

const guardStarts = getRandomGuardStarts();

const guards = guardStarts.map(position =>
  makeGuard(position.x, position.y, [
    [position.x, position.y]
  ])
);
console.table(
  guards.map((g, i) => ({
    guard: i + 1,
    tileX: Math.floor(g.x / TILE),
    tileY: Math.floor(g.y / TILE)
  }))
);


function placeGuardsForLevel(level) {

  const guardCount = level <= 5 ? 5 : 6;

  // These are starting areas only.
  // Guards can patrol anywhere after spawning.
  const startingAreas = [
    { x: 2, y: 2, minX: 1, maxX: 5, minY: 1, maxY: 7 },
    { x: 10, y: 2, minX: 7, maxX: 11, minY: 1, maxY: 7 },
    { x: 2, y: 9, minX: 1, maxX: 5, minY: 8, maxY: 12 },
    { x: 10, y: 15, minX: 7, maxX: 11, minY: 13, maxY: 16 },
    { x: 10, y: 9, minX: 7, maxX: 11, minY: 8, maxY: 12 },
    { x: 2, y: 15, minX: 1, maxX: 5, minY: 13, maxY: 16 }
  ];

  const selected = [];

  for (let i = 0; i < guardCount; i++) {

    const area = startingAreas[i];
    const candidates = [];

    for (let y = area.minY; y <= area.maxY; y++) {
      for (let x = area.minX; x <= area.maxX; x++) {

        if (!isWalkable(x, y)) continue;

        const tooClose = selected.some(position =>
          Math.hypot(
            x - position.x,
            y - position.y
          ) < 4
        );

        if (tooClose) continue;

        candidates.push({
          x,
          y,
          distance: Math.hypot(
            x - area.x,
            y - area.y
          )
        });
      }
    }

    candidates.sort((a, b) => a.distance - b.distance);

    if (candidates.length === 0) {
      console.error("No starting position found for guard", i + 1);
      return false;
    }

    selected.push({
      x: candidates[0].x,
      y: candidates[0].y
    });
  }

  guards.splice(
    0,
    guards.length,
    ...selected.map(position =>
      makeGuard(position.x, position.y, [
        [position.x, position.y]
      ])
    )
  );

  console.table(selected);

  return true;
}


// Save the original player and guard states for mission resets.
const initialPlayerState = JSON.parse(JSON.stringify(player));
const initialGuardsState = JSON.parse(JSON.stringify(guards));
// Shorter and narrower vision.
const VISION_RANGE = TILE*2.5;
const VISION_ANGLE = Math.PI/4;

function guardCanSeePoint(guard,x,y) {
  const dx=x-guard.x;
  const dy=y-guard.y;
  const distance=Math.hypot(dx,dy);

  if (distance > VISION_RANGE) return false;
  if (distance < 1) return true;

  const angle=Math.atan2(dy,dx);

  if (Math.abs(angleDifference(angle,guard.angle)) >
      VISION_ANGLE/2) return false;

  return clearLine(guard.x,guard.y,x,y);
}

function guardSeesPlayer(guard) {
  return guardCanSeePoint(guard,player.x,player.y);
}

// Clicking a guard sends the player towards its current position.
// The route is calculated once and does not chase its changing direction.
// Lock onto the selected guard and continuously follow it.
function selectGuard(guard) {
  if (!guard || guard.dead) return;

  targetGuard = guard;

  chaseStartTile = "";
  chaseGoalTile = "";

  path = [];
  pathIndex = 0;

  showMessage("Target locked! Chasing guard...");
}

function showMessage(text) {
  message=text;
  messageTime=2;
}

function moveGuardSafely(guard, dx, dy, step) {
  const minimumDistance = 38;

  function isPositionFree(x, y) {
    const tileX = Math.floor(x / TILE);
    const tileY = Math.floor(y / TILE);

    if (!isWalkable(tileX, tileY)) return false;

    return guards.every(other => {
      if (other === guard || other.dead) return true;

      return Math.hypot(
        x - other.x,
        y - other.y
      ) >= minimumDistance;
    });
  }

  // Check whether forward movement is possible.
  const nextX = guard.x + dx * step;
  const nextY = guard.y + dy * step;

  if (!guard.avoidSide && isPositionFree(nextX, nextY)) {
    guard.x = nextX;
    guard.y = nextY;
    return true;
  }

  // Choose a direction around the other guard.
  if (!guard.avoidSide) {
    const leftX = guard.x - dy * step;
    const leftY = guard.y + dx * step;

    const rightX = guard.x + dy * step;
    const rightY = guard.y - dx * step;

    if (isPositionFree(leftX, leftY)) {
      guard.avoidSide = -1;
    } else if (isPositionFree(rightX, rightY)) {
      guard.avoidSide = 1;
    } else {
      return false;
    }
  }

  // Continue moving in the chosen direction.
  const sideX = -dy * guard.avoidSide;
  const sideY = dx * guard.avoidSide;

  const moveX = guard.x + sideX * step;
  const moveY = guard.y + sideY * step;

  if (isPositionFree(moveX, moveY)) {
    guard.x = moveX;
    guard.y = moveY;
  } else {
    guard.avoidSide *= -1;
  }

  // Resume normal movement once there is enough clearance.
  const stillBlocked = guards.some(other =>
    other !== guard &&
    !other.dead &&
    Math.hypot(
      nextX - other.x,
      nextY - other.y
    ) < minimumDistance
  );

  if (!stillBlocked) {
    guard.avoidSide = null;
  }

  return true;
}

// Guard detection, searching and patrol.

// Guard detection, chasing, searching and patrol.
function updateGuards(delta) {
  for (const guard of guards) {
    if (guard.dead) continue;

    guard.isMoving = false;

    guard.shotCooldown = Math.max(
      0,
      guard.shotCooldown - delta
    );

    const sees = guardSeesPlayer(guard);

    // =====================================
    // PLAYER VISIBLE: CHASE AND SHOOT
    // =====================================
      if (sees) {
  guard.state = "alert";
  guard.suspicion = 1;

  // Remember the player's latest position.
  guard.lastSeenX = player.x;
  guard.lastSeenY = player.y;

  // Stop all guard movement while shooting.
  guard.isMoving = false;

  // Clear any previous chase route.
  guard.chasePath = [];
  guard.chasePathIndex = 0;
  guard.chaseTargetTile = null;

  // Face the player without moving.
  guard.angle = Math.atan2(
    player.y - guard.y,
    player.x - guard.x
  );

  if (guard.shotCooldown <= 0) {

let bulletDamage;
let shootingInterval;

if (currentLevel <= 5) {
  bulletDamage = 20;
  shootingInterval = 1.2;
}
else {
  bulletDamage = 25;
  shootingInterval = 0.8;
}

  player.health = Math.max(
    0,
    player.health - bulletDamage
  );

  gunshotSound.currentTime = 0;
  gunshotSound.play().catch(() => {});
  guard.muzzleFlashUntil = Date.now() + 120;

  guard.shotCooldown = shootingInterval;
  showMessage("You've been hit!");
}

continue;
}

    // =====================================
    // PLAYER HIDDEN: INVESTIGATE LAST POSITION
    // =====================================
    if (guard.state === "alert") {
      guard.state = "search";

      const start = {
        x: Math.floor(guard.x / TILE),
        y: Math.floor(guard.y / TILE)
      };

      const goal = {
        x: Math.floor(guard.lastSeenX / TILE),
        y: Math.floor(guard.lastSeenY / TILE)
      };

      guard.searchPath = findPath(
        start,
        goal,
        false
      );

      guard.searchPathIndex = 0;

      // Start the waiting period only after reaching the position.
      guard.searchTimer = -1;

      guard.chasePath = [];
      guard.chasePathIndex = 0;
      guard.chaseTargetTile = null;
    }

    // =====================================
// COORDINATED INVESTIGATION
// =====================================
   if (
  guard.state === "search" &&
  guard.investigationPhase
) {
  // APPROACH: Move to the assigned gathering position.
  if (guard.investigationPhase === "approach") {
    if (guard.searchPathIndex < guard.searchPath.length) {
      const waypoint = guard.searchPath[guard.searchPathIndex];

      const dx = waypoint.x - guard.x;
      const dy = waypoint.y - guard.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 5) {
        guard.searchPathIndex++;
      } else {
        const step = Math.min(guard.speed * delta, distance);
        const nextX = guard.x + (dx / distance) * step;
        const nextY = guard.y + (dy / distance) * step;

        const blocked = guards.some(other =>
          other !== guard &&
          !other.dead &&
          Math.hypot(nextX - other.x, nextY - other.y) < 40
        );

        if (!blocked) {
          guard.x = nextX;
          guard.y = nextY;
          guard.angle = Math.atan2(dy, dx);
          guard.isMoving = true;
        }
      }
    } else {
      guard.investigationPhase = "gather";
      guard.investigationTimer = 2;
      guard.lookAroundTime = 0;
      guard.pauseFacingAngle = guard.angle;
    }

    continue;
  }

  // GATHER: Stay near the assassination spot for 2 seconds.
  if (guard.investigationPhase === "gather") {
    guard.investigationTimer -= delta;
    guard.lookAroundTime += delta;

    guard.angle =
      guard.pauseFacingAngle +
      Math.sin(guard.lookAroundTime * 3) * 0.35;

    if (guard.investigationTimer <= 0) {
      guard.investigationPhase = "spread";
      guard.investigationTimer = 2.5;

      const angle =
        guard.investigationSlotIndex * (Math.PI * 2 / 8);

      const spreadX =
        guard.investigationCenterX + Math.cos(angle) * TILE * 1.5;

      const spreadY =
        guard.investigationCenterY + Math.sin(angle) * TILE * 1.5;

      guard.investigationPoints = findPath(
        {
          x: Math.floor(guard.x / TILE),
          y: Math.floor(guard.y / TILE)
        },
        {
          x: Math.floor(spreadX / TILE),
          y: Math.floor(spreadY / TILE)
        },
        false
      );

      guard.investigationPointIndex = 0;
    }

    continue;
  }

  // SPREAD: Move outward and search the area.
  if (guard.investigationPhase === "spread") {
    if (
      guard.investigationPointIndex <
      guard.investigationPoints.length
    ) {
      const waypoint =
        guard.investigationPoints[guard.investigationPointIndex];

      const dx = waypoint.x - guard.x;
      const dy = waypoint.y - guard.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 5) {
        guard.investigationPointIndex++;
      } else {
        const step = Math.min(guard.patrolSpeed * delta, distance);
        const nextX = guard.x + (dx / distance) * step;
        const nextY = guard.y + (dy / distance) * step;

        const blocked = guards.some(other =>
          other !== guard &&
          !other.dead &&
          Math.hypot(nextX - other.x, nextY - other.y) < 40
        );

        if (!blocked) {
          guard.x = nextX;
          guard.y = nextY;
          guard.angle = Math.atan2(dy, dx);
          guard.isMoving = true;
        }
      }
    }

    guard.investigationTimer -= delta;

    if (guard.investigationTimer <= 0) {
      guard.state = "patrol";
      guard.investigationPhase = null;
      guard.investigationPoints = [];
      guard.searchPath = [];
      guard.searchPathIndex = 0;
      guard.patrolTarget = null;
      guard.patrolPath = [];
      guard.patrolPathIndex = 0;
      guard.patrolPause = 0.8;
      guard.suspicion = 0;
    }

    continue;
  }
}

    // =====================================
    // SEARCH AND INVESTIGATE
    // =====================================
    if (guard.state === "search") {
      if (guard.searchPathIndex < guard.searchPath.length) {
        const waypoint =
          guard.searchPath[guard.searchPathIndex];

        const dx = waypoint.x - guard.x;
        const dy = waypoint.y - guard.y;

        const distance = Math.hypot(dx, dy);

        if (distance < 5) {
          guard.searchPathIndex++;
        } else {
          guard.angle = Math.atan2(dy, dx);

          const step = Math.min(
            guard.speed * delta,
            distance
          );

          guard.x += (dx / distance) * step;
          guard.y += (dy / distance) * step;

          guard.isMoving = true;
        }
      } else {
        // Reached the last known position: look around briefly.
        if (guard.searchTimer < 0) {
          guard.searchTimer = 2.5;
          guard.lookAroundTime = 0;
          guard.pauseFacingAngle = guard.angle;
        }

        guard.searchTimer -= delta;
        guard.lookAroundTime += delta;

        guard.angle =
          guard.pauseFacingAngle +
          Math.sin(guard.lookAroundTime * 3) * 0.45;
      }

      if (
  guard.searchTimer <= 0 &&
  guard.searchPathIndex >= guard.searchPath.length
) {
  guard.state = "patrol";
  guard.suspicion = 0;
  
  guard.blockedTimer = 0;
  guard.isBlocked = false;

  guard.searchPath = [];
  guard.searchPathIndex = 0;

  guard.patrolTarget = null;
  guard.patrolPath = [];
  guard.patrolPathIndex = 0;

  guard.patrolPause = 0.8;
  guard.lookAroundTime = 0;
}
   continue;
    }

    // =====================================
    // NORMAL INDEPENDENT PATROL
    // =====================================
    if (guard.patrolPause > 0) {
      if (guard.lookAroundTime === 0) {
        guard.pauseFacingAngle = guard.angle;
      }

      guard.lookAroundTime += delta;

      guard.angle =
        guard.pauseFacingAngle +
        Math.sin(guard.lookAroundTime * 3) * 0.45;

      guard.patrolPause = Math.max(
        0,
        guard.patrolPause - delta
      );

      if (guard.patrolPause === 0) {
        guard.lookAroundTime = 0;
      }

      continue;
    }

    if (!guard.patrolTarget) {
      if (!choosePatrolDestination(guard)) {
        guard.patrolPause = 1;
        continue;
      }
    }

    if (
      guard.patrolPathIndex >= guard.patrolPath.length
    ) {
      guard.patrolTarget = null;
      guard.patrolPath = [];
      guard.patrolPathIndex = 0;

      guard.patrolPause =
        0.7 + Math.random() * 1.8;

      continue;
    }

    const waypoint =
      guard.patrolPath[guard.patrolPathIndex];

    const dx = waypoint.x - guard.x;
    const dy = waypoint.y - guard.y;

    const distance = Math.hypot(dx, dy);

    if (distance < 4) {
      guard.patrolPathIndex++;
      continue;
    }

    guard.angle = Math.atan2(dy, dx);

    const step = Math.min(
      guard.patrolSpeed * delta,
      distance
    );

    const nextX = guard.x + (dx / distance) * step;
    const nextY = guard.y + (dy / distance) * step;

    const blockedByGuard = guards.some(other => {
      if (other === guard || other.dead) return false;

      return Math.hypot(
        nextX - other.x,
        nextY - other.y
      ) < 40;
    });

    
if (blockedByGuard) {
  guard.isBlocked = true;
  guard.blockedTimer += delta;

  // Wait for 0.3 seconds before choosing another route.
  if (guard.blockedTimer >= 0.3) {
    const foundNewRoute = choosePatrolDestination(guard);

    if (!foundNewRoute) {
      // Try again after another short wait.
      guard.blockedTimer = 0;
    } else {
      guard.blockedTimer = 0;
    }
  }

  continue;
}

// Guard is no longer blocked.
guard.isBlocked = false;
guard.blockedTimer = 0;


    guard.x = nextX;
    guard.y = nextY;
    guard.isMoving = true;
  }
}

function updatePlayer(delta) {
  let dx = 0;
  let dy = 0;

  // Manual keyboard movement takes priority.
  if (keys.w || keys.arrowup) dy--;
  if (keys.s || keys.arrowdown) dy++;
  if (keys.a || keys.arrowleft) dx--;
  if (keys.d || keys.arrowright) dx++;

  if (dx || dy) {
    path = [];
    pathIndex = 0;
    targetGuard = null;

    chaseStartTile = "";
    chaseGoalTile = "";

    const length = Math.hypot(dx, dy);
    movePlayer(dx / length, dy / length, delta);

    player.health = Math.max(0, player.health);
    return;
  }

  // Automatically chase the selected guard.
  if (targetGuard) {
    if (targetGuard.dead) {
      targetGuard = null;
      path = [];
      pathIndex = 0;
      return;
    }

    const guard = targetGuard;

    const distance = Math.hypot(
      guard.x - player.x,
      guard.y - player.y
    );

    // Automatically assassinate when close enough.
    if (distance <= 40) {
      assassinateGuard(guard);
      return;
    }

    // Recalculate the route whenever the player or guard
    // enters a different tile.
    const startX = Math.floor(player.x / TILE);
    const startY = Math.floor(player.y / TILE);

    const goalX = Math.floor(guard.x / TILE);
    const goalY = Math.floor(guard.y / TILE);

    const startKey = `${startX},${startY}`;
    const goalKey = `${goalX},${goalY}`;

    if (
      startKey !== chaseStartTile ||
      goalKey !== chaseGoalTile
    ) {
      chaseStartTile = startKey;
      chaseGoalTile = goalKey;

      path = findPath(
        { x: startX, y: startY },
        { x: goalX, y: goalY },
        false
      );

      pathIndex = 0;
    }

    // Follow the calculated route around obstacles.
    if (pathIndex < path.length) {
      const waypoint = path[pathIndex];

      const vx = waypoint.x - player.x;
      const vy = waypoint.y - player.y;
      const waypointDistance = Math.hypot(vx, vy);

      if (waypointDistance < 5) {
        pathIndex++;
      } else {
        movePlayer(
          vx / waypointDistance,
          vy / waypointDistance,
          delta
        );
      }
    } else {
      // Once the player reaches the guard's tile,
      // move directly towards the guard's current position.
      const vx = guard.x - player.x;
      const vy = guard.y - player.y;
      const currentDistance = Math.hypot(vx, vy);

      if (currentDistance > 1) {
        movePlayer(
          vx / currentDistance,
          vy / currentDistance,
          delta
        );
      }
    }
 // Check again after movement.
    if (
      Math.hypot(guard.x - player.x, guard.y - player.y) <= 40
    ) {
      assassinateGuard(guard);
    }

    player.health = Math.max(0, player.health);
    return;
  }

  // Normal tap-to-move behaviour when no guard is selected.
  if (pathIndex < path.length) {
    const target = path[pathIndex];

    const vx = target.x - player.x;
    const vy = target.y - player.y;
    const distance = Math.hypot(vx, vy);

    if (distance < 5) {
      pathIndex++;
    } else {
      movePlayer(vx / distance, vy / distance, delta);
    }
  }

  player.health = Math.max(0, player.health);
}



function checkMissionCompletion() {
  const allGuardsEliminated = eliminated >= guards.length;

  const keyRequirementMet =
    currentLevel === 10 || keyCollected;

  if (allGuardsEliminated && keyRequirementMet) {

    // Unlock the next level immediately.
    if (currentLevel < 10) {
      highestUnlockedLevel = Math.max(
        highestUnlockedLevel,
        currentLevel + 1
      );

      localStorage.setItem(
        "assassinatorUnlockedLevel",
        highestUnlockedLevel
      );

      updateLevelButtons();
    }

    gamePaused = true;
    document.getElementById("hud").hidden = true;
    showScreen("completed-screen");
  }
}

function alertNearbyGuards(eliminatedGuard) {
  const investigationX = eliminatedGuard.x;
  const investigationY = eliminatedGuard.y;

  const alertRadius = TILE * 5;

  // Collect nearby guards.
  const nearbyGuards = guards
    .filter(other => {
      if (other.dead || other === eliminatedGuard) return false;

      return Math.hypot(
        other.x - investigationX,
        other.y - investigationY
      ) <= alertRadius;
    })
    .sort((a, b) => {
      const da = Math.hypot(
        a.x - investigationX,
        a.y - investigationY
      );

      const db = Math.hypot(
        b.x - investigationX,
        b.y - investigationY
      );

      return da - db;
    });

  // Create separate gathering positions around the spot.
  const centerTileX = Math.floor(investigationX / TILE);
  const centerTileY = Math.floor(investigationY / TILE);

  const offsets = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
    [1, -1],
    [1, 1],
    [-1, 1],
    [-1, -1]
  ];

  const gatheringPoints = offsets
    .map(([dx, dy]) => ({
      x: centerTileX + dx,
      y: centerTileY + dy
    }))
    .filter(point => isWalkable(point.x, point.y));

  const usedPoints = [];

  for (const guard of nearbyGuards) {
    // Find a separate reachable position for this guard.
    let selectedPoint = null;
    let selectedPath = null;

    for (const point of gatheringPoints) {
      const alreadyUsed = usedPoints.some(
        used => used.x === point.x && used.y === point.y
      );

      if (alreadyUsed) continue;

      const path = findPath(
        {
          x: Math.floor(guard.x / TILE),
          y: Math.floor(guard.y / TILE)
        },
        point,
        false
      );

      if (path.length > 0) {
        selectedPoint = point;
        selectedPath = path;
        break;
      }
    }

    if (!selectedPoint) continue;

    usedPoints.push(selectedPoint);
    guard.investigationSlotIndex = usedPoints.length - 1;

    guard.state = "search";
    guard.alertIndicatorUntil = Date.now() + 1000;

    guard.lastSeenX = investigationX;
    guard.lastSeenY = investigationY;

    guard.searchPath = selectedPath;
    guard.searchPathIndex = 0;
    guard.searchTimer = -1;

    guard.investigationPhase = "approach";
    guard.investigationTimer = 0;
    guard.investigationCenterX = investigationX;
    guard.investigationCenterY = investigationY;
    guard.investigationPoints = [];
    guard.investigationPointIndex = 0;

    guard.chasePath = [];
    guard.chasePathIndex = 0;
    guard.chaseTargetTile = null;

    guard.patrolTarget = null;
    guard.patrolPath = [];
    guard.patrolPathIndex = 0;

    guard.lookAroundTime = 0;
  }
}

function assassinateGuard(guard) {
  if (!guard || guard.dead) return;

    // Play the stabbing sound.
  stabSound.currentTime = 0;
  stabSound.play().catch(() => {});

  // Stop the assassin at the guard's exact position.
  player.x = guard.x;
  player.y = guard.y;

  // Leave one blood stain where the guard was eliminated.
  bloodStains.push({
    x: guard.x,
    y: guard.y
  });

  // Alert nearby guards about the assassination.
  alertNearbyGuards(guard);

  // Eliminate the guard.
  guard.dead = true;
  eliminated++;

  // Cancel every remaining movement instruction.
  targetGuard = null;
  path = [];
  pathIndex = 0;

  chaseStartTile = "";
  chaseGoalTile = "";

  showMessage("Guard assassinated!");

  // Update the target counter.
  document.getElementById("target-counter").textContent =
    `🎯 ${eliminated} / ${guards.length}`;

  // Check whether both mission objectives are complete.
    checkMissionCompletion();
}

function movePlayer(dx, dy, delta) {
  const amount = player.speed * delta;

  const nx = player.x + dx * amount;
  const ny = player.y + dy * amount;

  if (canStandAt(nx, player.y)) player.x = nx;
  if (canStandAt(player.x, ny)) player.y = ny;

  // Smoothly rotate towards the direction of movement.
  const targetAngle = Math.atan2(dy, dx);

  const angleDifference = Math.atan2(
    Math.sin(targetAngle - player.angle),
    Math.cos(targetAngle - player.angle)
  );

  player.angle += angleDifference * Math.min(1, delta * 12);

  // Walking animation timer.
  player.walkTime += delta * 10;

  // Collect the mission key when the player reaches it.
  if (missionKey && !missionKey.collected) {
    const keyDistance = Math.hypot(
      missionKey.x - player.x,
      missionKey.y - player.y
    );

    if (keyDistance <= 28) {
      missionKey.collected = true;
      keyCollected = true;

      // Start the key collection notification.
      keyNotificationTime = Date.now() + 2200;
      keyNotificationY = -70;
      checkMissionCompletion();
    }
  }


  // Check whether the assassin has reached a guard.
  for (const guard of guards) {
    if (guard.dead) continue;

    const distance = Math.hypot(
      guard.x - player.x,
      guard.y - player.y
    );

    if (distance <= 40) {
      assassinateGuard(guard);
      break;
    }
  }
}


// Rounded rectangle helper.
function roundedRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ==========================================
// LEVEL-WISE COLOUR PALETTES
// ==========================================

const levelColorPalettes = {

  1: {
    // Concrete
    concrete: "#858585",

    // Wooden crates
    woodBorder: "#3d2618",
    woodLight: "#79502f",
    woodMid: "#684226",
    woodDark: "#4c301d",

    // Cargo containers
    cargoBorder: "#062a2e",
    cargoLight: "#0c555b",
    cargoMid: "#073f46",
    cargoDark: "#052e35",

    // Floor
    floorBase: "#929292",
    floorDark: "#8f8f8f",
    floorLight: "#959595"
  },
 
   2: {
    // Concrete
    concrete: "#788A91",

    // Steel grey crates
    woodBorder: "#30383D",
    woodLight: "#77838B",
    woodMid: "#626E77",
    woodDark: "#46515A",

    // Navy blue cargo containers
    cargoBorder: "#071A35",
    cargoLight: "#173B70",
    cargoMid: "#102D59",
    cargoDark: "#0A1E40",

    // Floor
    floorBase: "#929292",
    floorDark: "#8f8f8f",
    floorLight: "#959595"
  },


  3: {
  // Deep plum concrete
  concrete: "#514253",

  // Warm stone wooden crates
  woodBorder: "#554E47",
  woodLight: "#ADA398",
  woodMid: "#948B80",
  woodDark: "#71675F",

  // Soft sage cargo containers
  cargoBorder: "#625044",
  cargoLight: "#A18A70",
  cargoMid: "#806B55",
  cargoDark: "#594735",
  
  // Medium grey floor
  floorBase: "#929292",
  floorDark: "#8f8f8f",
  floorLight: "#959595"
}


};


function getLevelColors() {
  const paletteNumber = ((currentLevel - 1) % 3) + 1;

  return levelColorPalettes[paletteNumber] ||
         levelColorPalettes[1];
}


// Industrial concrete warehouse floor.


function drawFloor() {

  const colors = getLevelColors();

  ctx.save();

  // ------------------------------------------
  // 1. BASE CONCRETE FLOOR
  // ------------------------------------------

  ctx.fillStyle = colors.floorBase;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  const base = ctx.createLinearGradient(
    0, 0, WORLD_WIDTH, WORLD_HEIGHT
  );

  base.addColorStop(0, colors.floorLight);
  base.addColorStop(0.5, colors.floorBase);
  base.addColorStop(1, colors.floorDark);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);


  // ------------------------------------------
  // 2. FOUR-BY-FOUR SUBDIVISION
  // Each original tile contains 16 partitions.
  // No grout lines or visible borders.
  // ------------------------------------------

  const partitionSize = TILE / 4;

  for (let y = 0; y < WORLD_ROWS; y++) {
    for (let x = 0; x < WORLD_COLS; x++) {

      for (let sy = 0; sy < 4; sy++) {
        for (let sx = 0; sx < 4; sx++) {

          const px = x * TILE + sx * partitionSize;
          const py = y * TILE + sy * partitionSize;

          // Continuous alternating pattern.
          const globalX = x * 4 + sx;
          const globalY = y * 4 + sy;

          const isDark = (globalX + globalY) % 2 === 0;

          ctx.fillStyle = isDark
            ? colors.floorDark
            : colors.floorLight;

          ctx.fillRect(
            px,
            py,
            partitionSize,
            partitionSize
          );
        }
      }
    }
  }


  // ------------------------------------------
  // 3. NATURAL CONCRETE TEXTURE
  // ------------------------------------------

  for (let y = 0; y < WORLD_ROWS; y++) {
    for (let x = 0; x < WORLD_COLS; x++) {

      const px = x * TILE;
      const py = y * TILE;

      const seed = (x * 127 + y * 311 + x * y * 17) % 97;

      // Very subtle natural surface variation.
      const shade = (seed % 9) - 4;

      ctx.fillStyle =
        `rgba(${shade > 0 ? 255 : 45},${shade > 0 ? 255 : 45},${shade > 0 ? 255 : 42},0.018)`;

      ctx.fillRect(px, py, TILE, TILE);


      // Soft concrete discoloration.
      const spotX = px + 12 + (seed * 7 % 35);
      const spotY = py + 10 + (seed * 13 % 35);
      const radius = 13 + (seed % 12);

      const stain = ctx.createRadialGradient(
        spotX, spotY, 1,
        spotX, spotY, radius
      );

      stain.addColorStop(0, "rgba(91,85,73,0.075)");
      stain.addColorStop(0.65, "rgba(112,105,91,0.035)");
      stain.addColorStop(1, "rgba(112,105,91,0)");

      ctx.fillStyle = stain;
      ctx.fillRect(px, py, TILE, TILE);


      // Tiny concrete aggregate marks.
      for (let i = 0; i < 5; i++) {

        const dotX = px + 7 + ((seed * (i + 3) * 11) % 46);
        const dotY = py + 7 + ((seed * (i + 5) * 7) % 46);
        const dotSize = 1 + (i % 2);

        ctx.fillStyle = i % 2 === 0
          ? "rgba(70,68,59,0.10)"
          : "rgba(245,241,224,0.16)";

        ctx.fillRect(dotX, dotY, dotSize, dotSize);
      }
    }
  }


  // ------------------------------------------
  // 4. DIFFUSED WAREHOUSE LIGHTING
  // ------------------------------------------

  function addLight(x, y, radius, strength) {

    const light = ctx.createRadialGradient(
      x, y, 0,
      x, y, radius
    );

    light.addColorStop(0, `rgba(255,245,218,${strength})`);
    light.addColorStop(0.45, `rgba(255,239,211,${strength * 0.4})`);
    light.addColorStop(1, "rgba(255,239,211,0)");

    ctx.fillStyle = light;

    ctx.fillRect(
      x - radius,
      y - radius,
      radius * 2,
      radius * 2
    );
  }

  addLight(WORLD_WIDTH * 0.25, WORLD_HEIGHT * 0.22, 260, 0.13);
  addLight(WORLD_WIDTH * 0.78, WORLD_HEIGHT * 0.48, 300, 0.10);
  addLight(WORLD_WIDTH * 0.42, WORLD_HEIGHT * 0.82, 250, 0.09);


  // ------------------------------------------
  // 5. GENTLE WAREHOUSE EDGE DARKENING
  // ------------------------------------------

  const edge = ctx.createRadialGradient(
    WORLD_WIDTH / 2,
    WORLD_HEIGHT / 2,
    WORLD_WIDTH * 0.2,
    WORLD_WIDTH / 2,
    WORLD_HEIGHT / 2,
    WORLD_HEIGHT * 0.72
  );

  edge.addColorStop(0, "rgba(35,34,29,0)");
  edge.addColorStop(1, "rgba(35,34,29,0.13)");

  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  ctx.restore();
}


// Individual concrete barrier blocks.

// Continuous, uniform concrete walls and barriers.


function drawConcreteCluster(x, y, w, h) {
  const px = x * TILE + 2;
  const py = y * TILE + 2;
  const width = w * TILE - 4;
  const height = h * TILE - 4;

  const depth = 9;

  ctx.save();

  // Keep all concrete drawing inside the room.
  ctx.beginPath();
  ctx.rect(
    0,
    0,
    WORLD_COLS * TILE,
    WORLD_ROWS * TILE
  );
  ctx.clip();

  // Ground shadow.
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 5;

  roundedRectPath(px, py, width, height, 5);
  ctx.fillStyle = "#514f49";
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Right-facing raised side.
  ctx.beginPath();
  ctx.moveTo(px + width, py + 5);
  ctx.lineTo(px + width + depth, py + depth + 5);
  ctx.lineTo(px + width + depth, py + height + depth);
  ctx.lineTo(px + width, py + height);
  ctx.closePath();

  const sideGradient = ctx.createLinearGradient(
    px + width, py,
    px + width + depth, py
  );

  sideGradient.addColorStop(0, "#65635c");
  sideGradient.addColorStop(1, "#393a36");

  ctx.fillStyle = sideGradient;
  ctx.fill();

  // Front-facing raised side.
  ctx.beginPath();
  ctx.moveTo(px, py + height);
  ctx.lineTo(px + width, py + height);
  ctx.lineTo(px + width + depth, py + height + depth);
  ctx.lineTo(px + depth, py + height + depth);
  ctx.closePath();

  const frontGradient = ctx.createLinearGradient(
    px, py + height,
    px, py + height + depth
  );

  frontGradient.addColorStop(0, "#66645d");
  frontGradient.addColorStop(1, "#41413c");

  ctx.fillStyle = frontGradient;
  ctx.fill();

  // Concrete top surface.
  roundedRectPath(px, py, width, height, 5);

  const topGradient = ctx.createLinearGradient(
    px, py,
    px + width, py + height
  );

  topGradient.addColorStop(0, "#b2afa5");
  topGradient.addColorStop(0.45, "#99968d");
  topGradient.addColorStop(1, "#85837b");

  ctx.fillStyle = topGradient;
  ctx.fill();

  // Clean outer bevel.
  ctx.strokeStyle = "#514b44";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Subtle concrete texture.
  ctx.fillStyle = "rgba(45,42,38,0.12)";

  for (let i = 0; i < Math.floor((w * h) * 5); i++) {
    const mx = px + 9 +
      ((i * 23) % Math.max(10, width - 18));

    const my = py + 9 +
      ((i * 17) % Math.max(10, height - 18));

    ctx.fillRect(mx, my, 2, 2);
  }

  ctx.restore();
}


function drawCargoContainer(x, y, w, h, hazard = false) {
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const px = (x + col) * TILE;
      const py = (y + row) * TILE;
      const size = TILE;

      ctx.save();

      // Ground shadow.
      ctx.shadowColor = "rgba(0,0,0,0.32)";
      ctx.shadowBlur = 7;
      ctx.shadowOffsetY = 3;

      // Outer cargo shell.
      roundedRectPath(px, py, size, size, 6);
      ctx.fillStyle = getLevelColors().cargoBorder;
      ctx.fill();

      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Cargo surface.
      const cargo = ctx.createLinearGradient(
        px, py, px + size, py + size
      );

      cargo.addColorStop(0, getLevelColors().cargoLight);
      cargo.addColorStop(0.45, getLevelColors().cargoMid);
      cargo.addColorStop(1, getLevelColors().cargoDark);

      roundedRectPath(
        px + 3, py + 3,
        size - 6, size - 6, 4
      );

      ctx.fillStyle = cargo;
      ctx.fill();

      // New X-shaped top reinforcement.
      drawCargoTopDetails(px, py, size, size, false);

      // Hazard marking, if required.
      if (hazard) {
        ctx.fillStyle = "#d5aa35";
        ctx.fillRect(px + 7, py + 9, size - 14, 5);
      }

      ctx.restore();
    }
  }
}


function drawCargoFormation(x, y, w, h) {
  const px = x * TILE;
  const py = y * TILE;
  const width = w * TILE;
  const height = h * TILE;

  ctx.save();

  // Ground shadow.
  ctx.shadowColor = "rgba(0,0,0,0.32)";
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 3;

  // One continuous outer shell.
  ctx.fillStyle = getLevelColors().cargoBorder;
  ctx.beginPath();
  ctx.roundRect(px, py, width, height, 6);
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Continuous cargo surface.
  const cargo = ctx.createLinearGradient(
    px, py, px + width, py + height
  );

  cargo.addColorStop(0, getLevelColors().cargoLight);
  cargo.addColorStop(0.45, getLevelColors().cargoMid);
  cargo.addColorStop(1, getLevelColors().cargoDark);

  ctx.fillStyle = cargo;
  ctx.beginPath();
  ctx.roundRect(
    px + 3, py + 3,
    width - 6, height - 6, 4
  );
  ctx.fill();

  // New crossing metal straps and panel detailing.
  drawCargoTopDetails(px, py, width, height, true);

  ctx.restore();
}


function getPackedObjectPosition(x, y, type) {
  const size = type === "cargo" ? TILE * 0.96 : TILE * 0.6;

  const woodStart = concreteCount;
  const cargoStart = concreteCount + woodenCount;

  const objects = type === "wood"
    ? obstacles.slice(woodStart, cargoStart)
    : obstacles.slice(cargoStart, cargoStart + cargoCount);

  const materialCells = new Set();

  for (const [ox, oy, ow, oh] of objects) {
    for (let row = 0; row < oh; row++) {
      for (let col = 0; col < ow; col++) {
        materialCells.add(`${ox + col},${oy + row}`);
      }
    }
  }

  const visited = new Set();
  let component = [];

  for (const cell of materialCells) {
    if (visited.has(cell)) continue;

    const queue = [cell];
    const group = [];
    visited.add(cell);

    while (queue.length) {
      const current = queue.shift();
      group.push(current);

      const [cx, cy] = current.split(",").map(Number);

      const neighbors = [
        [cx + 1, cy],
        [cx - 1, cy],
        [cx, cy + 1],
        [cx, cy - 1]
      ];

      for (const [nx, ny] of neighbors) {
        const key = `${nx},${ny}`;

        if (materialCells.has(key) && !visited.has(key)) {
          visited.add(key);
          queue.push(key);
        }
      }
    }

    if (group.includes(`${x},${y}`)) {
      component = group;
      break;
    }
  }

  if (!component.length) {
    return {
      x: x * TILE + (TILE - size) / 2,
      y: y * TILE + (TILE - size) / 2
    };
  }

  const coords = component.map(cell =>
    cell.split(",").map(Number)
  );

  const minX = Math.min(...coords.map(p => p[0]));
  const maxX = Math.max(...coords.map(p => p[0]));
  const minY = Math.min(...coords.map(p => p[1]));
  const maxY = Math.max(...coords.map(p => p[1]));

  const offsetX = minX * TILE +
    (TILE - (maxX - minX + 1) * size) / 2;

  const offsetY = minY * TILE +
    (TILE - (maxY - minY + 1) * size) / 2;

  return {
    x: offsetX + (x - minX) * size,
    y: offsetY + (y - minY) * size
  };
}


function drawTopMetalBand(x1, y1, x2, y2, color, width = 8) {
  ctx.save();

  ctx.lineCap = "square";
  ctx.lineJoin = "round";

  // Dark raised edge and subtle shadow.
  ctx.strokeStyle = "rgba(20,22,22,0.55)";
  ctx.lineWidth = width + 3;
  ctx.beginPath();
  ctx.moveTo(x1, y1 + 1);
  ctx.lineTo(x2, y2 + 1);
  ctx.stroke();

  // Main metal band.
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Narrow metallic highlight.
  ctx.strokeStyle = "rgba(235,225,200,0.38)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1 - 2);
  ctx.lineTo(x2, y2 - 2);
  ctx.stroke();

  ctx.restore();
}


function drawWoodenTopDetails(px, py, width, height) {
  ctx.save();

  // Inner raised wooden border.
  ctx.strokeStyle = "rgba(55,32,18,0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(
    px + 6, py + 6,
    width - 12, height - 12
  );

  // Individual wooden plank divisions.
  const plankCount = Math.max(2, Math.floor(height / 19));

  ctx.strokeStyle = "rgba(66,38,21,0.32)";
  ctx.lineWidth = 1;

  for (let i = 1; i < plankCount; i++) {
    const lineY = py + (height / plankCount) * i;

    ctx.beginPath();
    ctx.moveTo(px + 9, lineY);
    ctx.lineTo(px + width - 9, lineY);
    ctx.stroke();
  }

  // Prominent diagonal wooden reinforcement.
  drawTopMetalBand(
    px + 12,
    py + height - 12,
    px + width - 12,
    py + 12,
    getLevelColors().woodDark,
    9
  );

  // Small metallic corner brackets.
  const corners = [
    [px + 6, py + 6],
    [px + width - 13, py + 6],
    [px + 6, py + height - 13],
    [px + width - 13, py + height - 13]
  ];

  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = "#655E51";
    ctx.fillRect(cx, cy, 7, 7);

    ctx.fillStyle = "rgba(235,225,200,0.65)";
    ctx.fillRect(cx + 2, cy + 1, 2, 2);

    ctx.fillStyle = "rgba(30,25,20,0.5)";
    ctx.fillRect(cx + 2, cy + 5, 3, 1);
  });

  ctx.restore();
}


function drawCargoTopDetails(px, py, width, height, formation = false) {
  ctx.save();

  // Clip the texture inside the cargo surface.
  ctx.beginPath();
  ctx.roundRect(
    px + 5, py + 5,
    width - 10, height - 10, 3
  );
  ctx.clip();

  // Repeating raised and recessed vertical metal ridges.
  const spacing = 12;

  for (let x = px + 9; x < px + width - 7; x += spacing) {

    // Recessed groove.
    ctx.fillStyle = "rgba(24,29,29,0.30)";
    ctx.fillRect(x, py + 7, 3, height - 14);

    // Raised ridge.
    ctx.fillStyle = "rgba(235,230,210,0.19)";
    ctx.fillRect(x + 3, py + 7, 3, height - 14);

    // Subtle middle shade.
    ctx.fillStyle = "rgba(25,31,31,0.09)";
    ctx.fillRect(x + 6, py + 7, 3, height - 14);
  }

  ctx.restore();
}


function drawWoodenCrate(x, y, w, h) {
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const px = (x + col) * TILE;
      const py = (y + row) * TILE;
      const size = TILE;

      ctx.save();

      // Ground shadow.
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath();
      ctx.roundRect(px + 2, py + 3, size - 1, size - 1, 5);
      ctx.fill();

      // Outer wooden shell.
      ctx.fillStyle = getLevelColors().woodBorder;
      ctx.beginPath();
      ctx.roundRect(px, py, size, size, 5);
      ctx.fill();

      // Wooden top surface.
      const wood = ctx.createLinearGradient(
        px, py, px + size, py + size
      );

      wood.addColorStop(0, getLevelColors().woodLight);
      wood.addColorStop(0.45, getLevelColors().woodMid);
      wood.addColorStop(1, getLevelColors().woodDark);

      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.roundRect(px + 3, py + 3, size - 6, size - 6, 3);
      ctx.fill();

      // New detailed top surface.
      drawWoodenTopDetails(px, py, size, size);

      // Outer top highlight.
      ctx.strokeStyle = "rgba(255,218,167,0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 6, py + 4);
      ctx.lineTo(px + size - 6, py + 4);
      ctx.stroke();

      ctx.restore();
    }
  }
}


function drawWoodenFormation(x, y, w, h) {
  const px = x * TILE;
  const py = y * TILE;
  const width = w * TILE;
  const height = h * TILE;

  ctx.save();

  // Ground shadow.
  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.roundRect(px + 3, py + 4, width - 1, height - 1, 6);
  ctx.fill();

  // Outer wooden border.
  ctx.fillStyle = getLevelColors().woodBorder;
  ctx.beginPath();
  ctx.roundRect(px, py, width, height, 6);
  ctx.fill();

  // Main wooden surface.
  const wood = ctx.createLinearGradient(
    px, py, px + width, py + height
  );
  wood.addColorStop(0, getLevelColors().woodLight);
  wood.addColorStop(0.45, getLevelColors().woodMid);
  wood.addColorStop(1, getLevelColors().woodDark);

  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.roundRect(px + 3, py + 3, width - 6, height - 6, 4);
  ctx.fill();

  // Clip all reinforcement details to the wooden surface.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(px + 4, py + 4, width - 8, height - 8, 3);
  ctx.clip();

  // First diagonal plank: top-left to bottom-right.
  ctx.lineCap = "square";
  ctx.lineJoin = "round";
  ctx.lineWidth = 13;
  ctx.strokeStyle = "rgba(35,20,12,0.38)";
  ctx.beginPath();
  ctx.moveTo(px + 7, py + 8);
  ctx.lineTo(px + width - 7, py + height - 8);
  ctx.stroke();

  ctx.lineWidth = 10;
  ctx.strokeStyle = "#68472F";
  ctx.beginPath();
  ctx.moveTo(px + 7, py + 7);
  ctx.lineTo(px + width - 7, py + height - 7);
  ctx.stroke();

  // Subtle highlight on the first plank.
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(210,175,135,0.12)"
  ctx.beginPath();
  ctx.moveTo(px + 9, py + 7);
  ctx.lineTo(px + width - 9, py + height - 7);
  ctx.stroke();

  // Second diagonal plank: top-right to bottom-left.
  ctx.lineWidth = 13;
  ctx.strokeStyle = "rgba(35,20,12,0.38)";
  ctx.beginPath();
  ctx.moveTo(px + width - 7, py + 8);
  ctx.lineTo(px + 7, py + height - 8);
  ctx.stroke();

  ctx.lineWidth = 10;
  ctx.strokeStyle = "#5D402C";
  ctx.beginPath();
  ctx.moveTo(px + width - 7, py + 7);
  ctx.lineTo(px + 7, py + height - 7);
  ctx.stroke();

  // Subtle highlight on the second plank.
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(195,160,125,0.10)"
  ctx.beginPath();
  ctx.moveTo(px + width - 9, py + 7);
  ctx.lineTo(px + 9, py + height - 7);
  ctx.stroke();

  ctx.restore();

  // Fine outer edge highlight.
  ctx.strokeStyle = "rgba(255,218,167,0.32)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px + 7, py + 4);
  ctx.lineTo(px + width - 7, py + 4);
  ctx.stroke();

  ctx.restore();
}


function drawConcreteLayout() {
  const depth = 2;
  const inset = 0;

  const concreteTiles = new Set();
  const occupiedTiles = new Set();

 // Collect concrete positions.
   obstacles.slice(0, concreteCount).forEach(([x, y, w, h]) => {
  for (let tx = x; tx < x + w; tx++) {
    for (let ty = y; ty < y + h; ty++) {
      concreteTiles.add(`${tx},${ty}`);
    }
  }
});

// Collect wooden crates and cargo positions too.
obstacles.forEach(([x, y, w, h]) => {
  for (let tx = x; tx < x + w; tx++) {
    for (let ty = y; ty < y + h; ty++) {
      occupiedTiles.add(`${tx},${ty}`);
    }
  }
});

function hasTile(x, y) {
  return concreteTiles.has(`${x},${y}`);
}

function hasObject(x, y) {
  return occupiedTiles.has(`${x},${y}`) ||
    x === 0 || y === 0 ||
    x === WORLD_COLS - 1 ||
    y === WORLD_ROWS - 1;
}

  // There are 15 concrete formations in the obstacles array.
  obstacles.slice(0, concreteCount).forEach(([x, y, w, h]) => {
    for (let tx = x; tx < x + w; tx++) {
      for (let ty = y; ty < y + h; ty++) {
        concreteTiles.add(`${tx},${ty}`);
      }
    }
  });

  function hasTile(x, y) {
    return concreteTiles.has(`${x},${y}`);
  }

  function bounds(x, y) {
  return {
    left: x * TILE + (hasObject(x - 1, y) ? 0 : inset),
    right: (x + 1) * TILE - (hasObject(x + 1, y) ? 0 : inset),
    top: y * TILE + (hasObject(x, y - 1) ? 0 : inset),
    bottom: (y + 1) * TILE - (hasObject(x, y + 1) ? 0 : inset)
  };
}
  ctx.save();

    // Level-wise concrete shading.
  const concreteBase = getLevelColors().concrete;

  function shadeConcrete(amount) {
    const hex = concreteBase.replace("#", "");

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    const adjust = value =>
      Math.max(0, Math.min(255, value + amount));

    return `rgb(${adjust(r)}, ${adjust(g)}, ${adjust(b)})`;
  }

  // Preserve Level 1's approved concrete shades.
  const concreteShades = ((currentLevel - 1) % 3) + 1 === 1
    ? {
        sideLight: "#55534d",
        sideDark: "#35342f",
        frontLight: "#5b5952",
        frontDark: "#383732",
        topLight: "#77756d",
        topMiddle: "#6c6a63",
        topDark: "#5d5b55"
      }
    : {
        sideLight: shadeConcrete(-18),
        sideDark: shadeConcrete(-48),
        frontLight: shadeConcrete(-8),
        frontDark: shadeConcrete(-42),
        topLight: shadeConcrete(25),
        topMiddle: shadeConcrete(8),
        topDark: shadeConcrete(-18)
      };

  ctx.beginPath();
  ctx.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.clip();

  // Soft, unified ground shadow.
  ctx.beginPath();

  concreteTiles.forEach(key => {
    const [x, y] = key.split(",").map(Number);
    const b = bounds(x, y);

    ctx.rect(
      b.left,
      b.top,
      b.right - b.left,
      b.bottom - b.top
    );
  });

  ctx.shadowColor = "rgba(0,0,0,0.22)";
ctx.shadowBlur = 4;
ctx.shadowOffsetX = 1;
ctx.shadowOffsetY = 1;
  ctx.fillStyle = "#45443f";
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Right-facing 2.5D sides.
  concreteTiles.forEach(key => {
    const [x, y] = key.split(",").map(Number);

    if (!hasObject(x + 1, y)) {
      const b = bounds(x, y);

      ctx.beginPath();
      ctx.moveTo(b.right, b.top);
      ctx.lineTo(b.right + depth, b.top + depth);
      ctx.lineTo(b.right + depth, b.bottom + depth);
      ctx.lineTo(b.right, b.bottom);
      ctx.closePath();

      const side = ctx.createLinearGradient(
        b.right, b.top, b.right + depth, b.top
      );

      side.addColorStop(0, concreteShades.sideLight);
      side.addColorStop(1, concreteShades.sideDark);

      ctx.fillStyle = side;
      ctx.fill();
    }
  });

  // Front-facing 2.5D sides.
  concreteTiles.forEach(key => {
    const [x, y] = key.split(",").map(Number);

    if (!hasObject(x, y + 1)) {
      const b = bounds(x, y);

      ctx.beginPath();
      ctx.moveTo(b.left, b.bottom);
      ctx.lineTo(b.right, b.bottom);
      ctx.lineTo(b.right + depth, b.bottom + depth);
      ctx.lineTo(b.left + depth, b.bottom + depth);
      ctx.closePath();

      const front = ctx.createLinearGradient(
        b.left, b.bottom, b.left, b.bottom + depth
      );

      front.addColorStop(0, concreteShades.frontLight);
      front.addColorStop(1, concreteShades.frontDark);

      ctx.fillStyle = front;
      ctx.fill();
    }
  });

  // Continuous concrete top surface.
  const top = ctx.createLinearGradient(
    0, 0, WORLD_WIDTH, WORLD_HEIGHT
  );

  top.addColorStop(0, concreteShades.topLight);
  top.addColorStop(0.5, concreteShades.topMiddle);
  top.addColorStop(1, concreteShades.topDark);

  ctx.fillStyle = top;

  concreteTiles.forEach(key => {
    const [x, y] = key.split(",").map(Number);
    const b = bounds(x, y);

    ctx.fillRect(
      b.left,
      b.top,
      b.right - b.left,
      b.bottom - b.top
    );
  });

   
  // =====================================
  
  // =====================================
  
  // =====================================
  // UNIFORM CONCRETE GRAIN TEXTURE
  // =====================================

  concreteTiles.forEach(key => {
    const [x, y] = key.split(",").map(Number);
    const b = bounds(x, y);

    ctx.save();

    // Confine grain to the concrete top.
    ctx.beginPath();
    ctx.rect(
      b.left + 1,
      b.top + 1,
      b.right - b.left - 2,
      b.bottom - b.top - 2
    );
    ctx.clip();

    // Consistent random generator for each tile.
    let seed = (x + 1) * 73856093 ^ (y + 1) * 19349663;

    function randomGrain() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    // Divide the surface into small cells.
    // Each cell receives grain, ensuring uniform coverage.
    const cellSize = 5;

    for (
      let gy = b.top + 2;
      gy < b.bottom - 3;
      gy += cellSize
    ) {
      for (
        let gx = b.left + 2;
        gx < b.right - 3;
        gx += cellSize
      ) {
        // Two or three tiny particles per cell.
        const count = randomGrain() > 0.65 ? 3 : 2;

        for (let i = 0; i < count; i++) {
          const grainX = gx + randomGrain() * cellSize;
          const grainY = gy + randomGrain() * cellSize;

          const size = randomGrain() > 0.88 ? 2 : 1;

          const shade = randomGrain();

          if (shade < 0.38) {
            ctx.fillStyle = "rgba(20,20,20,0.15)";
          } else if (shade < 0.72) {
            ctx.fillStyle = "rgba(245,242,232,0.17)";
          } else {
            ctx.fillStyle = "rgba(65,65,65,0.10)";
          }

          ctx.fillRect(grainX, grainY, size, size);
        }
      }
    }

    ctx.restore();
  });

  // Restrained highlights along exposed upper edges.
  ctx.strokeStyle = "rgba(190,187,174,0.18)";
  ctx.lineWidth = 1;

  concreteTiles.forEach(key => {
    const [x, y] = key.split(",").map(Number);
    const b = bounds(x, y);

    ctx.beginPath();

    if (!hasTile(x, y - 1)) {
      ctx.moveTo(b.left + 2, b.top + 1);
      ctx.lineTo(b.right - 2, b.top + 1);
    }

    if (!hasTile(x - 1, y)) {
      ctx.moveTo(b.left + 1, b.top + 2);
      ctx.lineTo(b.left + 1, b.bottom - 2);
    }

    ctx.stroke();
  });
  

  // =====================================
  // STRONG DARK OUTLINE
  // =====================================

  ctx.strokeStyle = "#191A19";
  ctx.lineWidth = 3;
  ctx.lineJoin = "miter";
  ctx.lineCap = "square";

  concreteTiles.forEach(key => {
    const [x, y] = key.split(",").map(Number);
    const b = bounds(x, y);

    ctx.beginPath();

    // Top edge.
    if (!hasTile(x, y - 1)) {
      ctx.moveTo(b.left, b.top);
      ctx.lineTo(b.right, b.top);
    }

    // Right edge.
    if (!hasTile(x + 1, y)) {
      ctx.moveTo(b.right, b.top);
      ctx.lineTo(b.right, b.bottom);
    }

    // Bottom edge.
    if (!hasTile(x, y + 1)) {
      ctx.moveTo(b.right, b.bottom);
      ctx.lineTo(b.left, b.bottom);
    }

    // Left edge.
    if (!hasTile(x - 1, y)) {
      ctx.moveTo(b.left, b.bottom);
      ctx.lineTo(b.left, b.top);
    }

    ctx.stroke();
  });


  ctx.restore();
}


// Draw all warehouse obstacles with different industrial materials.

function drawObstacles() {
  // Outer warehouse walls.
  ctx.fillStyle = "#303a3c";

  for (let x = 0; x < WORLD_COLS; x++) {
    ctx.fillRect(x * TILE, 0, TILE, TILE);

    ctx.fillRect(
      x * TILE,
      (WORLD_ROWS - 1) * TILE,
      TILE,
      TILE
    );
  }


  for (let y = 0; y < WORLD_ROWS; y++) {
    ctx.fillRect(0, y * TILE, TILE, TILE);

    ctx.fillRect(
      (WORLD_COLS - 1) * TILE,
      y * TILE,
      TILE,
      TILE
    );
  }

  // Continuous concrete formations.
  drawConcreteLayout();

  // Individual wooden crates.
obstacles.woodenIndividuals.forEach(([x, y, w, h]) => {
  drawWoodenCrate(x, y, w, h);
});

// Continuous wooden formations.
obstacles.woodenFormations.forEach(([x, y, w, h]) => {
  drawWoodenFormation(x, y, w, h);
});

// Individual blue cargo containers.
obstacles.cargoIndividuals.forEach(([x, y, w, h]) => {
  drawCargoContainer(x, y, w, h);
});

// Continuous cargo formations.
obstacles.cargoFormations.forEach(([x, y, w, h]) => {
  drawCargoFormation(x, y, w, h);
});
}

function drawBloodStains() {
  for (const stain of bloodStains) {
    const x = stain.x;
    const y = stain.y;

    ctx.save();

    // Soft, dark crimson stain.
    ctx.fillStyle = "rgba(75, 12, 18, 0.48)";
    ctx.beginPath();
    ctx.ellipse(x, y, 19, 12, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Uneven outer edges for a natural shape.
    ctx.fillStyle = "rgba(95, 15, 22, 0.28)";
    ctx.beginPath();
    ctx.ellipse(x - 4, y + 2, 23, 9, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // A few tiny droplets.
    ctx.fillStyle = "rgba(75, 12, 18, 0.42)";
    ctx.beginPath();
    ctx.arc(x + 22, y - 8, 2, 0, Math.PI * 2);
    ctx.arc(x - 19, y + 10, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function drawMissionKey() {
  if (!missionKey || missionKey.collected) return;

  const x = missionKey.x;
  const y = missionKey.y;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 4);

  // Soft golden glow.
  ctx.shadowColor = "#ffd447";
  ctx.shadowBlur = 9;

  // Key shaft.
  ctx.strokeStyle = "#e5ad27";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.lineTo(0, 22);
  ctx.stroke();

  // Key head.
  ctx.fillStyle = "#ffd34e";
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();

  // Centre hole.
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#aaa9a0";
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();

  // Small teeth.
  ctx.strokeStyle = "#e5ad27";
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(7, 14);
  ctx.moveTo(0, 19);
  ctx.lineTo(6, 19);
  ctx.stroke();

  ctx.restore();
}


function drawVision(guard) {
  if (guard.dead) return;

  ctx.save();

  const rayCount = 90;
  const points = [];

  // Cast rays across the vision angle.
  for (let i = 0; i <= rayCount; i++) {
    const rayAngle =
      guard.angle -
      VISION_ANGLE / 2 +
      (i / rayCount) * VISION_ANGLE;

    let distance = VISION_RANGE;

    // Stop each ray when it hits an obstacle.
    for (let d = 4; d <= VISION_RANGE; d += 4) {
      const checkX =
        guard.x + Math.cos(rayAngle) * d;

      const checkY =
        guard.y + Math.sin(rayAngle) * d;

      const tileX = Math.floor(checkX / TILE);
      const tileY = Math.floor(checkY / TILE);

      if (!isWalkable(tileX, tileY)) {
        distance = d;
        break;
      }
    }

    points.push({
      x: guard.x + Math.cos(rayAngle) * distance,
      y: guard.y + Math.sin(rayAngle) * distance
    });
  }

  const currentlySeesPlayer = guardSeesPlayer(guard);

  ctx.beginPath();
  ctx.moveTo(guard.x, guard.y);

  for (const point of points) {
    ctx.lineTo(point.x, point.y);
  }

  ctx.closePath();

  ctx.fillStyle = currentlySeesPlayer
    ? "rgba(255,35,35,0.25)"
    : guard.state === "search"
      ? "rgba(255,155,45,0.18)"
      : "rgba(255,210,65,0.13)";

  ctx.fill();

  ctx.restore();
}



function drawGuard(guard) {
  if (guard.dead) return;

  if (guardSpriteLoaded) {
    const frameWidth = 256;
    const frameHeight = 256;

    // Determine which direction the guard faces.
    const dx = Math.cos(guard.angle);
    const dy = Math.sin(guard.angle);

    let directionRow;

    if (Math.abs(dx) > Math.abs(dy)) {
    directionRow = dx > 0 ? 3 : 2;
    }
    else {
      directionRow = dy > 0 ? 1 : 0;
    }

    // Six walking frames per direction.
    const frame = guard.isMoving
  ? Math.floor(Date.now() / 150) % 6
  : 0;

    ctx.drawImage(
      guardSprite,
      frame * frameWidth,
      directionRow * frameHeight,
      frameWidth,
      frameHeight,
      guard.x - 39,
      guard.y - 39,
      78,
      78
    );
  }

  // Bright muzzle flash when the guard fires.


if (guard.muzzleFlashUntil > Date.now()) {
  const flashX = guard.x + Math.cos(guard.angle) * 27;
  const flashY = guard.y + Math.sin(guard.angle) * 27;

  ctx.save();

  ctx.globalAlpha = 0.95;

  // Small orange outer flash.
  ctx.fillStyle = "#ff8c00";
  ctx.shadowColor = "#ff9d00";
  ctx.shadowBlur = 10;

  ctx.beginPath();
  ctx.arc(flashX, flashY, 6, 0, Math.PI * 2);
  ctx.fill();

  // Bright yellow-white centre.
  ctx.fillStyle = "#fff4a3";
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 7;

  ctx.beginPath();
  ctx.arc(flashX, flashY, 3, 0, Math.PI * 2);
  ctx.fill();

  // Short directional flash extending from the gun.
  ctx.shadowBlur = 4;
  ctx.fillStyle = "#ffe5a0";

  ctx.beginPath();
  ctx.moveTo(flashX, flashY);
  ctx.lineTo(
    flashX + Math.cos(guard.angle) * 9 - Math.sin(guard.angle) * 2,
    flashY + Math.sin(guard.angle) * 9 + Math.cos(guard.angle) * 2
  );
  ctx.lineTo(
    flashX + Math.cos(guard.angle) * 9 + Math.sin(guard.angle) * 2,
    flashY + Math.sin(guard.angle) * 9 - Math.cos(guard.angle) * 2
  );
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// Keep the alert indicator.
// Red alert indicator for nearby guards.
if (guard.alertIndicatorUntil > Date.now()) {
  ctx.save();

  ctx.fillStyle = "#ff2222";
  ctx.font = "bold 23px Arial";
  ctx.textAlign = "center";
  ctx.shadowColor = "#ff0000";
  ctx.shadowBlur = 7;

  ctx.fillText("!", guard.x, guard.y - 32);

  ctx.restore();
}
}

function drawPlayer() {
  if (!playerSpriteLoaded) return;

  const moving =
    pathIndex < path.length ||
    keys.w || keys.a || keys.s || keys.d ||
    keys.arrowup || keys.arrowdown ||
    keys.arrowleft || keys.arrowright;

  // Six frames per direction.
  const frameWidth = 256;
  const frameHeight = 256;

  // Determine the direction without rotating the artwork.
  let direction;

  const dx = Math.cos(player.angle);
  const dy = Math.sin(player.angle);

  if (Math.abs(dx) > Math.abs(dy)) {
    direction = dx > 0 ? 3 : 2;
  } else {
    direction = dy > 0 ? 1 : 0;
  }

  // Animate the six walking frames.
  const frame = moving
    ? Math.floor(player.walkTime * 0.8) % 6
    : 0;

  // Sprite sheet: 6 columns × 4 rows.
  const sourceX = frame * frameWidth;
  const sourceY = direction * frameHeight;

  ctx.save();
  ctx.translate(player.x, player.y);

  // Ground shadow.
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.ellipse(0, 9, 19, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Draw the selected directional frame.
  ctx.drawImage(
    playerSprite,
    sourceX,
    sourceY,
    frameWidth,
    frameHeight,
    -35,
    -37,
    70,
    74
  );

  ctx.restore();
}

// Draw a narrow yellow route with an arrowhead instead of a circle.
function drawPathMarker() {
  if (!targetGuard && pathIndex >= path.length) return;

  const points = [
    { x: player.x, y: player.y },
    ...path.slice(pathIndex)
  ];

  // Keep the arrow attached to the moving guard.
  if (targetGuard && !targetGuard.dead) {
    points.push({
      x: targetGuard.x,
      y: targetGuard.y
    });
  }

  if (points.length < 2) return;

  ctx.save();

  ctx.strokeStyle = "rgba(255, 211, 65, 0.95)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.shadowColor = "rgba(255, 205, 45, 0.45)";
  ctx.shadowBlur = 5;

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }

  ctx.stroke();

  // Arrowhead at the current destination.
  const end = points[points.length - 1];
  const before = points[points.length - 2];

  const angle = Math.atan2(
    end.y - before.y,
    end.x - before.x
  );

  const headLength = 12;

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffd341";

  ctx.beginPath();
  ctx.moveTo(end.x, end.y);

  ctx.lineTo(
    end.x - Math.cos(angle - Math.PI / 6) * headLength,
    end.y - Math.sin(angle - Math.PI / 6) * headLength
  );

  ctx.lineTo(
    end.x - Math.cos(angle + Math.PI / 6) * headLength,
    end.y - Math.sin(angle + Math.PI / 6) * headLength
  );

  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawHUD() {
  document.getElementById("target-counter").textContent =
    `🎯 ${eliminated} / ${guards.length}`;

  document.getElementById("health-bar").style.width =
    (player.health/player.maxHealth*100)+"%";
}


function drawMessage() {
  ctx.save();

  // Existing gameplay message at the bottom.
  if (messageTime > 0) {
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = "white";
    ctx.fillText(message, screenWidth / 2, screenHeight - 35);
  }

  // KEY COLLECTED notification at the top.
  if (keyNotificationTime > Date.now()) {
    const remaining = keyNotificationTime - Date.now();
    const elapsed = 2200 - remaining;

    let progress;

    if (elapsed < 250) {
      progress = elapsed / 250;
    } else if (remaining < 600) {
      progress = remaining / 600;
    } else {
      progress = 1;
    }

    // Smooth sliding animation.
    progress = Math.max(0, Math.min(1, progress));
    const smooth = progress * progress * (3 - 2 * progress);

    keyNotificationY = -55 + smooth * 73;

    const centerX = screenWidth / 2;

    ctx.globalAlpha = smooth;
    ctx.fillStyle = "rgba(35, 48, 43, 0.95)";
    ctx.strokeStyle = "#e5ad27";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(
      centerX - 105,
      keyNotificationY,
      210,
      42,
      10
    );
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffd34e";

    ctx.fillText(
      "KEY COLLECTED!",
      centerX,
      keyNotificationY + 21
    );
  }

  ctx.restore();
}


function updateCamera(delta) {
  const targetX = player.x - screenWidth / 2;
  const targetY = player.y - screenHeight / 2;

  const maxX = Math.max(0, WORLD_WIDTH - screenWidth);
  const maxY = Math.max(0, WORLD_HEIGHT - screenHeight);

  const smooth = Math.min(1, camera.smoothness * delta);

  camera.x += (
    Math.max(0, Math.min(targetX, maxX)) - camera.x
  ) * smooth;

  camera.y += (
    Math.max(0, Math.min(targetY, maxY)) - camera.y
  ) * smooth;
}

function gameLoop(timestamp) {
  const delta = Math.min((timestamp - lastTime) / 1000 || 0, 0.05);
  lastTime = timestamp;

  // Update gameplay only after a mission has started.
  
if (gameStarted && !gamePaused) {
  updatePlayer(delta);
  updateGuards(delta);

  // Check whether the player has been defeated.
  if (player.health <= 0) {
    player.health = 0;
    gamePaused = true;

    document.getElementById("hud").hidden = true;
    document.getElementById("pause-button").hidden = true;

    showScreen("failed-screen");
  }

  updateCamera(delta);
  messageTime = Math.max(0, messageTime - delta);
}


  ctx.clearRect(0, 0, screenWidth, screenHeight);

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  drawFloor();
drawBloodStains();
drawMissionKey();
drawObstacles();

  if (gameStarted) {
    guards.forEach(drawVision);
    guards.forEach(drawGuard);
    drawPathMarker();
    drawPlayer();
  }

  ctx.restore();

  if (gameStarted) {
    drawHUD();
    drawMessage();
  }

  requestAnimationFrame(gameLoop);
}

// Keyboard controls.
addEventListener("keydown", e => {
  const k = e.key.toLowerCase();

  if (!gameStarted || gamePaused) return;

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
    e.preventDefault();
  }

  keys[k] = true;
});

addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

// Click/tap a guard or a floor location.
canvas.addEventListener("pointerdown",e=>{
  if (!gameStarted || gamePaused) return;
  const rect=canvas.getBoundingClientRect();
  const wx=e.clientX-rect.left+camera.x;
  const wy=e.clientY-rect.top+camera.y;

  const clickedGuard=guards.find(g=>
!g.dead && Math.hypot(g.x-wx,g.y-wy)<34
  );

  if(clickedGuard) {
    selectGuard(clickedGuard);
    return;
  }

targetGuard = null;
chaseStartTile = "";
chaseGoalTile = "";
  const tile=nearestWalkableTile(
    Math.floor(wx/TILE),
    Math.floor(wy/TILE)
  );

  if(!tile) return;

  const start={
    x:Math.floor(player.x/TILE),
    y:Math.floor(player.y/TILE)
  };

  path=findPath(start,tile,false);
  pathIndex=0;
});

requestAnimationFrame(gameLoop);
// ===================================
// ASSASSINATOR MENU NAVIGATION
// ===================================

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.hidden = true;
  });

  const screen = document.getElementById(screenId);

  if (screen) {
    screen.hidden = false;
  }
}


function startMission(level) {
  if (!generateLevelLayout(level)) return;
  bloodStains.length = 0;

 currentLevel = level;
 updateLevelButtons();
  // Restore the player to the original starting state.
  Object.assign(
    player,
    JSON.parse(JSON.stringify(initialPlayerState))
  );

  // Place guards on valid tiles for this level.
 if (!placeGuardsForLevel(level)) return;
 // Generate a fresh key for this level.
placeMissionKey();

// Reset the key notification.
keyNotificationTime = 0;
keyNotificationY = -70;

 // Reset mission progress.
 eliminated = 0;

  // Clear movement and targeting.
  path = [];
  pathIndex = 0;
  targetGuard = null;
  chaseStartTile = "";
  chaseGoalTile = "";

  // Clear keyboard input.
  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });

  // Start the mission.
  gameStarted = true;
  gamePaused = false;

  // Centre the camera on the player.
  camera.x = Math.max(
    0,
    Math.min(player.x - screenWidth / 2, WORLD_WIDTH - screenWidth)
  );

  camera.y = Math.max(
    0,
    Math.min(player.y - screenHeight / 2, WORLD_HEIGHT - screenHeight)
  );

  // Show the game HUD.
  document.getElementById("hud").hidden = false;
  document.getElementById("pause-button").hidden = false;

  // Refresh the counter and health bar.
  drawHUD();

  // Hide all menus.
  showScreen("");

  lastTime = performance.now();
}


// PAUSE button.
document.getElementById("pause-button").addEventListener("click", () => {
  if (!gameStarted || gamePaused) return;

  gamePaused = true;
  showScreen("pause-screen");
});

// PAUSE SCREEN buttons.
document.getElementById("pause-screen").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  const label = button.textContent.trim().toUpperCase();

  // Resume the current mission.
  if (label === "RESUME") {
    gamePaused = false;
    showScreen("");
    lastTime = performance.now();
  }

  // Restart the current mission.
  if (label === "RETRY") {
    startMission(currentLevel);
  }
});
// Mission Failed screen buttons.
document.getElementById("failed-retry-button").addEventListener("click", () => {
  startMission(currentLevel);
});


// Main menu buttons.
const menuButtons = document.querySelectorAll("#main-menu button");

menuButtons.forEach(button => {
  button.addEventListener("click", () => {
    const label = button.textContent.trim().toUpperCase();

    if (label.includes("PLAY")) {
      showScreen("level-screen");
    }

    if (label.includes("HOW TO PLAY")) {
      showScreen("how-to-screen");
    }

    if (label.includes("SETTINGS")) {
      showScreen("settings-screen");
    }
  });
});


 // Level selection.
document.getElementById("level-grid").addEventListener("click", event => {
  const button = event.target.closest(".level-button");

  if (!button || button.disabled) return;

  const level = Number(button.dataset.level);

  if (level <= highestUnlockedLevel) {
    startMission(level);
  }
});


function updateLevelButtons() {
  document.querySelectorAll(".level-button").forEach(button => {
    const level = Number(button.dataset.level);

    button.disabled = level > highestUnlockedLevel;
    button.classList.toggle(
      "unlocked",
      level <= highestUnlockedLevel
    );
  });
}

// NEXT LEVEL button.
document.getElementById("next-level-button").addEventListener("click", () => {
  if (currentLevel < 10) {
    startMission(currentLevel + 1);
  } else {
    updateLevelButtons();
    showScreen("main-menu");
    gameStarted = false;
    gamePaused = false;
    document.getElementById("hud").hidden = true;
  }
});


// Back buttons on the information screens.
document.querySelectorAll(".screen button").forEach(button => {
  button.addEventListener("click", () => {
    const label = button.textContent.trim().toUpperCase();

    if (label === "BACK" || label === "MAIN MENU") {
  gameStarted = false;
  gamePaused = false;
  document.getElementById("hud").hidden = true;
  document.getElementById("pause-button").hidden = true;
  showScreen("main-menu");
}
  });
});

// Start the game with the main menu visible.
gameStarted = false;
gamePaused = false;

document.getElementById("hud").hidden = true;
document.getElementById("pause-button").hidden = true;

updateLevelButtons();

generateLevelLayout(1);

showScreen("main-menu");
