/**
 * The kids' corner is a lock: once a child is in it, only its Exit button
 * leaves. The browser's Back is held there (KidsClient), and while the flag
 * below is set, opening any other page of the site (a link, a bookmark, the
 * installed app) lands back in /kids/ — kidsInitScript does that in the page
 * head, before anything else is drawn.
 */
export const KIDS_FLAG = 'araben-kids';
// The page to go back to on Exit.
export const KIDS_FROM = 'araben-kids-from';

export const kidsInitScript = `
(function(){try{
  var p=location.pathname, top=p.split('/')[1];
  if(localStorage.getItem('${KIDS_FLAG}')==='1' && top!=='kids' && top!=='admin'){
    sessionStorage.setItem('${KIDS_FROM}', p + location.search);
    location.replace('/kids/');
  }
}catch(e){}})();
`;

/** Called by the links into the corner, before navigating. */
export function rememberKidsFrom(path: string) {
  try {
    sessionStorage.setItem(KIDS_FROM, path);
    sessionStorage.setItem(KIDS_FROM + '-inapp', '1');
  } catch {}
}
