(() => {
    const root = document.documentElement;

    const toggle = document.querySelector(".theme-toggle");
    if (toggle) {
        const systemDark = matchMedia("(prefers-color-scheme: dark)");
        const currentTheme = () => root.dataset.theme || (systemDark.matches ? "dark" : "light");

        const syncToggle = () => {
            const next = currentTheme() === "dark" ? "light" : "dark";
            toggle.dataset.next = next;
            toggle.setAttribute("aria-label", `Switch to ${next} theme`);
        };

        toggle.addEventListener("click", () => {
            root.dataset.theme = currentTheme() === "dark" ? "light" : "dark";
            try {
                localStorage.setItem("theme", root.dataset.theme);
            } catch (err) {}
            syncToggle();
        });
        systemDark.addEventListener("change", syncToggle);
        syncToggle();
        toggle.hidden = false;
    }

    const bar = document.querySelector(".sections");
    const masthead = document.querySelector(".masthead");
    if (bar && masthead) {
        const items = [...bar.querySelectorAll("a:not(.sections-name)")]
            .map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
            .filter((item) => item.section);
        let held = null;

        const inView = () => {
            if (held) return held;
            // The deciding line slides from near the top of the window to its bottom over the last half screen of scrolling,
            // so the short sections at the end of the page are marked too.
            const left = root.scrollHeight - innerHeight - scrollY;
            const line = innerHeight * (0.3 + 0.7 * Math.max(0, 1 - left / (innerHeight / 2)));
            let found = null;
            for (const item of items) if (item.section.getBoundingClientRect().top <= line) found = item;
            return found;
        };

        const update = () => {
            bar.toggleAttribute("data-past-masthead", masthead.getBoundingClientRect().bottom <= 0);
            const current = inView();
            for (const item of items) {
                if (item === current) item.link.setAttribute("aria-current", "true");
                else item.link.removeAttribute("aria-current");
            }
        };

        let queued = false;
        const queue = () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => {
                queued = false;
                update();
            });
        };

        // A clicked section stays marked even when the page ends before that section reaches the top; the visitor's own scrolling releases it.
        for (const item of items) {
            item.link.addEventListener("click", () => {
                held = item;
                queue();
            });
        }
        for (const type of ["wheel", "touchstart", "mousedown", "keydown"]) {
            addEventListener(type, () => {
                if (!held) return;
                held = null;
                queue();
            }, { passive: true });
        }

        addEventListener("scroll", queue, { passive: true });
        addEventListener("resize", queue);
        update();
    }
})();
