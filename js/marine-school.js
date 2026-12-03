import {
    AnimatedSprite,
    Application,
    Assets,
    Container,
    Filter,
    Rectangle,
    Sprite,
    Texture,
    TextureStyle,
} from "./vendor/pixi.min.js";

const WAVE_VERTEX = `
in vec2 aPosition;
out vec2 vTextureCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

vec4 filterVertexPosition(void) {
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord(void) {
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

void main(void) {
    gl_Position = filterVertexPosition();
    vTextureCoord = filterTextureCoord();
}
`;

const WAVE_FRAGMENT = `
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uTime;
uniform float uAmplitude;
uniform float uFrequency;
uniform float uSpeed;
uniform float uFlee;
uniform float uKind;
uniform float uTailHigh;

void main(void) {
    vec2 uv = vTextureCoord;
    float amp = uAmplitude * (1.0 + uFlee * 1.7);

    if (uKind < 0.5) {
        float tailCoord = mix(1.0 - uv.x, uv.x, uTailHigh);
        float tail = smoothstep(0.08, 0.95, tailCoord);
        float phase = tailCoord * uFrequency - uTime * uSpeed;
        uv.y += sin(phase) * amp * tail;
        uv.x += cos(phase) * amp * 0.28 * tail;
    } else if (uKind < 1.5) {
        float tentacle = smoothstep(0.3, 1.0, uv.y);
        uv.x += sin(uv.y * uFrequency + uTime * uSpeed) * amp * tentacle;
        uv.y += sin(uTime * uSpeed) * amp * 0.7 * (0.42 - uv.y);
    } else {
        float lower = smoothstep(0.18, 1.0, uv.y);
        uv.x += sin(uv.y * uFrequency + uTime * uSpeed) * amp * lower;
    }

    if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) {
        finalColor = vec4(0.0);
        return;
    }

    finalColor = texture(uTexture, uv);
}
`;

