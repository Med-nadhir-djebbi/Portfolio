let scene, camera, renderer;
let particleSystem, geometryGrid, floatingObjects, networkLines;
let mouseX = 0, mouseY = 0;
let time = 0;

function init() {
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a0a0f, 1, 100);
    
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 30);
    
    renderer = new THREE.WebGLRenderer({ 
        antialias: true, 
        alpha: true,
        powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0a0a0f, 0.3);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('canvas-container').appendChild(renderer.domElement);
    
    createAdvancedParticleSystem();
    createGeometricGrid();
    createFloatingObjects();
    createNetworkLines();
    createLights();
    
    document.addEventListener('mousemove', onMouseMove, false);
    window.addEventListener('resize', onWindowResize, false);
    
    animate();
}

function createAdvancedParticleSystem() {
    const particleCount = 2000;
    const geometry = new THREE.BufferGeometry();
    
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const velocities = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        
        const radius = Math.random() * 50 + 10;
        const angle = Math.random() * Math.PI * 2;
        const y = (Math.random() - 0.5) * 20;
        
        positions[i3] = Math.cos(angle) * radius;
        positions[i3 + 1] = y;
        positions[i3 + 2] = Math.sin(angle) * radius;
        
        velocities[i3] = -Math.sin(angle) * 0.01;
        velocities[i3 + 1] = (Math.random() - 0.5) * 0.005;
        velocities[i3 + 2] = Math.cos(angle) * 0.01;
        
        const color = new THREE.Color();
        color.setHSL(0.5 + Math.random() * 0.1, 0.8, 0.4 + Math.random() * 0.4);
        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
        
        sizes[i] = Math.random() * 2 + 0.5;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.userData = { velocities: velocities };
    
    const material = new THREE.PointsMaterial({
        size: 1,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
    });
    
    particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);
}

function createGeometricGrid() {
    geometryGrid = new THREE.Group();
    
    const shapes = [];
    const gridSize = 5;
    
    for (let x = -gridSize; x <= gridSize; x += 2) {
        for (let z = -gridSize; z <= gridSize; z += 2) {
            const geometry = Math.random() > 0.5 
                ? new THREE.BoxGeometry(0.5, 0.5, 0.5)
                : new THREE.SphereGeometry(0.3, 8, 8);
            
            const material = new THREE.MeshPhongMaterial({
                color: new THREE.Color().setHSL(0.55, 0.8, 0.5),
                transparent: true,
                opacity: 0.3,
                wireframe: Math.random() > 0.7
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(x, Math.sin(x * z) * 2, z);
            mesh.userData = {
                originalY: mesh.position.y,
                floatSpeed: Math.random() * 0.02 + 0.01
            };
            
            shapes.push(mesh);
            geometryGrid.add(mesh);
        }
    }
    
    geometryGrid.position.set(15, 0, -10);
    scene.add(geometryGrid);
}

function createFloatingObjects() {
    floatingObjects = new THREE.Group();
    
    const geometries = [
        new THREE.DodecahedronGeometry(1),
        new THREE.IcosahedronGeometry(1),
        new THREE.OctahedronGeometry(1),
        new THREE.TetrahedronGeometry(1)
    ];
    
    for (let i = 0; i < 8; i++) {
        const geometry = geometries[Math.floor(Math.random() * geometries.length)];
        const material = new THREE.MeshPhongMaterial({
            color: new THREE.Color().setHSL(0.6, 0.7, 0.6),
            transparent: true,
            opacity: 0.4,
            shininess: 100
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(
            (Math.random() - 0.5) * 30,
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 30
        );
        mesh.userData = {
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02,
                z: (Math.random() - 0.5) * 0.02
            },
            floatAmplitude: Math.random() * 2 + 1,
            floatFreq: Math.random() * 0.02 + 0.01
        };
        
        floatingObjects.add(mesh);
    }
    
    scene.add(floatingObjects);
}

function createNetworkLines() {
    networkLines = new THREE.Group();
    
    const points = [];
    for (let i = 0; i < 20; i++) {
        points.push(new THREE.Vector3(
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 40
        ));
    }
    
    for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
            const distance = points[i].distanceTo(points[j]);
            if (distance < 15) {
                const geometry = new THREE.BufferGeometry().setFromPoints([points[i], points[j]]);
                const material = new THREE.LineBasicMaterial({
                    color: 0x00d4ff,
                    transparent: true,
                    opacity: 0.2
                });
                const line = new THREE.Line(geometry, material);
                networkLines.add(line);
            }
        }
    }
    
    scene.add(networkLines);
}

function createLights() {
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0x00d4ff, 1);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    const pointLight1 = new THREE.PointLight(0x6366f1, 0.8, 100);
    pointLight1.position.set(-20, 10, 10);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0x00d4ff, 0.6, 80);
    pointLight2.position.set(20, -10, -10);
    scene.add(pointLight2);
}

