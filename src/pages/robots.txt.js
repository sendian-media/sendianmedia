import {config} from '../lib/config.mjs';import {robots} from '../lib/build.mjs';export const GET=()=>new Response(robots(config()),{headers:{'content-type':'text/plain'}});