const SPECIES = [
    {
        id: "herring",
        url: "imgs/marine/herring.png",
        columns: 1,
        rows: 1,
        facesLeft: true,
        kind: 0,
        school: "forage",
        count: 3,
        scale: 5.2,
        speed: 108,
        bob: 11,
        bobFreq: 1.35,
        depth: [0, 0.56],
        lane: [0.16, 0.84],
        amplitude: 0.055,
        frequency: 8.5,
        waveSpeed: 3.4,
        perception: 150,
        sepRadius: 52,
        align: 1.35,
        cohere: 1.15,
        separate: 1,
        animSpeed: 0,
    },
    {
        id: "sardine",
        url: "imgs/marine/sardine.png",
        columns: 1,
        rows: 1,
        facesLeft: true,
        kind: 0,
        school: "forage",
        count: 3,
        scale: 5,
        speed: 116,
        bob: 9,
        bobFreq: 1.5,
        depth: [0, 0.5],
        lane: [0.2, 0.78],
        amplitude: 0.06,
        frequency: 9,
        waveSpeed: 3.6,
        perception: 150,
        sepRadius: 48,
        align: 1.35,
        cohere: 1.15,
        separate: 1,
        animSpeed: 0,
    },
    {
        id: "sandlance",
        url: "imgs/marine/sandlance.png",
        columns: 1,
        rows: 1,
        facesLeft: true,
        kind: 0,
        school: "forage",
        count: 2,
        scale: 5.4,
        speed: 124,
        bob: 8,
        bobFreq: 1.6,
        depth: [0.02, 0.48],
        lane: [0.22, 0.7],
        amplitude: 0.07,
        frequency: 10,
        waveSpeed: 4,
        perception: 150,
        sepRadius: 46,
        align: 1.35,
        cohere: 1.15,
        separate: 1,
        animSpeed: 0,
    },
    {
        id: "butterfish",
        url: "imgs/marine/butterfish.png",
        columns: 1,
        rows: 1,
        facesLeft: true,
        kind: 0,
        school: "forage",
        count: 2,
        scale: 4.6,
        speed: 96,
        bob: 12,
        bobFreq: 1.2,
        depth: [0, 0.52],
        lane: [0.3, 0.88],
        amplitude: 0.05,
        frequency: 7.5,
        waveSpeed: 3,
        perception: 150,
        sepRadius: 50,
        align: 1.2,
        cohere: 1,
        separate: 1,
        animSpeed: 0,
    },
    {
        id: "anchovy",
        url: "imgs/marine/anchovy.png",
        columns: 1,
        rows: 1,
        facesLeft: true,
        kind: 0,
        school: "forage",
        count: 3,
        scale: 7.5,
        speed: 132,
        bob: 7,
        bobFreq: 1.8,
        depth: [0, 0.42],
        lane: [0.12, 0.62],
        amplitude: 0.08,
        frequency: 8,
        waveSpeed: 4.2,
        perception: 140,
        sepRadius: 40,
        align: 1.4,
        cohere: 1.2,
        separate: 1,
        animSpeed: 0,
    },
    {
        id: "dolphin",
        url: "imgs/marine/dolphin.png",
        columns: 4,
        rows: 1,
        facesLeft: false,
        kind: 0,
        school: "dolphin",
        count: 3,
        scale: 5.6,
        speed: 168,
        bob: 16,
        bobFreq: 1.1,
        depth: [0, 0.4],
        lane: [0.18, 0.55],
        amplitude: 0.03,
        frequency: 7,
        waveSpeed: 3.2,
        perception: 200,
        sepRadius: 70,
        align: 1.1,
        cohere: 0.7,
        separate: 0.9,
        animSpeed: 0.16,
    },
    {
        id: "seahorse-kuda",
        url: "imgs/marine/seahorse-kuda.png",
        columns: 2,
        rows: 1,
        facesLeft: false,
        kind: 2,
        school: "seahorse",
        count: 2,
        scale: 3.4,
        speed: 34,
        bob: 8,
        bobFreq: 0.7,
        depth: [0.08, 0.64],
        lane: [0.28, 0.86],
        amplitude: 0.045,
        frequency: 6,
        waveSpeed: 2.2,
        perception: 120,
        sepRadius: 64,
        align: 0.25,
        cohere: 0.2,
        separate: 0.7,
        animSpeed: 0.08,
    },
    {
        id: "seahorse-gutulatus",
        url: "imgs/marine/seahorse-gutulatus.png",
        columns: 2,
        rows: 1,
        facesLeft: false,
        kind: 2,
        school: "seahorse",
        count: 2,
        scale: 3.2,
        speed: 30,
        bob: 7,
        bobFreq: 0.65,
        depth: [0.12, 0.7],
        lane: [0.34, 0.9],
        amplitude: 0.04,
        frequency: 6.5,
        waveSpeed: 2,
        perception: 120,
        sepRadius: 64,
        align: 0.25,
        cohere: 0.2,
        separate: 0.7,
        animSpeed: 0.07,
    },
    {
        id: "tuna",
        url: "imgs/marine/tuna.png",
        columns: 1,
        rows: 2,
        facesLeft: false,
        kind: 0,
        school: "tuna",
        count: 3,
        scale: 3.5,
        speed: 142,
        bob: 10,
        bobFreq: 1.15,
        depth: [0.26, 0.78],
        lane: [0.24, 0.72],
        amplitude: 0.04,
        frequency: 8,
        waveSpeed: 3.5,
        perception: 180,
        sepRadius: 72,
        align: 1.15,
        cohere: 0.85,
        separate: 1,
        animSpeed: 0.12,
    },
    {
        id: "shark-blue",
        url: "imgs/marine/shark-blue.png",
        columns: 4,
        rows: 1,
        facesLeft: false,
        kind: 0,
        school: "shark-blue",
        count: 2,
        scale: 3.6,
        speed: 112,
        bob: 8,
        bobFreq: 0.85,
        depth: [0.34, 0.88],
        lane: [0.22, 0.74],
        amplitude: 0.028,
        frequency: 7,
        waveSpeed: 2.8,
        perception: 210,
        sepRadius: 90,
        align: 1,
        cohere: 0.65,
        separate: 1.1,
        animSpeed: 0.14,
    },
    {
        id: "shark-hammerhead",
        url: "imgs/marine/shark-hammerhead.png",
        columns: 8,
        rows: 1,
        facesLeft: false,
        kind: 0,
        school: "shark-hammerhead",
        count: 2,
        scale: 3.5,
        speed: 98,
        bob: 7,
        bobFreq: 0.75,
        depth: [0.46, 1],
        lane: [0.3, 0.82],
        amplitude: 0.026,
        frequency: 6.5,
        waveSpeed: 2.6,
        perception: 220,
        sepRadius: 100,
        align: 0.9,
        cohere: 0.55,
        separate: 1.1,
        animSpeed: 0.16,
    },
    {
        id: "jelly",
        url: "imgs/marine/jelly.png",
        columns: 4,
        rows: 1,
        facesLeft: false,
        kind: 1,
        school: "jelly",
        count: 4,
        scale: 3.8,
        speed: 28,
        bob: 22,
        bobFreq: 0.55,
        depth: [0.55, 1],
        lane: [0.12, 0.9],
        amplitude: 0.05,
        frequency: 7,
        waveSpeed: 2.1,
        perception: 110,
        sepRadius: 80,
        align: 0.15,
        cohere: 0.08,
        separate: 0.65,
        animSpeed: 0.1,
    },
    {
        id: "angler",
        url: "imgs/marine/angler.png",
        columns: 4,
        rows: 1,
        facesLeft: false,
        kind: 0,
        school: "angler",
        count: 2,
        scale: 3.3,
        speed: 48,
        bob: 9,
        bobFreq: 0.7,
        depth: [0.62, 1],
        lane: [0.38, 0.92],
        amplitude: 0.035,
        frequency: 7.5,
        waveSpeed: 2.4,
        perception: 160,
        sepRadius: 88,
        align: 0.45,
        cohere: 0.3,
        separate: 0.9,
        animSpeed: 0.09,
    },
];

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function randomBetween(min, max) {
    return min + Math.random() * (max - min);
}

