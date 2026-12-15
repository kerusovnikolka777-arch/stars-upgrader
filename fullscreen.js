(function () {
    function getFullscreenElement() {
        return (
            document.fullscreenElement ||
            document.webkitFullscreenElement ||
            document.mozFullScreenElement ||
            document.msFullscreenElement ||
            null
        );
    }

    function syncState() {
        const active = Boolean(getFullscreenElement());
        document.documentElement.classList.toggle('is-real-fullscreen', active);

        const btn = document.getElementById('pcFullscreenBtn');
        const icon = document.getElementById('pcFsIcon');
        const text = document.getElementById('pcFsText');
        if (!btn || !icon || !text) return;

        btn.classList.toggle('is-active', active);
        icon.textContent = active ? '🗗' : '⛶';
        text.textContent = active ? 'EXIT' : 'FULL';
        btn.title = active ? 'Выйти из полного экрана (F / Esc)' : 'Открыть на весь экран (F)';
    }

    function enterFullscreen(el) {
        if (!el) return Promise.reject(new Error('No target'));
        const req =
            el.requestFullscreen ||
            el.webkitRequestFullscreen ||
            el.mozRequestFullScreen ||
            el.msRequestFullscreen;
        if (!req) return Promise.reject(new Error('Fullscreen API unsupported'));
        return Promise.resolve(req.call(el));
    }

    function exitFullscreen() {
        const exit =
            document.exitFullscreen ||
            document.webkitExitFullscreen ||
            document.mozCancelFullScreen ||
            document.msExitFullscreen;
        if (!exit) return Promise.resolve();
        return Promise.resolve(exit.call(document));
    }

    function toggleFullscreen() {
        if (getFullscreenElement()) {
            exitFullscreen().catch(() => syncState());
            return;
        }

        const targets = [document.documentElement, document.body];
        let chain = Promise.reject();
        targets.forEach((target) => {
            chain = chain.catch(() => enterFullscreen(target));
        });
        chain.catch(() => {
            if (
                window.Telegram &&
                window.Telegram.WebApp &&
                typeof window.Telegram.WebApp.requestFullscreen === 'function'
            ) {
                try {
                    window.Telegram.WebApp.requestFullscreen();
                } catch (_) {}
            }
            syncState();
        });
    }

    function mountButton() {
        if (document.getElementById('pcFullscreenBtn')) return;
        const hud = document.querySelector('.top-hud');
        if (!hud) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'pcFullscreenBtn';
        btn.className = 'pc-fs-btn';
        btn.innerHTML = '<span id="pcFsIcon">⛶</span><span id="pcFsText">FULL</span>';
        btn.addEventListener('click', toggleFullscreen);

        const balanceBox = hud.querySelector('.balance-box');
        if (balanceBox) {
            hud.insertBefore(btn, balanceBox);
        } else {
            hud.appendChild(btn);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        mountButton();
        syncState();
    });

    ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach(
        (evt) => document.addEventListener(evt, syncState)
    );

    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') {
            e.preventDefault();
            toggleFullscreen();
        }
    });
})();
