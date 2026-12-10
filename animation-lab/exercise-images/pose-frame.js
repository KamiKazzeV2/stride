const ns='http://www.w3.org/2000/svg';
function node(name,attrs={}){
 const el=document.createElementNS(ns,name);
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));
 return el;
}

// One square per pose on every card. Preserve the subject and equipment;
// extend only the outermost pixels of the existing background when needed.
export function makeExerciseFrames({src,width,height,count}){
 const sourceWidth=width/count;
 const side=Math.max(sourceWidth,height),padX=(side-sourceWidth)/2,padY=(side-height)/2;
 const svg=node('svg',{'aria-hidden':'true',viewBox:`0 0 ${side} ${side}`});
 const defs=node('defs');
 for(const [kind,x1,y1,x2,y2] of [
  ['edge-left',0,0,1,0],['edge-right',1,0,0,0],
  ['edge-top',0,0,0,1],['edge-bottom',0,1,0,0],
 ]){
  const grad=node('linearGradient',{id:'stride-pose-'+kind,x1,y1,x2,y2});
  for(const [offset,opacity] of [[0,1],[.55,.79],[.87,.32],[1,0]])
   grad.append(node('stop',{offset,'stop-color':'#0a1612','stop-opacity':opacity}));
  defs.append(grad);
 }
 svg.append(defs);
 const panes=Array.from({length:count},(_,i)=>{
  const left=i*sourceWidth;
  const g=node('g',{'data-exercise-pose':i});
  const insert=(kind,box,viewBox)=>{
   const [x,y,w,h]=box;
   if(w<=0||h<=0)return;
   const boxEl=node('svg',{x,y,width:w,height:h,viewBox:viewBox.join(' '),
     'data-panel-part':kind,preserveAspectRatio:'none',overflow:'hidden'});
   boxEl.append(node('image',{href:src,x:0,y:0,width,height}));
   g.append(boxEl);
   if(kind!=='subject')g.append(node('rect',{x,y,width:w,height:h,fill:`url(#stride-pose-${kind})`}));
  };
  if(padX){
   insert('edge-left',[0,0,padX,height],[left+1,0,1,height]);
   insert('edge-right',[padX+sourceWidth,0,padX,height],[left+sourceWidth-2,0,1,height]);
  }
  if(padY){
   insert('edge-top',[0,0,sourceWidth,padY],[left,1,sourceWidth,1]);
   insert('edge-bottom',[0,padY+height,sourceWidth,padY],[left,height-2,sourceWidth,1]);
  }
  insert('subject',[padX,padY,sourceWidth,height],[left,0,sourceWidth,height]);
  svg.append(g);return g;
 });
 const select=index=>{
  const all=index===null;
  svg.setAttribute('viewBox',`0 0 ${side*(all?count:1)} ${side}`);
  panes.forEach((g,i)=>{
   g.setAttribute('display',all||i===index?'inline':'none');
   g.setAttribute('transform',`translate(${all?i*side:0} 0)`);
  });
 };
 select(0);
 return {svg,select};
}
