(function () {
    function isFullscreenNow() {
        return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    }

    function updateLayoutState() {
        const active = isFullscreenNow();
        document.documentElement.classList.toggle('pc-fullscreen-mode', active);
        document.body.classList.toggle('pc-wide-layout', active || window.innerWidth >= 900);

        const btn = document.getElementById('pcFullscreenBtn');
        const icon = document.getElementById('pcFsIcon');
        const text = document.getElementById('pcFsText');
        if (!btn || !icon || !text) return;

        btn.classList.toggle('is-active', active);
        icon.textContent = active ? '🗗' : '⛶';
        text.textContent = active ? 'EXIT' : 'FULL';
        btn.title = active ? 'Выйти из полного экрана (F / Esc)' : 'На весь экран (F)';
    }

    async function togglePcFullscreen() {
        try {
            if (!isFullscreenNow()) {
                const root = document.documentElement;
                if (root.requestFullscreen) {
                    await root.requestFullscreen();
                } else if (root.webkitRequestFullscreen) {
                    root.webkitRequestFullscreen();
                } else if (window.Telegram && window.Telegram.WebApp && typeof window.Telegram.WebApp.requestFullscreen === 'function') {
                    window.Telegram.WebApp.requestFullscreen();
                }
            } else {
                if (document.exitFullscreen) {
                    await document.exitFullscreen();
                } else if (document.webkitExitFullscreen) {
                    document.webkitExitFullscreen();
                } else if (window.Telegram && window.Telegram.WebApp && typeof window.Telegram.WebApp.exitFullscreen === 'function') {
                    window.Telegram.WebApp.exitFullscreen();
                }
            }
        } catch (err) {
            updateLayoutState();
        }
    }

    function mountFullscreenButton() {
        if (document.getElementById('pcFullscreenBtn')) return;
        const hud = document.querySelector('.top-hud');
        if (!hud) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'pcFullscreenBtn';
        btn.className = 'pc-fs-btn';
        btn.innerHTML = '<span id="pcFsIcon">⛶</span><span id="pcFsText">FULL</span>';
        btn.addEventListener('click', togglePcFullscreen);

        const balanceBox = hud.querySelector('.balance-box');
        if (balanceBox) {
            hud.insertBefore(btn, balanceBox);
        } else {
            hud.appendChild(btn);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountFullscreenButton();
        updateLayoutState();
    });

    window.addEventListener('resize', updateLayoutState);
    document.addEventListener('fullscreenchange', updateLayoutState);
    document.addEventListener('webkitfullscreenchange', updateLayoutState);

    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') {
            e.preventDefault();
            togglePcFullscreen();
        }
    });
})();
