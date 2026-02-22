document.addEventListener('DOMContentLoaded', () => {
    // 1. Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            
            // Animate hamburger lines
            const lines = hamburger.querySelectorAll('.line');
            if (navLinks.classList.contains('active')) {
                lines[0].style.transform = 'translateY(8px) rotate(45deg)';
                lines[1].style.opacity = '0';
                lines[2].style.transform = 'translateY(-8px) rotate(-45deg)';
            } else {
                lines[0].style.transform = 'none';
                lines[1].style.opacity = '1';
                lines[2].style.transform = 'none';
            }
        });
    }

    // 2. Intersection Observer for scroll animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const delay = element.getAttribute('data-delay') || 0;
                
                setTimeout(() => {
                    element.classList.add('is-visible');
                    
                    // Trigger SVG animation when stats become visible
                    if (element.querySelector('.circle')) {
                        element.querySelector('.circle').style.animation = 'progress 2s ease-out forwards';
                    }
                }, delay);
                
                obs.unobserve(element);
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('[data-animate]');
    animatedElements.forEach(el => observer.observe(el));

    // 3. Interactive 3D tilt effect on main card
    const mainCard = document.querySelector('.main-card');
    if (mainCard) {
        document.addEventListener('mousemove', (e) => {
            // Only apply effect on larger screens
            if (window.innerWidth > 1024) {
                const xAxis = (window.innerWidth / 2 - e.pageX) / 40;
                const yAxis = (window.innerHeight / 2 - e.pageY) / 40;
                mainCard.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
            }
        });

        // Reset on window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth <= 1024) {
                mainCard.style.transform = 'none';
            }
        });
    }

    // 4. Dynamic blob cursor follower (subtle glowing effect)
    // Only add on non-touch devices
    if(window.matchMedia("(pointer: fine)").matches) {
        const cursorBlob = document.createElement('div');
        cursorBlob.classList.add('blob-bg');
        cursorBlob.style.width = '400px';
        cursorBlob.style.height = '400px';
        cursorBlob.style.background = 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, rgba(139, 92, 246, 0) 70%)';
        cursorBlob.style.filter = 'blur(60px)';
        cursorBlob.style.pointerEvents = 'none';
        cursorBlob.style.position = 'fixed';
        cursorBlob.style.zIndex = '0';
        cursorBlob.style.top = '0';
        cursorBlob.style.left = '0';
        cursorBlob.style.transform = 'translate(-50%, -50%)';
        cursorBlob.style.transition = 'width 0.3s, height 0.3s';
        document.body.appendChild(cursorBlob);

        let currentX = window.innerWidth / 2;
        let currentY = window.innerHeight / 2;
        let targetX = currentX;
        let targetY = currentY;

        document.addEventListener('mousemove', (e) => {
            targetX = e.clientX;
            targetY = e.clientY;
        });

        // Smooth follow animation loop
        function updateCursor() {
            // Ease towards target
            currentX += (targetX - currentX) * 0.1;
            currentY += (targetY - currentY) * 0.1;
            
            cursorBlob.style.left = `${currentX}px`;
            cursorBlob.style.top = `${currentY}px`;
            
            requestAnimationFrame(updateCursor);
        }
        updateCursor();

        // Enlarge on clickable elements
        const clickables = document.querySelectorAll('a, button, .feature-card, .main-card');
        clickables.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorBlob.style.width = '600px';
                cursorBlob.style.height = '600px';
                cursorBlob.style.background = 'radial-gradient(circle, rgba(217, 70, 239, 0.15) 0%, rgba(217, 70, 239, 0) 70%)';
            });
            el.addEventListener('mouseleave', () => {
                cursorBlob.style.width = '400px';
                cursorBlob.style.height = '400px';
                cursorBlob.style.background = 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, rgba(139, 92, 246, 0) 70%)';
            });
        });
    }
});
