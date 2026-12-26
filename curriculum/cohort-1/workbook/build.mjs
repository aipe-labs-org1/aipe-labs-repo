import {Workbook,SpreadsheetFile} from '@oai/artifact-tool'
import fs from 'node:fs'
const {names,data}=JSON.parse(fs.readFileSync('data.json')),w=Workbook.create(),meta=[]
const navy='#142B46',teal='#006F70',purple='#6046A0',ice='#ECF3F8',blue='#E4F3FF'
for(let [i,name] of names.entries()){
let sh=w.worksheets.add(name),R=a=>sh.getRange(a),color=i>=19?purple:teal,m={links:{},edit:[],forms:{},lists:{}};meta.push(m)
sh.showGridLines=false
let cell=(a,v,bg='white',fg=navy,b=false,size=11)=>{let r=R(a);if(a.includes(':'))r.merge();r.format={fill:bg==='white'?'#FFFFFF':bg,font:{name:'Calibri',size,bold:b,color:fg},verticalAlignment:'center',wrapText:true};if(v!==null)R(a.split(':')[0]).values=[[v]]}
let band=(r,v,bg=color,h=31)=>{cell('A'+r+':D'+r,v,bg,'#FFFFFF',true,r===1?17:11);R('A'+r).format.rowHeight=h}
let link=(a,k,v)=>{cell(a,v,ice,color,true);m.links[a]=names[k]}
let input=(a,opts)=>{cell(a,null,blue,'#124797');m.edit.push(a);if(opts)m.lists[a]=opts}
let formula=(a,f,v=0)=>{cell(a,v,'#E2F6EF',teal,true);m.forms[a]=[f,v]}
let row=(r,arr)=>arr.forEach((v,j)=>cell('ABCD'[j]+r,v,navy,'#FFFFFF',true))
R('A1:D30').format.rowHeight=34;[28,37,36,36].forEach((n,j)=>R('ABCD'[j]+'1').format.columnWidth=n)
let [title,fields,why,steps,demo]=data[i-5]||[]
band(1,'  AIPE LABS     /     '+(i<5?['Product Launch Workbook','Product Context','Progress dashboard','Day 7   •   Build clinic','Day 14   •   Pilot review'][i]:name.slice(0,3)+'    '+title),navy,46)
link('A2',0,'Start here');link('B2',2,'Dashboard');link('C2',Math.max(0,i-1),'‹  Previous');link('D2',(i+1)%33,'Next  ›')
if(i===0||i===2){
band(3,i?'Your completed days    /    Both daily checks must pass':'Keep one private copy. Start with Product Context. Select any lesson below to open its worksheet.')
if(!i){link('A4',1,'01   Product Context');link('B4',3,'Day 7   •   Review');link('C4',4,'Day 14   •   Review');link('D4',2,'Check progress')}
else {row(4,['Scaling','Marketing','Overall','Open high risks']);for(let [a,f] of Object.entries({A5:'COUNTIF(B8:B21,"Done")/14',B5:'COUNTIF(D8:D21,"Done")/14',C5:'(A5+B5)/2',D5:'COUNTIFS(\'S05_Security_Audit\'!C12:D12,"High",\'S05_Security_Audit\'!C13:D13,"<>Resolved")'}))formula(a,f)}
if(!i)band(5,'Blue cells are yours. Green cells calculate automatically. SlotNest is fictional and never counts towards progress.',navy)
band(6,i?'SlotNest example only    •    7 of 14 days on each track = 50% overall. Your progress starts at zero.':'Example    /    SlotNest helps tutors share available times. A student chooses a slot and receives confirmation.')
row(7,['Scaling your App','Scaling status','Marketing your App','Marketing status'])
for(let j=0;j<14;j++)for(let k of [0,1]){let z=5+j+14*k,r=j+8;link((k?'C':'A')+r,z,names[z].slice(1,3)+'   '+data[z-5][0]);formula((k?'D':'B')+r,"'"+names[z]+"'!D24",'Open');R('A'+r).format.rowHeight=43}
band(22,'Complete one record per lesson. Use the fourth column for a second case if needed. Record the result and evidence before selecting Done.',navy,42)
band(23,'Submit redacted evidence in the LMS. Progress here is local to this copy. Never enter passwords, API keys or customer records.',color,40)
link('A24',3,'Week 1 review');link('C24',4,'Week 2 review');continue}
if(i<5){
fields=i===1?['Product','First user','Problem','Core journey','Stack','Offer','Pilot target','Channel','Risk','Evidence location']:i===3?['Preview journey','Reviewed change','Access checks','Timing baseline','Audience','Offer','Peer feedback']:['Live journey','Protection','Recovery','Monitoring and cost','Conversion','Experiment','Next 30 days']
demo=i===1?['SlotNest','Independent tutor','Scheduling by chat','Choose time → confirm','Next.js + Supabase','INR 499 per month','100 users','Tutor community','Duplicate bookings','Private demo log']:i===3?['Booking confirmed','PR 12 reviewed','Tutor isolation passed','790 ms median','Independent tutors','INR 499 / month','Clarify time zone']:['Peer booked 10 am','Access denied correctly','Restored in 6 min','Alert received, INR 600','4 of 20 visits','4 pilot requests','Test first slot activation']
band(3,i===1?'Describe your pilot once. Reuse this context in the prompts and revise it when evidence changes.':'Review each item with a peer. Record a result and choose Verified, Revise or Blocked. Recheck after corrections.',color,40)
row(4,['Field','SlotNest   /   example','Your evidence or answer',i===1?'Notes':'Review'])
fields.forEach((v,j)=>{let r=5+j;cell('A'+r,v,ice,navy,true);cell('B'+r,demo[j]);input('C'+r);input('D'+r,i===1?null:'Verified,Revise,Blocked')})
if(i>1){cell('A13','Review result',navy,'#FFFFFF',true);formula('B13','IF(COUNTIF(D5:D11,"Blocked")>0,"Hold",IF(COUNTIFS(D5:D11,"Verified",C5:C11,"<>")=7,"Verified","Review due"))','Review due');band(15,'Record a corrective action, owner and due date. A critical failure holds the pilot even if every other check passes.');row(16,['Action','Owner','Due date','Retest evidence']);for(let a of 'ABCD')input(a+17)}
continue}
band(3,why,color,48)
row(4,['Field','SlotNest   /   example','Your app   /   primary','Second case   /   optional'])
if(i===24){fields.push('Paying tutors','Monthly revenue');demo.push('10','4990')}
if(i===16){fields.push('Annual cost');demo.push('7200')}
fields.forEach((v,j)=>{let r=j+5;cell('A'+r,v,ice,navy,true);cell('B'+r,/^\d+(\.\d+)?$/.test(demo[j])?Number(demo[j]):demo[j]);for(let a of 'CD'){let f=({5:{11:'IF(COUNT(@8:@10)=3,MEDIAN(@8:@10),"")'},16:{12:'IF(COUNT(@8:@11)=4,@8+MAX(0,@9-@10)*@11,"")',13:'IF(COUNT(@8:@11)=4,@8+MAX(0,2*@9-@10)*@11,"")',16:'IF(ISNUMBER(@12),12*@12,"")'},24:{15:'IF(COUNT(@10,@14)=2,@10*@14,"")'},30:{10:'IF(COUNT(@8:@9)=2,IF(@8>=@9,@8-@9,"Check inputs"),"")',11:'IF(AND(ISNUMBER(@10),@7>0,ISNUMBER(@7)),@10/@7,"")'}})[i]?.[r];if(f)formula(a+r,f.replaceAll('@',a),'');else input(a+r)}})
if(i===9){cell('A12','Severity',ice);cell('B12','Low');cell('A13','Finding status',ice);cell('B13','Resolved');for(let a of 'CD'){input(a+12,'Low,Medium,High');input(a+13,'Open,Resolved')}}
band(18,'WORKFLOW     /     '+(i<19?'Scaling your App':'Marketing your App'),navy,25)
steps.slice(0,3).forEach((v,j)=>{cell('A'+(19+j)+':D'+(19+j),(j+1)+'    '+v,ice);R('A'+(19+j)).format.rowHeight=44})
band(22,'Check    /    '+steps.at(-1),color,46)
row(23,['Progress','Redacted evidence or link','Check result','Dashboard status'])
input('A24','Open,In progress,Blocked,Done');input('B24');input('C24','Pass,Revise,Pending');formula('D24','IF(A24="Blocked","Blocked",IF(AND(A24="Done",B24<>"",C24="Pass",C5<>""),"Done",IF(OR(C5<>"",A24="In progress"),"In progress","Open")))','Open')
cell('A26:D26','AI review    /    Use my sanitised Product Context and primary record to review “'+title+'”. Check the evidence against the acceptance rule above. Identify one missing observation and suggest one safe test. Never invent results.',ice);R('A26').format.rowHeight=48
}
for(let i of [5,16,24,30]) for(let [a,[f]] of Object.entries(meta[i].forms))if(a.startsWith('C'))meta[i].forms['B'+a.slice(1)]=[f.replaceAll(/C(?=[0-9])/g,'B'),Number(data[i-5][4][Number(a.slice(1))-5])]
fs.writeFileSync('meta.json',JSON.stringify(meta));await(await SpreadsheetFile.exportXlsx(w)).save('base.xlsx')
