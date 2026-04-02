// --- AUDIO CONTEXT ---
let isMusicPlaying = false;
const bgMusic = document.getElementById('bgMusic');
bgMusic.volume = 0.4;

function startMusic() {
    if (!isMusicPlaying) {
        bgMusic.play().catch(e => console.log('Autoplay blocked'));
        isMusicPlaying = true;
    }
}

// --- TSPARTICLES SETUP ---
async function loadParticles() {
    // Only use the basic preset with a slow custom config
    await loadStarsPreset(tsParticles);
    
    await tsParticles.load("tsparticles", {
        preset: "stars",
        background: { color: { value: "transparent" } },
        particles: {
            color: { value: ["#ffffff", "#e0aaff", "#ff6fa5"] },
            shape: { type: "circle" },
            opacity: {
                value: { min: 0.1, max: 0.8 },
                animation: { enable: true, speed: 1, minimumValue: 0.1 }
            },
            size: {
                value: { min: 1, max: 3 },
                animation: { enable: true, speed: 2, minimumValue: 0.5 }
            },
            move: {
                enable: true,
                speed: 0.2, // Very slow moving starfield
                direction: "none",
                random: true,
                straight: false,
                outModes: { default: "out" }
            }
        },
        interactivity: {
            events: {
                onHover: { enable: false },
                onClick: { enable: false }
            }
        }
    });
}
loadParticles();

// --- SCENE MANAGER ---
let currentScene = 1;
function goToScene(sceneNumber) {
    const current = document.getElementById(`scene${currentScene}`);
    const next = document.getElementById(`scene${sceneNumber}`);
    
    gsap.to(current, {
        opacity: 0, duration: 1, onComplete: () => {
            current.classList.remove('active');
            next.classList.add('active');
            gsap.to(next, { opacity: 1, duration: 1 });
            currentScene = sceneNumber;
            initScene(sceneNumber);
        }
    });
}

// --- FLOATING HEARTS EFFECT ---
const interactiveLayer = document.getElementById('interactiveLayer');

function spawnHeart(x, y) {
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.innerText = '💖';
    heart.style.left = `${x}px`;
    heart.style.top = `${y}px`;
    
    // random slight rotation
    const rot = Math.random() * 40 - 20;
    heart.style.transform += ` rotate(${rot}deg)`;
    
    interactiveLayer.appendChild(heart);
    setTimeout(() => heart.remove(), 2000);
}

// Mouse move throttle
let lastMove = 0;
window.addEventListener('mousemove', (e) => {
    if (Date.now() - lastMove > 100) {
        spawnHeart(e.clientX, e.clientY);
        lastMove = Date.now();
    }
});
window.addEventListener('click', (e) => {
    // Spawn burst
    for(let i=0; i<3; i++) {
        setTimeout(() => {
            spawnHeart(e.clientX + Math.random()*20 - 10, e.clientY + Math.random()*20 - 10);
        }, i * 100);
    }
});
window.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    spawnHeart(touch.clientX, touch.clientY);
});

// --- TYPEWRITER UTILITY ---
let currentTypeTimeouts = [];

function clearTypewriter() {
    currentTypeTimeouts.forEach(clearTimeout);
    currentTypeTimeouts = [];
}

function typeText(element, text, speed, onComplete) {
    clearTypewriter();
    element.innerHTML = "";
    let i = 0;
    
    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            let timeout = setTimeout(type, speed + (Math.random() * 30 - 15));
            currentTypeTimeouts.push(timeout);
        } else if (onComplete) {
            onComplete();
        }
    }
    type();
}


