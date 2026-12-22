import{c,j as r}from"./index-BX0D1xV6.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=c("EyeOff",[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",key:"ct8e1f"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242",key:"151rxh"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",key:"13bj9a"}],["path",{d:"m2 2 20 20",key:"1ooewy"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o=c("Eye",[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=c("Lock",[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2",key:"1w4ew1"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4",key:"fwvmzm"}]]),i=t=>{const s={minLength:t.length>=8,hasUpper:/[A-Z]/.test(t),hasLower:/[a-z]/.test(t),hasNumber:/\d/.test(t),hasSpecial:/[^A-Za-z0-9]/.test(t)};let a=0;t.length>=6&&(a+=1),s.minLength&&(a+=1),s.hasUpper&&s.hasLower&&(a+=1),s.hasNumber&&(a+=1),s.hasSpecial&&(a+=1),a=Math.min(4,a);const e=["Very weak","Weak","Fair","Good","Strong"],l=["bg-red-500","bg-orange-500","bg-amber-500","bg-blue-500","bg-emerald-500"];return{score:a,label:t?e[a]:"Enter a password",color:t?l[a]:"bg-gray-700",requirements:s}},d=({password:t,showRequirements:s=!0,className:a=""})=>{const e=i(t),l=e.score/4*100;return r.jsxs("div",{className:`space-y-2 ${a}`,"aria-live":"polite",children:[r.jsxs("div",{className:"flex items-center justify-between text-[11px]",children:[r.jsx("span",{className:"text-gray-400",children:"Password strength"}),r.jsx("span",{className:`font-semibold ${e.score>=4?"text-emerald-400":e.score>=3?"text-blue-400":e.score>=2?"text-amber-400":"text-red-400"}`,children:e.label})]}),r.jsx("div",{className:"h-1.5 w-full rounded-full bg-gray-800 overflow-hidden",role:"progressbar","aria-valuenow":e.score,"aria-valuemin":0,"aria-valuemax":4,"aria-label":"Password strength",children:r.jsx("div",{className:`h-full ${e.color} transition-all duration-300`,style:{width:`${l}%`}})}),s&&r.jsxs("ul",{className:"grid grid-cols-2 gap-1 text-[10px] text-gray-400",children:[r.jsx("li",{className:e.requirements.minLength?"text-emerald-400":"",children:"• At least 8 characters"}),r.jsx("li",{className:e.requirements.hasUpper?"text-emerald-400":"",children:"• Uppercase letter"}),r.jsx("li",{className:e.requirements.hasLower?"text-emerald-400":"",children:"• Lowercase letter"}),r.jsx("li",{className:e.requirements.hasNumber?"text-emerald-400":"",children:"• Number"}),r.jsx("li",{className:e.requirements.hasSpecial?"text-emerald-400":"",children:"• Special character"})]})]})};export{h as E,m as L,d as P,o as a};
