  function toggleMobileMenu() {
            const menu = document.getElementById('mobile-menu');
            if (menu.classList.contains('hidden')) {
                menu.classList.remove('hidden');
            } else {
                menu.classList.add('hidden');
            }
        }

        // --- 2. THEME MANAGER ---
        function setTheme(color) {
            document.documentElement.style.setProperty('--accent-color', color);
            if(particleMaterial) particleMaterial.color.set(color);
        }

        // --- 3. COPY TEXT ---
        function copyText(btn) {
            const text = btn.previousElementSibling.innerText;
            navigator.clipboard.writeText(text).then(() => {
                btn.innerHTML = '<i class="fa-solid fa-check text-green-400"></i>';
                setTimeout(() => btn.innerHTML = '<i class="fa-regular fa-copy"></i>', 2000);
            });
        }

        // --- 4. SEARCH FUNCTION ---
        const searchInput = document.getElementById('searchInput');
        const cards = document.querySelectorAll('main article');

        if(searchInput) {
            searchInput.addEventListener('keyup', function(event) {
                const searchTerm = event.target.value.toLowerCase();
                cards.forEach(card => {
                    const content = card.innerText.toLowerCase();
                    if (content.includes(searchTerm)) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        }

        // --- 5. THREE.JS BACKGROUND ---
        const container = document.getElementById('canvas-container');
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 3;

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // Particles
        const geometry = new THREE.BufferGeometry();
        const count = 10000;
        const positions = new Float32Array(count * 3);
        
        for(let i = 0; i < count * 3; i+=3) {
            const r = 2;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            positions[i] = r * Math.sin(phi) * Math.cos(theta);
            positions[i+1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i+2] = r * Math.cos(phi);
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        var particleMaterial = new THREE.PointsMaterial({
            size: 0.02,
            color: 0x06b6d4, 
            transparent: true,
            opacity: 0.8,
        });

        const particles = new THREE.Points(geometry, particleMaterial);
        scene.add(particles);

        // Animation Variables
        let mouseX = 0, mouseY = 0;
        document.addEventListener('mousemove', e => {
            mouseX = (e.clientX - window.innerWidth/2) * 0.001;
            mouseY = (e.clientY - window.innerHeight/2) * 0.001;
        });

        // --- FIXED ANIMATION LOOP ---
        function animate() {
            requestAnimationFrame(animate);
            
            // 1. Auto Rotation (Constant spin on Y)
            particles.rotation.y += 0.002;

            // 2. Mouse Interaction (Only tilts X and Z)
            // This way they don't fight the auto-rotation on Y
            particles.rotation.x += (mouseY - particles.rotation.x) * 0.05;
            particles.rotation.z += (mouseX - particles.rotation.z) * 0.05;

            renderer.render(scene, camera);
        }
        animate();

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });