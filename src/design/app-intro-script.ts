/**
 * Decides, before the first paint (inline script), whether the short logo intro plays: once per browser session
 * (the installed app starts a new session each time it is opened from closed), and never under reduced motion.
 * Sets data-intro on <html>; the CSS for .app-intro shows the overlay only then. Without the script, or without
 * storage, there is no intro.
 */
export const INTRO_KEY = "arnaq-intro";

export const introScript = `(function(){try{if(!sessionStorage.getItem("${INTRO_KEY}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-intro","1")}catch(e){}})();`;
