var prod = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.PROD;

export let BYPASS = prod ? false : (function(){ try { return JSON.parse(localStorage.getItem('webdev_bypass') || 'false'); } catch(e){ return false; } })();

export function setBypass(val) { BYPASS = val; }

export function saveBypass(){ if (!prod) localStorage.setItem('webdev_bypass', JSON.stringify(BYPASS)); }
