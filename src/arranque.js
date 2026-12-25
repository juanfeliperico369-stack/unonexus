/* NEXUS CAOS — Arranque: se ejecuta de último, con todos los módulos cargados. */
(function () { 'use strict'; const f = window.NexusUI.arrancar; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f(); })();
