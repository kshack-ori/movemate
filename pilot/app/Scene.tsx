export function Scene(){
return <svg viewBox="0 0 610 500" className="scene" aria-label="A Bengaluru metro train passes a neighbourhood café and park" role="img">
<defs>
<pattern id="window" width="19" height="24" patternUnits="userSpaceOnUse"><path d="M4 4h9v13H4z" fill="#fdf3dc"/></pattern>
<pattern id="train" width="52" height="38" patternUnits="userSpaceOnUse"><rect x="2" y="4" width="43" height="26" rx="5" fill="#224f43"/><path d="M31 4L11 30h10L41 4" fill="#447260"/></pattern>
<g id="tree"><ellipse cx="0" cy="-66" rx="32" ry="63" fill="currentColor"/><path d="M0 8v-99m0 44l15-19M0-29l-16-20" fill="none" stroke="#193e33" strokeWidth="5" strokeLinecap="round"/></g>
<clipPath id="arch"><path d="M25 482V282a280 267 0 0 1 560 0v200z"/></clipPath>
</defs>
<g clipPath="url(#arch)">
<path fill="#d8e8d5" d="M0 0h610v500H0z"/>
<circle cx="388" cy="160" r="91" fill="#f8b354"/>
<path fill="#fff9e9" d="M77 150q2-23 30-22a38 38 0 0 1 70 2q26-4 32 20ZM365 100q0-11 22-11a24 24 0 0 1 47 0q18 0 18 11Z"/>
<path fill="none" stroke="#235640" strokeWidth="3" strokeLinecap="round" d="M254 75q9-2 15 9 4-11 14-10m-62 21q9-2 15 9 4-11 14-10"/>
<path fill="#9ebfa7" d="M0 260h60v-83h42v41h48v-52h28v-15h16v15h23v57h40v-79h23v-19h15v19h27v50h62v-55h60v87h28v-53h53v-34h40v196H0Z"/>
<path fill="#6e997d" d="M80 296V191h58v105h86V179h58v113h169V154h54v138h33V173h72v167H0Z"/>
<path fill="url(#window)" d="M82 202h50v82H82zm146-12h52v109h-52zm227-25h47v100h-47z"/>
<path fill="#efcc91" d="M289 306V202h27v-16h20v-22h50v22h21v16h28v110z"/>
<path fill="#b95f3e" d="M331 164q1-27 30-38 29 11 30 38zm-18 25h96v8h-96zm-29 14h155v7H284z"/>
{[301,325,349,373,397].map(x=><path key={x} fill="#315b46" d={'M'+x+' 248v-22a8 8 0 0 1 16 0v22z'}/>)}
<path d="M0 326H620M75 326v90m178-90v90m215-90v90" stroke="#365f50" strokeWidth="16"/>
<path fill="#f9f6ea" d="M4 316v-62h407q46 0 72 62z"/><path fill="url(#train)" d="M4 264h403v31H4Z"/>
<path fill="#215144" d="M418 261q30 6 45 34h-45z"/><path stroke="#398467" strokeWidth="10" d="M0 307h478"/>
<path fill="#96bd7e" d="M0 380q160-65 300-8t320-24v160H0z"/>
<use href="#tree" x="76" y="397" color="#356749"/><use href="#tree" x="136" y="405" color="#709e53"/><use href="#tree" x="534" y="375" color="#235840"/>
<path fill="#5a895b" d="M0 413q118-53 270-6t340-29v130H0Z"/>
<path fill="#f6e1b6" d="M83 492q96-85 308-78-142 30-168 78z"/>
<path fill="#f6cd93" d="M346 458V347h158v111z"/><path fill="#244e3e" d="M362 458v-69h38v69zm54-67h71v42h-71z"/>
<path d="M337 376l10-32h158l14 32z" fill="#fff4d9"/>{[0,1,2,3,4].map(i=><path key={i} fill="#cf683d" d={'M'+(337+36*i)+' 376l'+(10-4*i)+'-32h17l'+(4*i-7)+' 32q-9 13-20 0'}/>)}
<use href="#tree" x="545" y="466" color="#699b54"/>
<path d="M0 472q58-63 113 0 50-37 88 14h118q15-48 65-17 30-52 77-14 52-32 83 4 36-38 81-7v56H0Z" fill="#214d37"/>
</g>
<path d="M142 265Q84 197 84 163a58 58 0 0 1 116 0q0 34-58 102Z" fill="#e27649" stroke="#fff7e6" strokeWidth="6"/><circle cx="142" cy="163" r="21" fill="#fff7e6"/>
</svg>}
