/** Remembers, until the tab closes, that this device was too slow for the 3D letters. */
export const SLOW_KEY = 'ieee-glec-3d';

/**
 * Runs in <head>, before the first paint, and marks devices that should not try the 3D letters.
 * Both numbers must be small, because iPhones report few cores and Safari does not report
 * memory at all.
 */
export const SCENE_SUPPORT_SCRIPT = `(function(){var slow=false;try{slow=sessionStorage.getItem('${SLOW_KEY}')==='slow';}catch(e){}var weak=navigator.hardwareConcurrency<=4&&navigator.deviceMemory<=4;if(slow||weak||!window.WebGLRenderingContext){document.documentElement.setAttribute('data-scenes','static');}})();`;
