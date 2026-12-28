const blk_pitn = {
    block1: [[0, 1], [0, 0], [-1, 0], [-1, -1]],
    block2: [[0, 1], [0, 0], [-1, 0], [0, -1]],
    block3: [[-1, 1], [0, 0], [-1, 0], [-1, -1]],
    block4: [[0, 1], [0, 0], [-1, 0], [-1, -1]],
    block5: [[-1, 1], [0, 0], [-1, 0], [0, -1]],
    block6: [[0, -1], [0, 0], [-1, 0], [1, -1]],
    block7: [[-1, -1], [0, 0], [-1, 0], [1, 0]],
    block8: [[-1, 1], [0, 0], [-1, 0], [-1, -1]],
    block9: [[0, -1], [0, 0], [-1, 0], [1, 0]],
    block10: [[-1, 1], [0, 0], [-1, 0], [1, 0]],
    block11: [[2, 0], [0, 0], [-1, 0], [1, 0]],
    block12: [[0, 1], [0, 0], [-1, 0], [0, -1]],
    block13: [[0, 1], [0, 0], [-1, 0], [-1, -1]],
    block14: [[1, 1], [0, 0], [-1, 0], [1, 0]],
    block15: [[1, -1], [0, 0], [-1, 0], [1, 0]],
    block16: [[-1, -1], [0, 0], [-1, 0], [1, 0]],
    block17: [[0, 1], [0, 0], [-1, 0], [0, -1]],
    block18: [[0, 1], [0, 0], [-1, 0], [-1, -1]],
    block19: [[0, -1], [0, 0], [-1, 0], [1, 0]],
    block20: [[1, -1], [0, 0], [-1, 0], [1, 0]],
    block21: [[0, 1], [0, 0], [-1, 0], [-1, -1]],
    block22: [[1, 1], [0, 0], [-1, 0], [1, 0]],
    block23: [[0, 2], [0, 0], [0, -1], [0, 1]]
};

const offset_pitn = {
    block1: [5, 3],
    block2: [5, 1],
    block3: [3, 4],
    block4: [3, 2],
    block5: [3, -1],
    block6: [2, 5],
    block7: [2, 1],
    block8: [1, -1],
    block9: [1, -3],
    block10: [1, 2],
    block11: [0, 3],
    block12: [0, 0],
    block13: [-1, -4],
    block14: [0, -2],
    block15: [-2, 4],
    block16: [-2, 2],
    block17: [-2, 0],
    block18: [-3, -2],
    block19: [-4, 0],
    block20: [-3, 5],
    block21: [-5, 3],
    block22: [-4, 1],
    block23: [-6, 1]
};

// Logical dimensions of character (300x300) and heart grid (520x440, rising 90px)
const BIU_SIZE = 300;
const LOVE_WIDTH = 520;
const LOVE_HEIGHT = 440;
const RISE_LOGICAL = 90;
const CELL_SIZE = 40;
const BLOCK_CENTER_LEFT = 260; // 520 / 2
const BLOCK_CENTER_TOP = 220;  // 440 / 2

const appShell = document.getElementById("app-shell");
const viewportProbe = document.getElementById("viewport-probe");
const rotateOverlay = document.getElementById("rotate-overlay");
const forceLandscapeBtn = document.getElementById("force-landscape-btn");
const bodyLeft = document.getElementById("body-left");
const biuGif = document.getElementById("biu-gif");
const loveAnchor = document.getElementById("love-anchor");
const love = document.getElementById("love");
const blocks = document.getElementsByClassName("block");
const block = blocks[0];
const audio = document.getElementById("audios");
const musicToggle = document.getElementById("music-toggle");

let timer = null;
let index = 0;
let hasStarted = false;
let forcedLandscape = false;
let userPausedAudio = false;

// Position base template block at heart center in logical coordinates
block.style.top = BLOCK_CENTER_TOP + "px";
block.style.left = BLOCK_CENTER_LEFT + "px";
block.style.margin = "-20px 0 0 -20px";

function isMobileTouchDevice() {
    return (
        window.matchMedia("(pointer: coarse)").matches ||
        /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
    );
}

function tryPlayAudio() {
    if (!audio || userPausedAudio) return;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
        playPromise
            .then(() => updateMusicButton(true))
            .catch(() => updateMusicButton(false));
    }
}