function onMouseMove(event) {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    time += 0.01;
    
    if (particleSystem) {
        const positions = particleSystem.geometry.attributes.position.array;
        const velocities = particleSystem.geometry.userData.velocities;
        
        for (let i = 0; i < positions.length; i += 3) {
            positions[i] += velocities[i];
            positions[i + 1] += velocities[i + 1];
            positions[i + 2] += velocities[i + 2];
        }
        
        particleSystem.geometry.attributes.position.needsUpdate = true;
        particleSystem.rotation.y += 0.001;
        
        particleSystem.rotation.x += mouseY * 0.01;
        particleSystem.rotation.z += mouseX * 0.01;
    }
    
    if (geometryGrid) {
        geometryGrid.rotation.y += 0.005;
        geometryGrid.children.forEach((child, index) => {
            child.rotation.x += 0.01;
            child.rotation.y += 0.015;
            child.position.y = child.userData.originalY + Math.sin(time + index) * child.userData.floatSpeed * 50;
        });
    }
    
    if (floatingObjects) {
        floatingObjects.children.forEach((mesh, index) => {
            mesh.rotation.x += mesh.userData.rotationSpeed.x;
            mesh.rotation.y += mesh.userData.rotationSpeed.y;
            mesh.rotation.z += mesh.userData.rotationSpeed.z;
            
            mesh.position.y += Math.sin(time * mesh.userData.floatFreq + index) * 0.1;
        });
        
        floatingObjects.rotation.y += 0.002;
    }
    
    if (networkLines) {
        networkLines.rotation.x += 0.001;
        networkLines.rotation.y += 0.002;
        
        networkLines.children.forEach((line, index) => {
            line.material.opacity = 0.1 + Math.sin(time * 2 + index) * 0.1;
        });
    }
    
    camera.position.x += (mouseX * 2 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 2 - camera.position.y) * 0.02;
    camera.lookAt(scene.position);
    
    const pointLights = scene.children.filter(child => child instanceof THREE.PointLight);
    pointLights.forEach((light, index) => {
        light.intensity = 0.5 + Math.sin(time + index * 2) * 0.3;
        light.position.x = Math.sin(time + index) * 20;
        light.position.z = Math.cos(time + index) * 20;
    });
    
    renderer.render(scene, camera);
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    const scrollY = window.scrollY;
    
    if (scrollY > 50) {
        navbar.style.background = 'rgba(10, 10, 15, 0.98)';
        navbar.style.backdropFilter = 'blur(25px)';
    } else {
        navbar.style.background = 'rgba(10, 10, 15, 0.95)';
        navbar.style.backdropFilter = 'blur(20px)';
    }
    
    const scrollIndicator = document.querySelector('.scroll-indicator');
    scrollIndicator.style.opacity = scrollY > 100 ? '0' : '0.8';
});

document.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const button = e.target.querySelector('.cta-button');
    const originalText = button.textContent;
    
    button.textContent = 'Sending...';
    button.style.transform = 'scale(0.98)';
    
    setTimeout(() => {
        button.textContent = 'Message Sent!';
        button.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = 'linear-gradient(135deg, #00d4ff, #6366f1)';
            button.style.transform = 'scale(1)';
            e.target.reset();
        }, 2000);
    }, 1000);
});

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(section);
    });
    
    const skillCards = document.querySelectorAll('.skill-card');
    skillCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        observer.observe(card);
    });
    
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = `opacity 0.8s ease ${index * 0.2}s, transform 0.8s ease ${index * 0.2}s`;
        observer.observe(card);
    });
});

window.addEventListener('load', init);

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        renderer.setAnimationLoop(null);
    } else {
        renderer.setAnimationLoop(animate);
    }
});