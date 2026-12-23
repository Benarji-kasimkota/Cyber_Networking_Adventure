GAME.registerLevel({ id:1, title:'Sample', realm:'R', concept:'c', designer:'x', theme:'light', size:[40,40], start:[0,15], unlock:'dash',
 intro:[{s:'Ānvi',t:'Hi {name}.'}], outro:[{s:'Ānvi',t:'Bye.'}],
 entities:[
  {type:'npc',id:'a',model:'sage',label:'Sage',x:-5,z:5,talk:[{s:'A',t:'hi'},{choice:{prompt:'Help?',options:[{text:'Yes',harmony:1},{text:'No',vigilance:1}]}}]},
  {type:'station',id:'s1',model:'jewel',label:'J',x:5,z:0,objective:'Wake it',teach:[{t:'x',d:{type:'net',nodes:[{id:'a',label:'A',x:10,y:50},{id:'b',label:'B',x:90,y:50}],links:[['a','b']]}}],challenge:{kind:'path',q:'go',nodes:[{id:'a',label:'A',x:0,y:0},{id:'b',label:'B',x:50,y:50},{id:'c',label:'C',x:100,y:100}],edges:[['a','b',1],['b','c',1],['a','c',5]],from:'a',to:'c',why:'y'},learn:{title:'t',text:'x'}},
  {type:'clue',id:'c1',model:'scroll',label:'Scroll',x:0,z:-5,title:'T',text:'192'},
  {type:'pads',id:'p',label:'Bits',x:0,z:8,values:[8,4,2,1],target:5,prompt:'make 5',objective:'Make 5'},
  {type:'wall',from:[-10,-10],to:[10,-10]}
 ],
 vault:{x:0,z:-15,title:'V',locks:[{name:'a',clues:['c1'],challenge:{kind:'input',q:'num?',answers:['192'],why:'w'}},{name:'b',challenge:{kind:'bits',q:'b',target:5,width:4,why:'w'}},{name:'c',challenge:{kind:'sort',q:'s',buckets:['x','y'],items:[['a',0],['b',1],['c',0]],why:'w'}}]}});
