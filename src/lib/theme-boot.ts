export const THEME_KEY = "internlink.theme";

/** Runs before the page paints (inlined in <head>) so there is no flash of the wrong theme. */
export const themeBootScript = `(function(){try{var p=localStorage.getItem("${THEME_KEY}");var d=p==="dark"||(p!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.dataset.theme=d?"dark":"light";r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
