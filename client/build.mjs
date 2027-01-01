import fs from "node:fs";
import * as icons from 'lucide-react';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const names='House Compass CalendarDays Wallet Bookmark MessageCircle UserRound Settings HeartPulse GraduationCap TrainFront Coffee Trees Building2 BriefcaseBusiness MapPin ArrowRight ArrowUpRight Check ChevronRight ChevronLeft Star X Menu Map Sparkles SlidersHorizontal Bike Sun Moon Utensils BookOpen Trash2 Plus Clock3 CircleHelp Send Pencil LockKeyhole Phone ShoppingBag ShieldCheck CircleCheck Leaf Navigation Landmark Search ArrowLeft Download LogOut Heart RefreshCw BedDouble Footprints Users Library WalletCards ClipboardList'.split(' ');
const iconsHTML=Object.fromEntries(names.map(name=>[name,renderToStaticMarkup(createElement(icons[name],{size:20,strokeWidth:1.8,'aria-hidden':true}))]));
const read=path=>fs.readFileSync(path,'utf8');
const script=read('client/app.js');new Function(script);
fs.writeFileSync('MoveMate.html',read('client/template.html').replace('/*css*/',()=>read('client/styles.css')).replace('/*app*/',()=>'const icons='+JSON.stringify(iconsHTML)+';\n'+read('client/data.js')+'\n'+script)+'\n<!-- '+read("node_modules/lucide-react/LICENSE").replaceAll('--','—')+' -->')
