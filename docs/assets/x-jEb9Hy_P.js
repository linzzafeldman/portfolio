import{r as c,j as e,l as f}from"./globals-5ZIUj1QT.js";const b=[{id:"about",label:"About",href:"/about"},{id:"projects",label:"Projects",href:"/projects"},{id:"exhibitions",label:"Exhibitions",href:"/exhibitions"},{id:"contact",label:"Contact",href:"/contact"}];function N({currentPage:t,links:s=b,homeHref:a="/",brandLabel:r="OLGA FELDMAN",endLink:l}){const[n,d]=c.useState(!1),i=()=>d(!1);c.useEffect(()=>{if(!n)return;const o=matchMedia("(min-width: 64em)"),u=x=>{x.key==="Escape"&&i()};return o.addEventListener("change",i),window.addEventListener("keydown",u),()=>{o.removeEventListener("change",i),window.removeEventListener("keydown",u)}},[n]);const m=e.jsxs(e.Fragment,{children:[s.map(o=>e.jsx("li",{children:e.jsx("a",{href:o.href,onClick:i,"aria-current":t===o.id?"page":void 0,className:t===o.id?"type-menu opacity-100":"type-menu opacity-40",children:o.label})},o.id)),l&&e.jsx("li",{children:l})]});return e.jsxs("nav",{className:"fixed top-0 left-0 right-0 border-b border-black/10 nav-glass",style:{zIndex:9999},children:[e.jsxs("div",{className:"site-frame site-nav-row",children:[e.jsxs("a",{href:a,className:"type-menu flex items-center gap-3",children:[e.jsx("img",{src:f,alt:"",className:"w-[30px] h-[30px] logo-svg"})," ",r]}),e.jsx("ul",{className:"site-nav-links",children:m}),e.jsxs("button",{className:"site-nav-toggle",onClick:()=>d(!0),"aria-label":"Open menu","aria-expanded":n,children:[e.jsx("span",{}),e.jsx("span",{}),e.jsx("span",{})]})]}),n&&e.jsxs("div",{className:"mobile-menu-overlay",children:[e.jsx("div",{className:"flex justify-center p-8",children:e.jsx("button",{"aria-label":"Close menu",onClick:i,autoFocus:!0,children:"×"})}),e.jsx("ul",{className:"mobile-menu-stack",children:m})]})]})}/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),v=t=>t.replace(/^([A-Z])|[\s-_]+(\w)/g,(s,a,r)=>r?r.toUpperCase():a.toLowerCase()),h=t=>{const s=v(t);return s.charAt(0).toUpperCase()+s.slice(1)},p=(...t)=>t.filter((s,a,r)=>!!s&&s.trim()!==""&&r.indexOf(s)===a).join(" ").trim();/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var w={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=c.forwardRef(({color:t="currentColor",size:s=24,strokeWidth:a=2,absoluteStrokeWidth:r,className:l="",children:n,iconNode:d,...i},m)=>c.createElement("svg",{ref:m,...w,width:s,height:s,stroke:t,strokeWidth:r?Number(a)*24/Number(s):a,className:p("lucide",l),...i},[...d.map(([o,u])=>c.createElement(o,u)),...Array.isArray(n)?n:[n]]));/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C=(t,s)=>{const a=c.forwardRef(({className:r,...l},n)=>c.createElement(k,{ref:n,iconNode:s,className:p(`lucide-${j(h(t))}`,`lucide-${t}`,r),...l}));return a.displayName=h(t),a};/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],E=C("x",g);export{N,E as X,C as c};
