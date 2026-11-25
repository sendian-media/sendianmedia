import {defineConfig} from 'astro/config';
export default defineConfig({site:'https://sendianmedia.com',output:'static',trailingSlash:'always',build:{format:'directory'},outDir:'./dist-astro'});