function sizeFactor(width) {
    return clamp(width / 1280, 0.5, 1);
}

function depthAlpha(scroll, start, end) {
    const fade = 0.1;
    if (scroll < start) {
        return clamp((scroll - (start - fade)) / fade, 0, 1);
    }
    if (scroll > end) {
        return clamp(1 - (scroll - end) / fade, 0, 1);
    }
    return 1;
}

function scrollDepth() {
    const range = document.body.offsetHeight - window.innerHeight;
    if (range <= 0) {
        return 0;
    }
    return clamp(window.scrollY / range, 0, 1);
}

function sliceSheet(base, columns, rows) {
    const frameWidth = base.width / columns;
    const frameHeight = base.height / rows;
    const frames = [];
    for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < columns; col += 1) {
            frames.push(new Texture({
                source: base.source,
                frame: new Rectangle(
                    col * frameWidth,
                    row * frameHeight,
                    frameWidth,
                    frameHeight,
                ),
            }));
        }
    }
    return frames;
}

function createWaveFilter(species) {
    const filter = Filter.from({
        gl: { vertex: WAVE_VERTEX, fragment: WAVE_FRAGMENT },
        resources: {
            waveUniforms: {
                uTime: { value: 0, type: "f32" },
                uAmplitude: { value: species.amplitude * 0.65, type: "f32" },
                uFrequency: { value: species.frequency, type: "f32" },
                uSpeed: { value: species.waveSpeed, type: "f32" },
                uFlee: { value: 0, type: "f32" },
                uKind: { value: species.kind, type: "f32" },
                uTailHigh: { value: 0, type: "f32" },
            },
        },
    });
    filter.padding = 18;
    return filter;
}

function createFish(species, frames, viewWidth, viewHeight) {
    const sprite = frames.length > 1
        ? new AnimatedSprite(frames)
        : new Sprite(frames[0]);
    sprite.anchor.set(0.5);
    const baseScale = species.scale * randomBetween(0.82, 1.18) * 0.5;
    sprite.scale.set(baseScale * sizeFactor(viewWidth));
    if (sprite instanceof AnimatedSprite) {
        sprite.animationSpeed = species.animSpeed * randomBetween(0.85, 1.15) * 0.5;
        sprite.gotoAndPlay(Math.floor(Math.random() * frames.length));
    }
    const filter = createWaveFilter(species);
    sprite.filters = [filter];
    const homeDir = Math.random() < 0.5 ? -1 : 1;
    const drawScale = baseScale * sizeFactor(viewWidth);
    if (species.kind !== 1) {
        const facingLeft = homeDir < 0;
        const flipped = facingLeft !== species.facesLeft;
        sprite.scale.x = flipped ? -drawScale : drawScale;
        sprite.scale.y = drawScale;
    }
    return {
        species,
        sprite,
        filter,
        baseScale,
        drawScale,
        phase: Math.random() * Math.PI * 2,
        laneT: Math.random(),
        homeDir,
        x: Math.random() * viewWidth,
        y: randomBetween(species.lane[0], species.lane[1]) * viewHeight,
        vx: homeDir * species.speed,
        vy: 0,
        flee: 0,
    };
}

