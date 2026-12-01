export class Phone {
 constructor(){this.items=[];this.offset=0;this.ready=false;}
 receive(call=false){this.ready=true;const item=call?{source:'INCOMING CALL',title:'Jerry',message:'Incoming call'}:{source:'MESSAGES',title:'WOOHP',message:'Agent briefing ready.'};this.items.unshift(item);this.items=this.items.slice(0,30);this.offset=0;return item;}
 move(d){this.offset=Math.max(0,Math.min(Math.floor(Math.max(0,this.items.length-1)/3)*3,this.offset+d*3));}
 clear(){this.items=[];this.offset=0;}
}
export function drawPhone(phone,alert,X,t,title,hint){const wrap=(s,y,c,n=1)=>{const a=s.match(/.{1,28}(?:\s|$)|.{1,28}/g)||[];a.slice(0,n).forEach((v,i)=>X(v.trim(),120,y+i*12,10,c));};if(alert){title('IPHONE ALERT');wrap(alert.source,72,t.chrome);wrap(alert.title,84,t.pink,2);wrap(alert.message,137,t.text,4);X('TAP OR SWIPE TO DISMISS',120,205,10,t.dim);return;}title('PHONE');X(phone.ready?'NOTIFICATIONS READY':'WAITING FOR IPHONE',120,72,10,phone.ready?t.pink:t.dim);if(!phone.items.length){X('NO NOTIFICATIONS YET',120,126,10,t.dim);hint();return;}phone.items.slice(phone.offset,phone.offset+3).forEach((a,i)=>{const y=82+i*36;wrap(a.source,y,t.pink);wrap(a.title,y+10,t.text);wrap(a.message,y+20,t.chrome);});X('CLEAR LIST',68,195,10,t.pink);X(`${phone.offset/3+1}/${Math.ceil(phone.items.length/3)}`,170,195,10,t.dim);phone.items.length>3?X('SWIPE UP/DOWN',120,210,10,t.dim):hint();}
