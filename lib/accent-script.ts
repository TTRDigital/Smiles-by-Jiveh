/**
 * Heading accents without splitting the heading's text: each `[data-accent-from]` heading is one plain text node,
 * and the characters from that offset on are coloured with the CSS Custom Highlight API (`::highlight(accent)` in
 * globals.css; beige on teal grounds). Screen readers, search engines and copy-paste get the heading exactly as
 * written. Browsers without the API show the heading in one colour. Re-runs when the page changes (client navigation).
 */
export const accentScript = `(function(){if(!(window.CSS&&CSS.highlights&&window.Highlight))return;var raf=0;function run(){raf=0;var L=[],D=[];var hs=document.querySelectorAll("[data-accent-from]");for(var k=0;k<hs.length;k++){var h=hs[k],n=h.firstChild,i=+h.getAttribute("data-accent-from");if(!n||n.nodeType!==3||!(i>0&&i<n.length))continue;var r=new Range();r.setStart(n,i);r.setEnd(n,n.length);(h.closest(".on-dark")?D:L).push(r)}CSS.highlights.set("accent",new Highlight(...L));CSS.highlights.set("accent-dark",new Highlight(...D))}run();new MutationObserver(function(){if(!raf)raf=requestAnimationFrame(run)}).observe(document.body,{childList:true,subtree:true})})();`;