function stepSchool(school, dt, time, cursor, viewWidth, viewHeight, reduceMotion) {
    const scroll = scrollDepth();
    const motion = reduceMotion ? 0.28 : 1;

    for (let i = 0; i < school.length; i += 1) {
        const fish = school[i];
        const species = fish.species;
        let sepX = 0;
        let sepY = 0;
        let aliX = 0;
        let aliY = 0;
        let cohX = 0;
        let cohY = 0;
        let neighbors = 0;
        const perceptionSq = species.perception * species.perception;
        const sepRadiusSq = species.sepRadius * species.sepRadius;

        for (let j = 0; j < school.length; j += 1) {
            if (i === j) {
                continue;
            }
            const other = school[j];
            const dx = other.x - fish.x;
            const dy = other.y - fish.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < sepRadiusSq && distSq > 1) {
                const dist = Math.sqrt(distSq);
                sepX -= dx / dist;
                sepY -= dy / dist;
            }
            if (other.species.school !== species.school || distSq > perceptionSq || distSq < 1) {
                continue;
            }
            neighbors += 1;
            aliX += other.vx;
            aliY += other.vy;
            cohX += other.x;
            cohY += other.y;
        }

        let ax = sepX * 240 * species.separate;
        let ay = sepY * 240 * species.separate;
        if (neighbors > 0) {
            const inv = 1 / neighbors;
            ax += (aliX * inv - fish.vx) * 1.45 * species.align;
            ay += (aliY * inv - fish.vy) * 1.45 * species.align;
            ax += (cohX * inv - fish.x) * 0.5 * species.cohere;
            ay += (cohY * inv - fish.y) * 0.5 * species.cohere;
        }

        const dir = Math.sign(fish.vx) || fish.homeDir;
        ax += (dir * species.speed - fish.vx) * 1.45;
        const laneY = (species.lane[0] + fish.laneT * (species.lane[1] - species.lane[0])) * viewHeight;
        const lanePull = fish.flee > 0.25 ? 0.3 : 1.05;
        ay += (laneY - fish.y) * lanePull;

        if (cursor && !reduceMotion) {
            const dx = fish.x - cursor.x;
            const dy = fish.y - cursor.y;
            const distSq = dx * dx + dy * dy;
            const radius = 175;
            if (distSq < radius * radius && distSq > 1) {
                const dist = Math.sqrt(distSq);
                const push = (1 - dist / radius) * 760;
                ax += (dx / dist) * push;
                ay += (dy / dist) * push;
                fish.flee = Math.max(fish.flee, 1 - dist / radius);
            }
        }

        fish.vx += ax * dt * motion;
        fish.vy += ay * dt * motion;
        const speed = Math.hypot(fish.vx, fish.vy);
        const maxSpeed = species.speed * (1.4 + fish.flee * 0.95) * (reduceMotion ? 0.35 : 1);
        if (speed > maxSpeed) {
            fish.vx = (fish.vx / speed) * maxSpeed;
            fish.vy = (fish.vy / speed) * maxSpeed;
        }
        const yDamp = Math.exp(-dt * (species.kind === 1 ? 0.4 : 1.7));
        fish.vy *= yDamp;
        fish.x += fish.vx * dt;
        fish.y += fish.vy * dt;
        fish.flee *= Math.exp(-dt * 1.4);

        const pad = 140;
        if (fish.x < -pad) {
            fish.x = viewWidth + pad;
        } else if (fish.x > viewWidth + pad) {
            fish.x = -pad;
        }
        if (fish.y < -60) {
            fish.vy += 40;
        } else if (fish.y > viewHeight + 60) {
            fish.vy -= 40;
        }

        const presence = depthAlpha(scroll, species.depth[0], species.depth[1]);
        const sprite = fish.sprite;
        sprite.visible = presence > 0.02;
        sprite.alpha = presence;
        if (!sprite.visible) {
            continue;
        }

        const wantLeft = fish.vx < 0;
        const flipped = species.kind !== 1
            && Math.abs(fish.vx) > 10
            && wantLeft !== species.facesLeft;
        const keepFlip = species.kind !== 1 && sprite.scale.x < 0 && Math.abs(fish.vx) <= 10;
        sprite.scale.x = (flipped || keepFlip) ? -fish.drawScale : fish.drawScale;
        sprite.scale.y = fish.drawScale;

        const bob = Math.sin(time * species.bobFreq + fish.phase)
            * species.bob
            * (1 - fish.flee * 0.65)
            * motion;
        sprite.position.set(fish.x, fish.y + bob);

        const onScreenFacesLeft = sprite.scale.x >= 0
            ? species.facesLeft
            : !species.facesLeft;
        const uniforms = fish.filter.resources.waveUniforms.uniforms;
        uniforms.uTime = time + fish.phase;
        uniforms.uFlee = fish.flee;
        uniforms.uTailHigh = onScreenFacesLeft ? 1 : 0;
        if (reduceMotion) {
            uniforms.uAmplitude = species.amplitude * 0.65 * 0.2;
        }
    }
}

