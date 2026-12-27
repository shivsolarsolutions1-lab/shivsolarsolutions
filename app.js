(() => {
'use strict';
const $=id=>document.getElementById(id), slider=$('explode'),journey=$('journey'),sticky=journey.querySelector('.sticky'),phases=[$('phase0'),$('phase1'),$('phase2')],prefReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let current=0,manual=false,lastScroll=-1,queued=false;
function clamp(x){return Math.max(0,Math.min(1,x))}
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
function changeModel(n){n=clamp(n);slider.value=Math.round(n*100);window.solarScene?.setExplode(n);slider.setAttribute('aria-valuetext',Math.round(n*100)+'% separated')}
function updateScroll(){queued=false;const rect=journey.getBoundingClientRect(),p=clamp((parseFloat(getComputedStyle(sticky).top)-rect.top)/Math.max(1,journey.offsetHeight-sticky.offsetHeight));const n=p<.22?0:p<.60?1:p<.80?1-smooth((p-.60)/.20):0;
const sep=p<.22?smooth((p-.03)/.20):n;if(Math.abs(scrollY-lastScroll)>3){manual=false;lastScroll=scrollY}
const phase=p<.24?0:p<.76?1:2;
if(phase!==current){phases[current].classList.remove('is-active');phases[current].setAttribute('aria-hidden','true');phases[phase].classList.add('is-active');phases[phase].setAttribute('aria-hidden','false');$('phaseCount').textContent='0'+(phase+1)+' / 03';current=phase}
$('scrollbar').style.width=(p*100)+'%';if(!manual)changeModel(prefReduced?(phase===1?1:0):sep);
}
function scrollUpdate(){if(!queued){queued=true;requestAnimationFrame(updateScroll)}}
addEventListener('scroll',scrollUpdate,{passive:true});addEventListener('resize',scrollUpdate);scrollUpdate();
slider.addEventListener('input',()=>{manual=true;changeModel(+slider.value/100)});$('toggleExplode').addEventListener('click',()=>{manual=true;changeModel(+slider.value>50?0:1)});$('reset').addEventListener('click',()=>window.solarScene?.reset());
$('explore').addEventListener('click',()=>{window.scrollTo({top:journey.offsetTop+(journey.offsetHeight-sticky.offsetHeight)*.46,behavior:prefReduced?'auto':'smooth'})});
const menu=document.querySelector('.menu'),nav=$('navlinks');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));
const currency=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const bill=$('bill');function calc(){const b=+bill.value; $('billLabel').textContent=currency.format(b);$('annualBill').textContent=currency.format(b*12);$('systemSize').innerHTML=(b/(7*4*30)).toFixed(1)+' <small>kW</small>';bill.setAttribute('aria-valuetext',currency.format(b)+' per month')}bill.addEventListener('input',calc);calc();
document.querySelectorAll('[data-service]').forEach(b=>b.addEventListener('click',()=>{$('interest').value=b.dataset.service;location.hash='contact'}));$('estimateCta').addEventListener('click',()=>{$('message').value='My average monthly electricity bill is '+currency.format(+bill.value)+'. Please help me plan a suitable solar system.'});
$('enquiry').addEventListener('submit',e=>{e.preventDefault();const digits=$('mobile').value.replace(/\D/g,'');if(digits.length<10||digits.length>15){$('mobile').setCustomValidity('Enter a valid mobile number.');$('mobile').reportValidity();return}$('mobile').setCustomValidity('');const lines=['Hello Shiv Solar Solutions, I would like a free solar consultation.','Name: '+$('name').value.trim(),'Phone: '+$('mobile').value.trim(),'Interested in: '+$('interest').value];if($('message').value.trim())lines.push('Details: '+$('message').value.trim());window.open('https://wa.me/918347114002?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener,noreferrer')});$('mobile').addEventListener('input',()=>$('mobile').setCustomValidity(''));
$('year').textContent=new Date().getFullYear();
const gu={
guideNav:"સોલાર માર્ગદર્શિકા",
guideTitle:"રાજકોટમાં સોલાર સેવાઓ અને માર્ગદર્શિકા",
guideIntro:"ઘર, વ્યવસાય અથવા હાલની સોલાર સિસ્ટમ માટે યોગ્ય વિકલ્પ, ખર્ચ, સરકારી યોજના અને સ્થાનિક પરામર્શ વિશે જાણો.",
guideKicker:"સોલાર વિશે જાણો",
guideRead:"વધુ વાંચો",
guideName0:"ઘર માટે રૂફટોપ સોલાર",
guideDesc0:"તમારા વીજળી બિલ અને છત અનુસાર ઘર માટે સોલારની યોજના બનાવો.",
guideName1:"2 kW અને 3 kW સોલાર કિંમત",
guideDesc1:"2 kW અને 3 kW સોલારના ખર્ચ અને કોટેશનમાં શું સામેલ છે તે જાણો.",
guideName2:"કોમર્શિયલ અને ઔદ્યોગિક સોલાર",
guideDesc2:"દુકાન, ઓફિસ અને ઉદ્યોગ માટે સોલારની જરૂરિયાત સમજો.",
guideName3:"સોલાર જાળવણી અને તપાસ",
guideDesc3:"હાલની સોલાર સિસ્ટમની તપાસ, સર્વિસ અને જાળવણી વિશે જાણો.",
guideName4:"પીએમ સૂર્ય ઘર અને નેટ મીટરિંગ",
guideDesc4:"સબસિડીની પાત્રતા અને વીજ કંપનીના નિયમો ક્યાં તપાસવા તે જાણો.",
guideName5:"રેલનગરમાં સોલાર પરામર્શ",
guideDesc5:"ફાયર બ્રિગેડ પાસે અમારી ઓફિસની મુલાકાત લો અને સોલાર પરામર્શ મેળવો.",
guideName6:"ગુજરાતી સોલાર માર્ગદર્શિકા",
guideDesc6:"રાજકોટમાં સોલાર પેનલ, સબસિડી અને કિંમત વિશે ગુજરાતી માહિતી.",
navTech:'ટેકનોલોજી',navEnergy:'કાર્યપદ્ધતિ',navSolutions:'સેવાઓ',navSavings:'બચત',navLocal:'રાજકોટ સોલાર',navContact:'સંપર્ક',navCta:'મફત પરામર્શ',location:'રૂફટોપ સોલાર ઇન્સ્ટોલેશન · રાજકોટ, ગુજરાત',
hero1:'રૂફટોપ સોલાર.',hero2:'રાજકોટ માટે.',heroDesc:'રાજકોટ, ગુજરાતમાં વ્યવસાયિક રૂફટોપ સોલાર ઇન્સ્ટોલેશન, કોમર્શિયલ સોલાર અને જાળવણી દ્વારા તમારી છતને સ્વચ્છ ઊર્જાનો સ્ત્રોત બનાવો.',heroCta:'સોલાર માટે વાત કરો',explore:'ટેકનોલોજી જુઓ',
eng1:'માત્ર એક',eng2:'સોલાર પેનલ નહીં.',engDesc:'સૂર્યપ્રકાશનું વીજળીમાં રૂપાંતર અને સોલાર સેલનું રક્ષણ કેવી રીતે થાય છે તે જુઓ.',glass:'ટેમ્પર્ડ ગ્લાસ',glassD:'સૂર્યપ્રકાશ પસાર કરે છે અને સેલનું રક્ષણ કરે છે.',eva:'એન્કેપ્સ્યુલન્ટ',evaD:'સેલને જોડે છે અને રક્ષણ આપે છે.',cells:'ફોટોવોલ્ટેઇક સેલ',cellsD:'સૂર્યપ્રકાશમાંથી DC વીજળી બનાવે છે.',back:'બેકશીટ અને ફ્રેમ',backD:'માળખાકીય અને હવામાન સામે રક્ષણ.',
finish1:'તમારા જીવનને',finish2:'ઊર્જાવાન બનાવો.',finishDesc:'સાઇટની તપાસથી લઈને ઇન્સ્ટોલેશન અને જાળવણી સુધી, તમારી જરૂરિયાતને અનુરૂપ સોલાર સિસ્ટમ પસંદ કરવામાં મદદ કરીએ છીએ.',viewSolutions:'અમારી સેવાઓ જુઓ',scroll:'વધુ જાણવા સ્ક્રોલ કરો',interactive:'ઇન્ટરેક્ટિવ 3D મોડેલ',illustrative:'સમજૂતી માટેનું મોડેલ',drag:'ફેરવવા માટે ખેંચો',assembled:'જોડાયેલું',exploded:'અલગ કરેલું',
solKicker:'તમારા માટે સોલાર',solTitle:'તમારી જગ્યા માટે સોલાર સોલ્યુશન્સ.',solIntro:'યોગ્ય સિસ્ટમ માટે તમારી છત, વીજળીનો વપરાશ અને જરૂરિયાત સમજવી અગત્યની છે.',photoCaption:'રૂફટોપ સોલાર',conceptPhoto:'નમૂનારૂપ ઇન્સ્ટોલેશન',
resTitle:'રહેણાંક રૂફટોપ સોલાર',resDesc:'ઘર માટે યોગ્ય રૂફટોપ સિસ્ટમ, સાઇટની તપાસથી કમિશનિંગ સુધી માર્ગદર્શન.',enquire:'આ સેવા માટે પૂછપરછ',comTitle:'કોમર્શિયલ અને ઔદ્યોગિક',comDesc:'વ્યવસાય અને ઉદ્યોગની વીજળીની જરૂરિયાત અનુસાર સોલાર ઇન્સ્ટોલેશન.',maintTitle:'જાળવણી અને સર્વિસ',maintDesc:'સોલાર સિસ્ટમની કામગીરી માટે નિયમિત તપાસ અને સર્વિસ.',
saveKicker:'ઊર્જાનું આયોજન',saveTitle:'સોલાર તમારા માટે કેવું હોઈ શકે?',saveDesc:'પ્રારંભિક અંદાજ મેળવો. વાર્ષિક વીજળી ખર્ચ અને અંદાજિત સોલાર સિસ્ટમનું કદ જોવા સ્લાઇડર ફેરવો.',saveNote:'માત્ર સમજ માટેનો અંદાજ: ₹7 પ્રતિ યુનિટ અને દરરોજ પ્રતિ kW 4 યુનિટ ઉત્પાદનના આધારે. વાસ્તવિક બચત સૂર્યપ્રકાશ, વપરાશ, છત, ટેરિફ અને નેટ મીટરિંગ પર આધારિત છે.',monthly:'સરેરાશ માસિક વીજળી બિલ',yearSpend:'વાર્ષિક વીજળી ખર્ચ',size:'અંદાજિત સિસ્ટમ કદ',estimateCta:'તમારા માટે ક્વોટ મેળવો',
processKicker:'સોલાર તરફ સરળ પગલાં',processTitle:'છતથી નવીનીકરણીય ઊર્જા સુધી.',processIntro:'દરેક પગલું સરળતાથી સમજો.',p1:'સાઇટની તપાસ',p1d:'તમારી મિલકત, વીજળી બિલ અને છતની સ્થિતિ સમજીએ છીએ.',p2:'સિસ્ટમ ડિઝાઇન',p2d:'તમારી જરૂરિયાત અનુસાર યોગ્ય સિસ્ટમ સૂચવીએ છીએ.',p3:'ઇન્સ્ટોલેશન',p3d:'સોલાર સિસ્ટમનું ઇન્સ્ટોલેશન અને કમિશનિંગ સંકલન.',p4:'સતત સહાય',p4d:'ઇન્સ્ટોલેશન પછી જાળવણી અને સર્વિસમાં સહાય.',
contactKicker:'સોલાર વિશે વાત કરીએ',contactTitle:'સૂર્યની ઊર્જાનો લાભ લો.',contactText:'શિવ સોલાર સોલ્યુશન્સ રાજકોટની સૌર ઊર્જા કંપની છે. માલિક અને સ્થાપક હાર્દિક ગોસ્વામી. મફત પરામર્શથી શરૂઆત કરો.',phone:'ફોન કરો',mail:'ઈમેલ',visit:'મુલાકાત લો',address:'શોપ નં. 7, ગુલામોહર ટ્રેડ સેન્ટર, ફાયર બ્રિગેડ પાસે, રેલનગર મેઇન રોડ, રાજકોટ - 360001',
energyKicker:'ઊર્જાની સફર',energyTitle:'સૂર્યપ્રકાશથી વીજળી સુધી.',energyIntro:'રૂફટોપ સોલાર સિસ્ટમ સૂર્યપ્રકાશમાંથી વીજળી કેવી રીતે બનાવે છે તે સમજો.',houseModel:'ઇન્ટરેક્ટિવ રૂફટોપ મોડેલ',houseConcept:'સમજૂતી માટેનું મોડેલ',sunStatus:'સૂર્યપ્રકાશ પેનલ સુધી પહોંચે છે',houseDrag:'3D મોડેલ ફેરવવા માટે ડાબે અથવા જમણે ખેંચો.',energy1:'સૂર્યપ્રકાશ મેળવો',energy1d:'સૂર્યપ્રકાશ પડતાં ફોટોવોલ્ટેઇક સેલ DC વીજળી ઉત્પન્ન કરે છે.',energy2:'વીજળીનું રૂપાંતર',energy2d:'ઇન્વર્ટર DC વીજળીને ઉપકરણો માટે AC વીજળીમાં રૂપાંતરિત કરે છે.',energy3:'ઘરને વીજળી આપો',energy3d:'સોલાર વીજળી ઘરની ઇલેક્ટ્રિકલ સિસ્ટમ સુધી પહોંચે છે. ગ્રીડ જોડાણ સિસ્ટમ પર આધાર રાખે છે.',energyCta:'મારા ઘર માટે સોલાર વિશે જાણો',formTitle:'મફત પરામર્શ માટે વિનંતી',name:'તમારું નામ',mobile:'મોબાઇલ નંબર',interest:'તમને શેમાં રસ છે?',message:'વધુ માહિતી (વૈકલ્પિક)',send:'WhatsApp પર આગળ વધો',privacy:'તમારી પૂછપરછ WhatsApp માં ખુલશે. તમે મેસેજ મોકલો ત્યાં સુધી તે મોકલાશે નહીં.',localKicker:'તમારા સ્થાનિક સોલાર પાર્ટનર',localTitle:'રાજકોટ, ગુજરાતમાં રૂફટોપ સોલાર.',localDesc:'રાજકોટ સ્થિત શિવ સોલાર સોલ્યુશન્સ ઘર, વ્યવસાય અને ઉદ્યોગ માટે વીજળીનો વપરાશ, છતની જગ્યા, છાંયો અને સ્થળની સ્થિતિ અનુસાર યોગ્ય સોલાર સિસ્ટમ સમજવામાં મદદ કરે છે.',localLocation:'રાજકોટ, ગુજરાત, ભારત',localOffice:'અમારી રાજકોટ ઓફિસની મુલાકાત લો',localDirections:'રસ્તો જુઓ',faqTitle:'વારંવાર પૂછાતા પ્રશ્નો',faq1:'શું તમે રાજકોટમાં રૂફટોપ સોલાર ઇન્સ્ટોલ કરો છો?',faq1a:'હા. શિવ સોલાર સોલ્યુશન્સ રાજકોટ સ્થિત કંપની છે, જે રહેણાંક, વ્યવસાય અને ઉદ્યોગ માટે સોલાર ઇન્સ્ટોલેશન તથા જાળવણી સેવાઓ આપે છે.',faq2:'મારા ઘર માટે કેટલા kW સોલારની જરૂર છે?',faq2a:'સિસ્ટમનું કદ વીજળીનો વપરાશ, છતની જગ્યા, છાંયો, સૂર્યપ્રકાશ અને જરૂરિયાત પર આધારિત છે. પ્રારંભિક અંદાજ માટે કેલ્ક્યુલેટરનો ઉપયોગ કરો અને સાઇટની તપાસ કરાવો.',faq3:'શું સોલાર સબસિડી અને નેટ મીટરિંગ ઉપલબ્ધ છે?',faq3a:'સબસિડી અને નેટ મીટરિંગની પાત્રતા વર્તમાન સરકારી યોજના, વીજ વિતરણ કંપની અને સિસ્ટમના પ્રકાર પર આધારિત છે. આગળ વધતા પહેલાં સત્તાવાર યોજના અને વીજ કંપનીના નિયમો તપાસો.',faq4:'શું સોલાર સિસ્ટમની જાળવણી માટે વિનંતી કરી શકું?',faq4a:'હા. હાલની સોલાર સિસ્ટમની તપાસ, જાળવણી અને સર્વિસ વિશે અમારી ટીમનો સંપર્ક કરો.',founderKicker:'અમારા સ્થાપકને મળો',founderName:'હાર્દિક ગોસ્વામી',founderRole:'સ્થાપક અને માલિક, શિવ સોલાર સોલ્યુશન્સ',founderTitle:'ઉજ્જવળ અને સ્વચ્છ ભવિષ્ય પ્રત્યે પ્રતિબદ્ધતા.',founderDesc:'હાર્દિક ગોસ્વામી શિવ સોલાર સોલ્યુશન્સનું નેતૃત્વ કરે છે. રાજકોટની આ કંપની ઘર, વ્યવસાય અને ઉદ્યોગ માટે સોલાર ઇન્સ્ટોલેશન અને જાળવણીની સંપૂર્ણ સેવા પૂરી પાડે છે.',founderMission:'અમારો અભિગમ સરળ છે: ગ્રાહકની ઊર્જાની જરૂરિયાત સમજવી, યોગ્ય સોલાર સિસ્ટમ સૂચવવી અને સાઇટની તપાસથી ઇન્સ્ટોલેશન તથા જાળવણી સુધી સહાય પૂરી પાડવી.',founderCta:'અમારી ટીમનો સંપર્ક કરો',founderNav:'નેતૃત્વ',backTop:'ઉપર જાઓ'
};
const nodes=[...document.querySelectorAll('[data-i]')];const initialText=nodes.map(n=>n.textContent);let lang='en';function setLang(l){lang=l;document.documentElement.lang=l;nodes.forEach((n,i)=>{n.textContent=l==='gu'?(gu[n.dataset.i]||initialText[i]):initialText[i]});$('language').textContent=l==='gu'?'English':'ગુજરાતી';$('language').setAttribute('aria-label',l==='gu'?'Switch to English':'Switch to Gujarati');$('name').placeholder=l==='gu'?'નામ':'Name';$('message').placeholder=l==='gu'?'માસિક બિલ, સ્થળ અથવા પ્રશ્નો':'Monthly bill, location, or any questions';document.body.classList.toggle('gu',l==='gu');window.dispatchEvent(new CustomEvent('solar-language',{detail:l}))}
$('language').addEventListener('click',()=>setLang(lang==='en'?'gu':'en'));
})();