// --- 3D THREE.JS PANDA ---
let pandaScene, pandaCamera, pandaRenderer, pandaGroup;
function initPanda() {
    const container = document.getElementById('threejsCanvas');
    if(!container) return;
    
    // Setup
    pandaScene = new THREE.Scene();
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    pandaScene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 7);
    pandaScene.add(dirLight);
    const purpleLight = new THREE.PointLight(0xe0aaff, 1, 10);
    purpleLight.position.set(-2, 2, 2);
    pandaScene.add(purpleLight);

    // Camera
    pandaCamera = new THREE.PerspectiveCamera(45, 300 / 300, 0.1, 100);
    pandaCamera.position.z = 10;
    
    // Renderer
    pandaRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    pandaRenderer.setSize(300, 300);
    container.innerHTML = ''; // clear any existing
    container.appendChild(pandaRenderer.domElement);

    // Build Panda group
    pandaGroup = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 32), whiteMat);
    pandaGroup.add(head);

    // Body
    const body = new THREE.Mesh(new THREE.SphereGeometry(1.4, 32, 32), whiteMat);
    body.position.y = -1.8;
    pandaGroup.add(body);

    // Ears
    const earGeo = new THREE.SphereGeometry(0.4, 32, 32);
    const leftEar = new THREE.Mesh(earGeo, blackMat);
    leftEar.position.set(-0.9, 0.9, 0.2);
    const rightEar = leftEar.clone();
    rightEar.position.set(0.9, 0.9, 0.2);
    head.add(leftEar);
    head.add(rightEar);

    // Eye Patches
    const patchGeo = new THREE.SphereGeometry(0.35, 32, 32);
    patchGeo.scale(1.2, 0.8, 0.5);
    const leftPatch = new THREE.Mesh(patchGeo, blackMat);
    leftPatch.position.set(-0.5, 0.2, 1.0);
    leftPatch.rotation.z = -0.2;
    const rightPatch = new THREE.Mesh(patchGeo, blackMat);
    rightPatch.position.set(0.5, 0.2, 1.0);
    rightPatch.rotation.z = 0.2;
    head.add(leftPatch);
    head.add(rightPatch);

    // Pupils
    const pupilGeo = new THREE.SphereGeometry(0.1, 16, 16);
    const leftPupil = new THREE.Mesh(pupilGeo, whiteMat);
    leftPupil.position.set(0.1, 0.05, 0.4);
    leftPatch.add(leftPupil);
    const rightPupil = leftPupil.clone();
    rightPupil.position.set(-0.1, 0.05, 0.4);
    rightPatch.add(rightPupil);

    // Nose
    const noseGeo = new THREE.SphereGeometry(0.15, 16, 16);
    noseGeo.scale(1.5, 1, 1);
    const nose = new THREE.Mesh(noseGeo, blackMat);
    nose.position.set(0, -0.2, 1.2);
    head.add(nose);

    // Arms
    const limbGeo = new THREE.SphereGeometry(0.5, 32, 32);
    limbGeo.scale(1, 1.6, 1);
    const leftArm = new THREE.Mesh(limbGeo, blackMat);
    leftArm.position.set(-1.4, -1.0, 0.5);
    leftArm.rotation.z = 0.5;
    const rightArm = new THREE.Mesh(limbGeo, blackMat);
    rightArm.position.set(1.4, -1.0, 0.5);
    rightArm.rotation.z = -0.5;
    pandaGroup.add(leftArm);
    pandaGroup.add(rightArm);
    
    // Legs
    const leftLeg = new THREE.Mesh(limbGeo, blackMat);
    leftLeg.position.set(-0.8, -3.0, 0.5);
    leftLeg.rotation.z = -0.2;
    const rightLeg = new THREE.Mesh(limbGeo, blackMat);
    rightLeg.position.set(0.8, -3.0, 0.5);
    rightLeg.rotation.z = 0.2;
    pandaGroup.add(leftLeg);
    pandaGroup.add(rightLeg);

    pandaGroup.position.y = 1;
    pandaScene.add(pandaGroup);

    // Mouse Interaction for Panda
    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    container.addEventListener('click', () => {
        gsap.to(pandaGroup.position, { y: 2, duration: 0.3, yoyo: true, repeat: 1 });
        gsap.to(pandaGroup.rotation, { y: pandaGroup.rotation.y + Math.PI*2, duration: 0.8, ease: "power2.inOut" });
    });

    // Animation Loop
    let clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        const delta = clock.getDelta();
        const time = clock.getElapsedTime();
        
        // Gentle float
        pandaGroup.position.y = 1 + Math.sin(time * 2) * 0.1;
        
        // Follow mouse slowly
        pandaGroup.rotation.y += (mouseX * 0.5 - pandaGroup.rotation.y) * 0.1;
        pandaGroup.rotation.x += (-mouseY * 0.5 - pandaGroup.rotation.x) * 0.1;

        pandaRenderer.render(pandaScene, pandaCamera);
    }
    animate();
}

// --- SCENE LOGICS ---

// Scene 1: Intro
setTimeout(() => {
    // Start typing
    const el1 = document.getElementById('s1-text1');
    const el2 = document.getElementById('s1-text2');
    const btn = document.getElementById('btn-scene1');
    
    typeText(el1, "Hey Tanu...", 80, () => {
        setTimeout(() => {
            typeText(el2, "Someone made a little universe for you today.", 50, () => {
                gsap.to(btn, { autoAlpha: 1, duration: 1, y: -10, delay: 0.5 });
            });
        }, 1000);
    });
}, 1000);

document.getElementById('btn-scene1').addEventListener('click', () => {
    startMusic();
    goToScene(2);
});

