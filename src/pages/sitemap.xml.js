import {prepare,sitemap} from '../lib/build.mjs';export const GET=async()=>{const {c,routes}=await prepare();return new Response(sitemap(c,routes),{headers:{'content-type':'application/xml'}});};
