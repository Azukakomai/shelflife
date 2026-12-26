export interface MorphRect {
    left: number;
    top: number;
    width: number;
    height: number;
    at: number;
}

const STORAGE_KEY = 'shelflife:auth-morph';
const MAX_AGE_MS = 12_000;

let activeMorphCache: MorphRect | null = null;
let cacheClearTimer: number | null = null;

export function captureAuthMorph(element: HTMLElement | null): void {
    if (typeof window === 'undefined' || !element) {
        return;
    }

    const rect = element.getBoundingClientRect();
    const payload: MorphRect = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        at: Date.now(),
    };

    try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
        // Ignore storage quota or privacy-mode errors.
    }
}

export function clearAuthMorph(): void {
    if (typeof window === 'undefined') {
        return;
    }

    activeMorphCache = null;

    try {
        window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
        // Ignore storage errors.
    }
}

export function consumeAuthMorph(): MorphRect | null {
    if (typeof window === 'undefined') {
        return null;
    }

    if (
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
        clearAuthMorph();
        return null;
    }

    if (activeMorphCache) {
        return activeMorphCache;
    }

    try {
        const raw = window.sessionStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return null;
        }

        window.sessionStorage.removeItem(STORAGE_KEY);
        const parsed = JSON.parse(raw) as MorphRect;

        if (!parsed || Date.now() - parsed.at > MAX_AGE_MS) {
            return null;
        }

        activeMorphCache = parsed;

        if (cacheClearTimer !== null) {
            window.clearTimeout(cacheClearTimer);
        }

        cacheClearTimer = window.setTimeout(() => {
            activeMorphCache = null;
            cacheClearTimer = null;
        }, 1200);

        return parsed;
    } catch {
        return null;
    }
}