// Scene 2: Panda
function initScene(scene) {
    const bgGradient = document.getElementById('bg-gradient');

    if (scene === 2) {
        initPanda(); // Load the 3D Panda Model
        
        // Run Zzz
        gsap.to('#zzzText', { opacity: 0, duration: 1, yoyo: true, repeat: 2 });
        
        setTimeout(() => {
            // Wake up
            const zzz = document.getElementById('zzzText');
            zzz.style.display = 'none';
            
            // Panda Jump!
            if (pandaGroup) {
                gsap.to(pandaGroup.position, { y: 2, duration: 0.4, yoyo: true, repeat: 1 });
            }
            
            gsap.to('#pandaSpeech', { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out" });
            gsap.to('#btn-scene2', { autoAlpha: 1, y: -10, duration: 1, delay: 1 });
        }, 3000);
    }
    
    if (scene === 3) {
        // Sunset background
        bgGradient.className = 'bg-gradient sunset';
        gsap.to('.glass-card', { y: -20, opacity: 1, duration: 1 });
        gsap.to('#btn-scene3', { autoAlpha: 1, duration: 1, delay: 2 });
    }
    
    if (scene === 4) {
        // Floating hearts animation is handled via CSS
    }

    if (scene === 5) {
        const letter = document.getElementById('letterText');
        const msg = `It may be just another day for the world,
but for me it feels different.

Because today reminds me
that someone as special as you
exists in this universe.

Your smile has a way of reaching places
words could never touch,
and whenever you’re around,
everything seems a little brighter,
a little more alive.

Maybe that’s why your eyes
always carry a kind of beauty
that’s impossible to ignore.

And your heart…
it’s one of the most genuine things
I’ve ever come across.

I just want you to know
that you truly matter.

Not everyone may realize
how amazing you are,
but that doesn’t change the truth.

All I wish is to see you happy,

deserves nothing less.`;
        
        typeText(letter, msg, 40, () => {
            gsap.to('#btn-scene5', { autoAlpha: 1, duration: 1 });
        });
    }

    if (scene === 6) {
        bgGradient.className = 'bg-gradient colorful';
        
        // Wait for user to interact with the gift box
        const giftBox = document.getElementById('giftBox');
        const imgContainer = document.querySelector('.tilt-in');
        
        giftBox.addEventListener('click', () => {
            // Animate gift box out
            gsap.to(giftBox, { scale: 0, rotation: 360, duration: 0.6, ease: "back.in(1.7)" });
            
            // Show Image popup
            setTimeout(() => {
                giftBox.style.display = 'none';
                imgContainer.style.display = 'inline-block';
                imgContainer.classList.add('active');
            }, 600);
            
            // Trigger Confetti!
            const duration = 15 * 1000;
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

            function randomInRange(min, max) {
                return Math.random() * (max - min) + min;
            }

            const interval = setInterval(function() {
                const timeLeft = animationEnd - Date.now();
                if (timeLeft <= 0) return clearInterval(interval);
                const particleCount = 50 * (timeLeft / duration);
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
            }, 250);
        });

        // Confetti!
        const duration = 15 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        function randomInRange(min, max) {
            return Math.random() * (max - min) + min;
        }

        const interval = setInterval(function() {
            const timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);
            const particleCount = 50 * (timeLeft / duration);
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
        }, 250);
        
        // Add some more floating hearts around
        setInterval(() => {
            spawnHeart(Math.random()*window.innerWidth, window.innerHeight);
        }, 300);
    }
}

document.getElementById('btn-scene2').addEventListener('click', () => goToScene(3));
document.getElementById('btn-scene3').addEventListener('click', () => goToScene(4));

// Heart Puzzle Logic
const hearts = document.querySelectorAll('.puzzle-heart');
let tappedCount = 0;
hearts.forEach(heart => {
    // Add random delays to float animation
    heart.style.animationDelay = `${Math.random()}s`;
    
    heart.addEventListener('click', function(e) {
        if (!this.classList.contains('revealed')) {
            this.classList.add('revealed');
            this.innerText = this.dataset.word;
            tappedCount++;
            
            // Pop effect
            gsap.from(this, { scale: 1.5, duration: 0.3, ease: 'back.out' });
            
            if (tappedCount === hearts.length) {
                setTimeout(() => {
                    const reveal = document.getElementById('big-heart-reveal');
                    reveal.classList.remove('hidden');
                    gsap.from(reveal, { scale: 0, opacity: 0, duration: 1, ease: 'elastic.out(1, 0.5)' });
                    
                    // Add burst
                    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
                }, 500);
            }
        }
    });
});

document.getElementById('btn-scene4').addEventListener('click', () => goToScene(5));
document.getElementById('btn-scene5').addEventListener('click', () => goToScene(6));

// Shooting stars randomly falling
setInterval(() => {
    if (Math.random() > 0.5) {
        const star = document.createElement('div');
        star.style.position = 'fixed';
        star.style.left = `${Math.random() * window.innerWidth}px`;
        star.style.top = `-50px`;
        star.style.width = '100px';
        star.style.height = '2px';
        star.style.background = 'linear-gradient(to right, transparent, #fff)';
        star.style.transform = 'rotate(45deg)';
        star.style.zIndex = '0';
        star.style.opacity = '0.8';
        star.style.pointerEvents = 'none';
        
        document.body.appendChild(star);
        gsap.to(star, {
            x: window.innerWidth,
            y: window.innerWidth,
            duration: 1.5,
            ease: "none",
            onComplete: () => star.remove()
        });
    }
}, 4000);
