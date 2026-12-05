import{r as i,j as e,l as v}from"./globals-UP3ybxc_.js";/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),k=t=>t.replace(/^([A-Z])|[\s-_]+(\w)/g,(s,a,o)=>o?o.toUpperCase():a.toLowerCase()),j=t=>{const s=k(t);return s.charAt(0).toUpperCase()+s.slice(1)},g=(...t)=>t.filter((s,a,o)=>!!s&&s.trim()!==""&&o.indexOf(s)===a).join(" ").trim();/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var N={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w=i.forwardRef(({color:t="currentColor",size:s=24,strokeWidth:a=2,absoluteStrokeWidth:o,className:c="",children:r,iconNode:l,...x},h)=>i.createElement("svg",{ref:h,...N,width:s,height:s,stroke:t,strokeWidth:o?Number(a)*24/Number(s):a,className:g("lucide",c),...x},[...l.map(([d,u])=>i.createElement(d,u)),...Array.isArray(r)?r:[r]]));/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=(t,s)=>{const a=i.forwardRef(({className:o,...c},r)=>i.createElement(w,{ref:r,iconNode:s,className:g(`lucide-${C(j(t))}`,`lucide-${t}`,o),...c}));return a.displayName=j(t),a};/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=[["path",{d:"m6 9 6 6 6-6",key:"qrunsl"}]],E=p("chevron-down",y);/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L=[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]],R=p("chevron-left",L);/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A=[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]],O=p("chevron-right",A);/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],F=p("x",_),$=[{id:"about",label:"About",href:"/about"},{id:"projects",label:"Projects",href:"/projects"},{id:"exhibitions",label:"Exhibitions",href:"/exhibitions"},{id:"contact",label:"Contact",href:"/contact"}];function M({label:t,link:s,children:a}){const[o,c]=i.useState(!1),r=i.useId();return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"mobile-menu-heading",children:[s,e.jsx("button",{type:"button",className:"mobile-menu-expand","aria-label":t+" submenu","aria-expanded":o,"aria-controls":r,onClick:()=>c(l=>!l),children:e.jsx(E,{size:20,"aria-hidden":"true"})})]}),e.jsx("ul",{id:r,className:"mobile-menu-details",hidden:!o,children:a})]})}function S({currentPage:t,links:s=$,mobileSections:a,homeHref:o="/",brandLabel:c="OLGA FELDMAN",endLink:r}){const[l,x]=i.useState(!1),h=i.useRef(null),d=()=>h.current?.close();i.useEffect(()=>{if(!l)return;const n=matchMedia("(min-width: 64em)");return n.addEventListener("change",d),()=>n.removeEventListener("change",d)},[l]);const u=n=>e.jsx("a",{href:n.href,"aria-current":t===n.id?"page":void 0,className:t===n.id?"type-menu opacity-100":"type-menu opacity-40",children:n.label}),b=n=>e.jsxs(e.Fragment,{children:[s.map(m=>e.jsx("li",{children:n?.[m.id]?.length?e.jsx(M,{label:m.label,link:u(m),children:n[m.id].map(f=>e.jsx("li",{children:u(f)},f.id))}):u(m)},m.id)),r&&e.jsx("li",{children:r})]});return e.jsxs("nav",{className:"fixed top-0 left-0 right-0 border-b border-black/10 nav-glass",style:{zIndex:9999},children:[e.jsxs("div",{className:"site-frame site-nav-row",children:[e.jsxs("a",{href:o,className:"type-menu flex items-center gap-3",children:[e.jsx("img",{src:v,alt:"",className:"w-[30px] h-[30px] logo-svg"})," ",c]}),e.jsx("ul",{className:"site-nav-links",children:b()}),e.jsxs("button",{className:"site-nav-toggle",onClick:()=>{h.current?.showModal(),x(!0)},"aria-label":"Open menu","aria-haspopup":"dialog","aria-expanded":l,children:[e.jsx("span",{}),e.jsx("span",{}),e.jsx("span",{})]})]}),e.jsxs("dialog",{ref:h,className:"mobile-menu-overlay","aria-label":"Menu",onClose:n=>x(n.currentTarget.open),children:[e.jsx("button",{className:"mobile-menu-close","aria-label":"Close menu",onClick:d,children:"×"}),l&&e.jsx("ul",{className:"mobile-menu-stack",onClick:n=>{n.target instanceof Element&&n.target.closest("a")&&d()},children:b(a)})]})]})}export{R as C,S as N,F as X,O as a};