function updateMusicButton(isPlaying) {
    if (!musicToggle) return;
    if (isPlaying) {
        musicToggle.classList.add("playing");
        musicToggle.classList.remove("muted");
    } else {
        musicToggle.classList.remove("playing");
        musicToggle.classList.add("muted");
    }
}

if (musicToggle && audio) {
    musicToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        if (audio.paused) {
            userPausedAudio = false;
            tryPlayAudio();
        } else {
            userPausedAudio = true;
            audio.pause();
            updateMusicButton(false);
        }
    });
}

function unlockAudioOnce() {
    if (hasStarted && audio && audio.paused && !userPausedAudio) {
        tryPlayAudio();
    }
}
document.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
document.addEventListener("touchstart", unlockAudioOnce, { passive: true });
document.addEventListener("keydown", unlockAudioOnce);

function Next() {
    if (++index >= 24) {
        clearInterval(timer);
        Rise();
        return;
    }

    block.style.visibility = "visible";

    block.style.left = BLOCK_CENTER_LEFT + CELL_SIZE * offset_pitn["block" + index][0] + "px";
    block.style.top = BLOCK_CENTER_TOP - CELL_SIZE * offset_pitn["block" + index][1] + "px";

    for (let i = 0; i < block.children.length; i++) {
        block.children[i].style.left = blk_pitn["block" + index][i][0] * -CELL_SIZE + "px";
        block.children[i].style.top = blk_pitn["block" + index][i][1] * -CELL_SIZE + "px";
    }

    const clone_block = block.cloneNode(true);
    love.appendChild(clone_block);

    if (love.children.length >= 24) {
        blocks[blocks.length - 1].children[2].style.display = "none";
        block.style.display = "none";
    }
}

function Rise() {
    // Smooth GPU translateY inside #love-anchor so live window/phone resizing never conflicts
    const durationMs = 2200;
    const startTime = performance.now();

    function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const distance = RISE_LOGICAL * progress;
        love.style.transform = `translateY(${-distance.toFixed(2)}px)`;

        if (progress < 1) {
            requestAnimationFrame(step);
        }
    }

    requestAnimationFrame(step);
}

function startScene() {
    if (hasStarted) return;
    hasStarted = true;

    const gifSrc = biuGif.getAttribute("data-src") || "images/biubiubiu.gif";

    function beginTimeline() {
        document.body.classList.add("is-playing");
        tryPlayAudio();
        setTimeout(() => {
            timer = setInterval(Next, 300);
        }, 12000);
    }

    biuGif.onload = () => {
        biuGif.onload = null;
        beginTimeline();
    };
    biuGif.onerror = () => {
        biuGif.onerror = null;
        beginTimeline();
    };
    biuGif.src = gifSrc + "?t=" + Date.now();
}

