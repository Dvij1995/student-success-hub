const taskForm = document.querySelector('#taskForm');
const readingForm = document.querySelector('#readingForm');
const taskList = document.querySelector('#taskList');
const readingList = document.querySelector('#readingList');
const emptyTasks = document.querySelector('#emptyTasks');
const tips = ['Add a deadline, then choose the first task you can finish in 25 minutes.','Start with the hardest task before checking social media.','Break an assignment into research, outline, draft, and review.','Read actively: write one question before you begin and one summary after.'];
let tasks = JSON.parse(localStorage.getItem('ssh-tasks') || '[]');
let readings = JSON.parse(localStorage.getItem('ssh-readings') || '[]');
let currentFilter = 'all';
function save(){localStorage.setItem('ssh-tasks',JSON.stringify(tasks));localStorage.setItem('ssh-readings',JSON.stringify(readings));}
function safe(text){const d=document.createElement('div');d.textContent=text;return d.innerHTML;}
function dateLabel(date){return new Date(date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
function thisWeek(date){const now=new Date();now.setHours(0,0,0,0);const end=new Date(now);end.setDate(now.getDate()+7);const due=new Date(date+'T12:00:00');return due>=now&&due<=end;}
function render(){
 const priorityRank={High:0,Medium:1,Low:2};
 tasks.sort((a,b)=>(priorityRank[a.priority] ?? 1)-(priorityRank[b.priority] ?? 1)||a.date.localeCompare(b.date));
 const visibleTasks=tasks.filter(t=>currentFilter==='all'||(currentFilter==='high'&&t.priority==='High'&&!t.done)||(currentFilter==='completed'&&t.done));
 taskList.innerHTML=visibleTasks.map(t=>{const urgent=!t.done&&thisWeek(t.date);const priority=['High','Medium','Low'].includes(t.priority)?t.priority:'Medium';return `<li><div class="task-main"><input data-toggle="${t.id}" type="checkbox" ${t.done?'checked':''}><div class="${t.done?'complete':''}"><strong>${safe(t.title)}</strong><br><span class="date">${safe(t.module||'General study')}</span><br><span class="priority priority-${priority.toLowerCase()}">${priority} priority</span></div></div><div><span class="date ${urgent?'urgent':''}">${urgent?'Due soon: ':'Due: '}${dateLabel(t.date)}</span><br><button class="delete" data-delete="${t.id}">Delete</button></div></li>`;}).join('');
 emptyTasks.hidden=visibleTasks.length>0;
 readingList.innerHTML=readings.map(r=>`<li><div><strong>${safe(r.title)}</strong><div class="progress"><span style="width:${r.percent}%"></span></div></div><div><strong>${r.percent}%</strong><br><button class="delete" data-reading-delete="${r.id}">Delete</button></div></li>`).join('');
 const open=tasks.filter(t=>!t.done);document.querySelector('#taskCount').textContent=open.length;document.querySelector('#weekCount').textContent=open.filter(t=>thisWeek(t.date)).length;const avg=readings.length?Math.round(readings.reduce((sum,r)=>sum+Number(r.percent),0)/readings.length):0;document.querySelector('#readingProgress').textContent=avg+'%';
}
taskForm.addEventListener('submit',e=>{e.preventDefault();tasks.push({id:crypto.randomUUID(),title:taskTitle.value,module:taskModule.value,date:taskDate.value,priority:taskPriority.value,done:false});save();taskForm.reset();render();});
readingForm.addEventListener('submit',e=>{e.preventDefault();readings.push({id:crypto.randomUUID(),title:readingTitle.value,percent:Math.max(0,Math.min(100,Number(readingPercent.value)))});save();readingForm.reset();readingPercent.value=0;render();});
document.addEventListener('click',e=>{const t=e.target;if(t.matches('[data-filter]')){currentFilter=t.dataset.filter;document.querySelectorAll('[data-filter]').forEach(button=>button.classList.toggle('active',button===t));render();}if(t.matches('[data-delete]')){tasks=tasks.filter(x=>x.id!==t.dataset.delete);save();render();}if(t.matches('[data-reading-delete]')){readings=readings.filter(x=>x.id!==t.dataset.readingDelete);save();render();}if(t.matches('#clearCompleted')){tasks=tasks.filter(x=>!x.done);save();render();}if(t.matches('#themeButton'))document.body.classList.toggle('warm');if(t.matches('#newTip'))studyTip.textContent=tips[Math.floor(Math.random()*tips.length)];});
document.addEventListener('change',e=>{const id=e.target.dataset.toggle;if(id){tasks=tasks.map(t=>t.id===id?{...t,done:e.target.checked}:t);save();render();}});
render();
