export type SideBar = 'menu' | 'rail';

/** Where the browser remembers a bar choice: menu stores `off` when hidden; rail stores `on` when shown. */
export const SIDE_BAR_KEYS: Record<SideBar, string> = {
  menu: 'ieee-glec-menu',
  rail: 'ieee-glec-rail',
};

/** Runs in <head>, before the first paint, so neither bar flashes on load. */
export const SIDE_BARS_SCRIPT = `(function(){try{var k=${JSON.stringify(SIDE_BAR_KEYS)};var r=document.documentElement;if(localStorage.getItem(k.menu)==='off')r.setAttribute('data-menu','off');if(localStorage.getItem(k.rail)==='on')r.setAttribute('data-rail','on');}catch(e){}})();`;
