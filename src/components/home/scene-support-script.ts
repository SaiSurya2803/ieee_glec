/** Remembers, until the tab closes, that this device was too slow for the 3D scenes. */
export const SLOW_KEY = 'ieee-glec-3d';

/**
 * Runs in <head>, before the first paint, and marks devices that should not try the 3D scenes.
 * Both numbers must be small, because iPhones report few cores and Safari does not report
 * memory at all.
 */
export const SCENE_SUPPORT_SCRIPT = `(function(){var slow=false;try{slow=sessionStorage.getItem('${SLOW_KEY}')==='slow';}catch(e){}var weak=navigator.hardwareConcurrency<=4&&navigator.deviceMemory<=4;if(slow||weak||!window.WebGLRenderingContext){document.documentElement.setAttribute('data-scenes','static');}})();`;

/**
 * Fetches the picture of the globe at once on the home page, where it is the largest thing on the
 * screen. Runs after the theme is known, because each theme has its own picture.
 */
export const GLOBE_PRELOAD_SCRIPT = `(function(){if(location.pathname!=='/')return;var l=document.createElement('link');l.rel='preload';l.as='image';l.fetchPriority='high';l.href='/images/globe/'+(document.documentElement.getAttribute('data-theme')==='light'?'light':'dark')+'.webp';document.head.appendChild(l);})();`;
