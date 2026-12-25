// GitHub Pages lets the browser keep every file for ten minutes, each on its own clock: right
// after a publication a new module could meet an old one. In the published copy every file asks
// for the others with the version they were published with, so they are all new or all old.
const URLS=/(['"`])(\.\.?\/[^'"`\s?]+\.(?:mjs|css|json|svg|bin))\1/g;
export const versionUrls=(text,version)=>text.replace(URLS,(_,quote,url)=>`${quote}${url}?v=${version}${quote}`);