const BUBBLE_POOL = 32;

function createBubbleTexture() {
    const size = 48;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    const center = size / 2;
    const radius = 16;
    const body = context.createRadialGradient(center - 4, center - 5, 1, center, center, radius);
    body.addColorStop(0, "rgba(255, 255, 255, 0.92)");
    body.addColorStop(0.28, "rgba(214, 242, 255, 0.34)");
    body.addColorStop(0.72, "rgba(176, 220, 245, 0.14)");
    body.addColorStop(1, "rgba(176, 220, 245, 0)");
    context.fillStyle = body;
    context.beginPath();
    context.arc(center, center, radius, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(255, 255, 255, 0.9)";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(center, center, radius - 1.5, 0, Math.PI * 2);
    context.stroke();
    const texture = Texture.from(canvas);
    texture.source.scaleMode = "linear";
    return texture;
}

function createBubbleLayer(texture) {
    const container = new Container();
    const bubbles = [];
    for (let i = 0; i < BUBBLE_POOL; i += 1) {
        const sprite = new Sprite(texture);
        sprite.anchor.set(0.5);
        sprite.visible = false;
        container.addChild(sprite);
        bubbles.push({
            sprite,
            x: 0,
            y: 0,
            rise: 18,
            drift: 8,
            phase: Math.random() * Math.PI * 2,
            life: 1,
            maxLife: 1,
            baseAlpha: 0,
            active: false,
        });
    }
    return { container, bubbles, spawnWait: 0.15 };
}

function spawnBubble(bubble, host) {
    const angle = Math.random() * Math.PI * 2;
    const distance = 6 + Math.random() * 28;
    bubble.x = host.x + Math.cos(angle) * distance;
    bubble.y = host.y + Math.sin(angle) * distance * 0.6;
    bubble.rise = 14 + Math.random() * 26;
    bubble.drift = 5 + Math.random() * 12;
    bubble.phase = Math.random() * Math.PI * 2;
    bubble.life = 0;
    bubble.maxLife = 2.1 + Math.random() * 2.2;
    bubble.baseAlpha = (0.55 + Math.random() * 0.35) * Math.max(0.45, host.sprite.alpha);
    bubble.active = true;
    bubble.sprite.visible = true;
    bubble.sprite.scale.set(0.18 + Math.random() * 0.26);
    bubble.sprite.alpha = 0;
    bubble.sprite.position.set(bubble.x, bubble.y);
}

function stepBubbles(layer, dt, time, school, reduceMotion) {
    const motion = reduceMotion ? 0.3 : 1;
    layer.spawnWait -= dt * motion;
    if (layer.spawnWait <= 0) {
        layer.spawnWait = 0.16 + Math.random() * 0.2;
        const visible = [];
        for (let i = 0; i < school.length; i += 1) {
            if (school[i].sprite.visible && school[i].sprite.alpha > 0.15) {
                visible.push(school[i]);
            }
        }
        if (visible.length > 0) {
            const host = visible[Math.floor(Math.random() * visible.length)];
            const cluster = 1 + Math.floor(Math.random() * 3);
            let spawned = 0;
            for (let i = 0; i < layer.bubbles.length && spawned < cluster; i += 1) {
                const bubble = layer.bubbles[i];
                if (bubble.active) {
                    continue;
                }
                spawnBubble(bubble, host);
                spawned += 1;
            }
        }
    }

    for (let i = 0; i < layer.bubbles.length; i += 1) {
        const bubble = layer.bubbles[i];
        if (!bubble.active) {
            continue;
        }
        bubble.life += dt;
        const age = bubble.life / bubble.maxLife;
        if (age >= 1) {
            bubble.active = false;
            bubble.sprite.visible = false;
            continue;
        }
        bubble.y -= bubble.rise * dt * motion;
        bubble.x += Math.sin(time * 1.3 + bubble.phase) * bubble.drift * dt;
        const fadeIn = Math.min(1, age / 0.12);
        const fadeOut = age > 0.6 ? 1 - (age - 0.6) / 0.4 : 1;
        bubble.sprite.alpha = bubble.baseAlpha * fadeIn * fadeOut;
        bubble.sprite.position.set(bubble.x, bubble.y);
    }
}

async function startMarineSchool() {
    const canvas = document.getElementById("marine-school");
    if (!(canvas instanceof HTMLCanvasElement)) {
        return;
    }

    TextureStyle.defaultOptions.scaleMode = "nearest";

    const app = new Application();
    await app.init({
        canvas,
        backgroundAlpha: 0,
        antialias: false,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        preference: "webgl",
        powerPreference: "high-performance",
        width: window.innerWidth,
        height: window.innerHeight,
    });
    app.stage.eventMode = "none";

    const loaded = await Promise.all(SPECIES.map((species) => Assets.load(species.url)));
    loaded.forEach((texture) => {
        texture.source.scaleMode = "nearest";
    });

    let viewWidth = window.innerWidth;
    let viewHeight = window.innerHeight;
    const school = [];
    SPECIES.forEach((species, index) => {
        const frames = sliceSheet(loaded[index], species.columns, species.rows);
        for (let n = 0; n < species.count; n += 1) {
            const fish = createFish(species, frames, viewWidth, viewHeight);
            school.push(fish);
            app.stage.addChild(fish.sprite);
        }
    });

    const bubbles = createBubbleLayer(createBubbleTexture());
    app.stage.addChildAt(bubbles.container, 0);

    let cursor = null;
    window.addEventListener("pointermove", (event) => {
        cursor = { x: event.clientX, y: event.clientY };
    }, { passive: true });
    window.addEventListener("blur", () => {
        cursor = null;
    });
    document.addEventListener("pointerleave", () => {
        cursor = null;
    });

    let reduceMotion = motionQuery.matches;
    motionQuery.addEventListener("change", (event) => {
        reduceMotion = event.matches;
    });

    window.addEventListener("resize", () => {
        const nextWidth = window.innerWidth;
        const nextHeight = window.innerHeight;
        if (nextWidth === viewWidth && nextHeight === viewHeight) {
            return;
        }
        const scaleX = nextWidth / viewWidth;
        const scaleY = nextHeight / viewHeight;
        const fitted = sizeFactor(nextWidth);
        school.forEach((fish) => {
            fish.x *= scaleX;
            fish.y *= scaleY;
            fish.drawScale = fish.baseScale * fitted;
        });
        bubbles.bubbles.forEach((bubble) => {
            bubble.x *= scaleX;
            bubble.y *= scaleY;
        });
        viewWidth = nextWidth;
        viewHeight = nextHeight;
        app.renderer.resize(nextWidth, nextHeight);
    });

    let time = 0;
    app.ticker.add((ticker) => {
        const dt = Math.min(ticker.deltaMS / 1000, 0.05);
        time += dt;
        stepSchool(school, dt, time, cursor, viewWidth, viewHeight, reduceMotion);
        stepBubbles(bubbles, dt, time, school, reduceMotion);
    });
}

startMarineSchool().catch((error) => {
    console.error("Marine school failed to start", error);
    document.getElementById("marine-school")?.remove();
});
