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

    // 3. Interactive Buttery Smooth 3D tilt effect on main card
    const mainCard = document.querySelector('.main-card');
    if (mainCard) {
        const tiltWrapper = mainCard.parentElement; // Stable hit-area wrapper
        tiltWrapper.style.perspective = '1000px';

        let currentX = 0;
        let currentY = 0;
        let targetX = 0;
        let targetY = 0;
        const easing = 0.08;

        // The continuous render loop: handles both moving to mouse and returning to flat
        const renderTilt = () => {
            currentX += (targetX - currentX) * easing;
            currentY += (targetY - currentY) * easing;

            // Only update transform if there is rotation, else set exact 0s to prevent blur
            if (Math.abs(currentX) > 0.01 || Math.abs(currentY) > 0.01) {
                mainCard.style.transform = `perspective(1000px) rotateX(${currentX}deg) rotateY(${currentY}deg) scale3d(1.02, 1.02, 1.02)`;
            } else if (targetX === 0 && targetY === 0) {
                mainCard.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
                currentX = 0; currentY = 0;
            }

            requestAnimationFrame(renderTilt);
        };

        renderTilt();

        tiltWrapper.addEventListener('mousemove', (e) => {
            if (window.innerWidth > 1024) {
                const rect = tiltWrapper.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                // Calculate target rotation (-15 to 15 degrees max)
                targetX = ((y - centerY) / centerY) * -15;
                targetY = ((x - centerX) / centerX) * 15;
            }
        });

        tiltWrapper.addEventListener('mouseleave', () => {
            if (window.innerWidth > 1024) {
                // Let the math handle the smooth return! No CSS transitions needed
                targetX = 0;
                targetY = 0;
            }
        });

        // Reset on window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth <= 1024) {
                mainCard.style.transform = 'none';
                targetX = 0; targetY = 0;
                currentX = 0; currentY = 0;
            }
        });
    }

    // 4. Dynamic blob cursor follower (subtle glowing effect)
    // Only add on non-touch devices
    if (window.matchMedia("(pointer: fine)").matches) {
        const cursorBlob = document.createElement('div');
        cursorBlob.classList.add('blob-bg');
        cursorBlob.style.animation = 'none';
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

// ====== V2 Interactions ======

// FAQ Accordion Logic
document.addEventListener('DOMContentLoaded', () => {
    const accordionItems = document.querySelectorAll('.accordion-item');

    accordionItems.forEach(item => {
        const header = item.querySelector('.accordion-header');

        header.addEventListener('click', () => {
            // Check if current is active
            const isActive = item.classList.contains('active');

            // Close all first
            accordionItems.forEach(acc => acc.classList.remove('active'));

            // Toggle current
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

    // Make smooth scroll for local links slightly offset to account for navbar
    document.querySelectorAll('.footer-links a[href^="#"], .nav-links a[href^="#"], .hero-cta a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
                // close mobile menu if open
                navLinks.classList.remove('active');
                hamburger.classList.remove('active');
            }
        });
    });
});