function updateLayout() {
    if (window.scrollX !== 0 || window.scrollY !== 0) {
        window.scrollTo(0, 0);
    }

    const rect = viewportProbe.getBoundingClientRect();
    const vw = rect.width || window.innerWidth;
    const vh = rect.height || window.innerHeight;
    if (!vw || !vh) return;

    const probeStyle = window.getComputedStyle(viewportProbe);
    const safeTop = parseFloat(probeStyle.paddingTop) || 0;
    const safeRight = parseFloat(probeStyle.paddingRight) || 0;
    const safeBottom = parseFloat(probeStyle.paddingBottom) || 0;
    const safeLeft = parseFloat(probeStyle.paddingLeft) || 0;

    const mobile = isMobileTouchDevice();
    const isPortrait = vw < vh;

    if (!isPortrait && forcedLandscape) {
        forcedLandscape = false;
    }

    // If opened on mobile portrait BEFORE starting, prompt user to rotate (or tap 1-click landscape)
    // If ALREADY running and tilted into portrait, auto-rotate 90deg so the running scene stays fitted!
    if (mobile && isPortrait && !forcedLandscape) {
        if (!hasStarted) {
            rotateOverlay.classList.add("visible");
            appShell.classList.remove("forced-landscape");
            appShell.style.width = "";
            appShell.style.height = "";
            return;
        }
        forcedLandscape = true;
    }

    rotateOverlay.classList.remove("visible");

    let shellW, shellH, insetTop, insetRight, insetBottom, insetLeft;

    if (forcedLandscape && isPortrait) {
        shellW = vh;
        shellH = vw;
        insetTop = Math.max(safeLeft, safeRight);
        insetBottom = Math.max(safeLeft, safeRight);
        insetLeft = Math.max(safeTop, safeBottom);
        insetRight = Math.max(safeTop, safeBottom);
        appShell.classList.add("forced-landscape");
        appShell.style.width = shellW + "px";
        appShell.style.height = shellH + "px";
    } else {
        shellW = vw;
        shellH = vh;
        insetTop = safeTop;
        insetRight = safeRight;
        insetBottom = safeBottom;
        insetLeft = safeLeft;
        appShell.classList.remove("forced-landscape");
        // Keep pure CSS inset:0 so container/footer width is always 100% instant
        appShell.style.width = "";
        appShell.style.height = "";
    }

    const isCompact = shellH < 500;
    const footerBottom = isCompact
        ? Math.max(10, insetBottom + 6)
        : Math.max(22, insetBottom + 14);
    const footerLineHeight = 6;
    const floorY = shellH - footerBottom - footerLineHeight;

    const topLimit = insetTop + (isCompact ? 10 : 20);
    const leftLimit = insetLeft + (isCompact ? 12 : 24);
    const rightLimit = shellW - insetRight - (isCompact ? 12 : 24);

    const usableW = Math.max(180, rightLimit - leftLimit);
    const usableH = Math.max(140, floorY - topLimit);

    // Compute uniform scale S guaranteeing BOTH assembly (before rise) AND risen heart + biubiubiu fit 100%
    // Vertical envelope of heart across entire animation = LOVE_HEIGHT (440) + RISE_LOGICAL (90) = 530px
    // Horizontal side-by-side envelope = BIU_SIZE (300) + gap (36) + LOVE_WIDTH (520) = 856px
    const maxScale = mobile ? 1.08 : 1.2;
    const scale = Math.min(usableW / 940, usableH / 570, maxScale);

    // 1. Place biubiubiu near bottom-left floor (transform-origin: left bottom)
    const biuLeft = leftLimit + Math.min(36, usableW * 0.015);
    const biuFloorGap = Math.round(Math.min(44, Math.max(8, usableH * 0.045)));
    const biuBottomFromShell = (shellH - floorY) + biuFloorGap;
    const biuRight = biuLeft + BIU_SIZE * scale;

    bodyLeft.style.left = biuLeft.toFixed(1) + "px";
    bodyLeft.style.bottom = biuBottomFromShell.toFixed(1) + "px";
    bodyLeft.style.transform = `scale(${scale.toFixed(4)})`;

    // 2. Place #love-anchor so heart is centered horizontally without ever overlapping biubiubiu,
    //    and fits vertically both BEFORE rising (y = initialTop..initialTop+440*S <= floorY)
    //    and AFTER rising (y = finalTop..finalTop+440*S, with finalTop >= topLimit)
    const loveW = LOVE_WIDTH * scale;
    const loveH = LOVE_HEIGHT * scale;
    const risePx = RISE_LOGICAL * scale;
    const totalVerticalSpan = loveH + risePx; // 530 * scale <= usableH

    const idealLeft = (shellW - loveW) * 0.53;
    const minLeft = biuRight + 36 * scale;
    const maxLeft = rightLimit - loveW;
    const loveLeft = Math.min(maxLeft, Math.max(idealLeft, minLeft));

    const verticalSlack = Math.max(0, usableH - totalVerticalSpan);
    const loveFinalTop = topLimit + verticalSlack * 0.42;
    const loveInitialTop = loveFinalTop + risePx;

    loveAnchor.style.left = loveLeft.toFixed(1) + "px";
    loveAnchor.style.top = loveInitialTop.toFixed(1) + "px";
    loveAnchor.style.transform = `scale(${scale.toFixed(4)})`;

    appShell.style.setProperty("--footer-bottom", footerBottom + "px");

    startScene();
}

if (forceLandscapeBtn) {
    forceLandscapeBtn.addEventListener("click", () => {
        forcedLandscape = true;
        userPausedAudio = false;
        updateLayout();
        tryPlayAudio();
    });
}

// Observe #viewport-probe directly so ANY pane, toolbar, or orientation resize updates on the exact frame
if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => {
        updateLayout();
    });
    ro.observe(viewportProbe);
}

window.addEventListener("resize", updateLayout);
window.addEventListener("orientationchange", () => {
    setTimeout(updateLayout, 60);
    setTimeout(updateLayout, 220);
});
if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateLayout);
}

window.addEventListener("DOMContentLoaded", updateLayout);
window.addEventListener("load", updateLayout);
