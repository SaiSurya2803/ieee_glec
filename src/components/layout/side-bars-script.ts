export type SideBar = 'menu' | 'rail';

/** Where the browser remembers a hidden bar. The value is `off`, or nothing while it is showing. */
export const SIDE_BAR_KEYS: Record<SideBar, string> = {
  menu: 'ieee-glec-menu',
  rail: 'ieee-glec-rail',
};

/** Runs in <head>, before the first paint, so that a hidden bar never shows for a moment. */
export const SIDE_BARS_SCRIPT = `(function(){try{var k=${JSON.stringify(SIDE_BAR_KEYS)};for(var n in k)if(localStorage.getItem(k[n])==='off')document.documentElement.setAttribute('data-'+n,'off');}catch(e){}})();`;
