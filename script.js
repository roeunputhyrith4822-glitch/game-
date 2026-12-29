
// ===================================
// BRAIN PUZZLE OFFLINE - GAME SYSTEM
// ===================================

const $ = id => document.getElementById(id);

const games = [
  {id:'reaction',icon:'⚡',name:'ប្រតិកម្មរហ័ស',desc:'សាកល្បងល្បឿនម្រាមដៃ',type:'fun'},
  {id:'memory',icon:'🧠',name:'ចងចាំរូបភាព',desc:'រករូបភាពដែលដូចគ្នា',type:'memory'},
  {id:'math',icon:'➗',name:'គណិតវិទ្យា',desc:'ដោះស្រាយលំហាត់គណិត',type:'brain'},
  {id:'color',icon:'🎨',name:'ពណ៌ច្រឡំ',desc:'រកពណ៌ដែលត្រូវ',type:'brain'},
  {id:'odd',icon:'🔍',name:'រករូបខុស',desc:'ស្វែងរករូបខុសគេ',type:'brain'},
  {id:'sequence',icon:'🔢',name:'លេខបន្ត',desc:'រកលេខបន្ទាប់',type:'brain'},
  {id:'typing',icon:'⌨️',name:'វាយអក្សរ',desc:'វាយពាក្យឱ្យត្រឹមត្រូវ',type:'fun'},
  {id:'scramble',icon:'🔤',name:'រៀបពាក្យ',desc:'រៀបអក្សរឱ្យត្រូវ',type:'brain'},
  {id:'ttt',icon:'⭕',name:'X និង O',desc:'ប្រកួតជាមួយកុំព្យូទ័រ',type:'fun'},
  {id:'rps',icon:'✊',name:'ថ្ម ក្រដាស កន្ត្រៃ',desc:'ប្រកួតលេងជាមួយកុំព្យូទ័រ',type:'fun'},
  {id:'guess',icon:'🎯',name:'ទាយលេខ',desc:'ទាយលេខសម្ងាត់',type:'brain'},
  {id:'target',icon:'🎯',name:'ចុចគោលដៅ',desc:'ចុចឱ្យបានច្រើនក្នុងពេលកំណត់',type:'fun'},
  {id:'lights',icon:'💡',name:'បិទភ្លើង',desc:'បិទភ្លើងទាំងអស់',type:'brain'},
  {id:'2048',icon:'🔲',name:'2048',desc:'បូកលេខឱ្យបាន 2048',type:'brain'},
  {id:'slide',icon:'🧩',name:'រៀបលេខ',desc:'រៀបលេខតាមលំដាប់',type:'brain'},
  {id:'simon',icon:'🎵',name:'ចងចាំលំដាប់',desc:'ចងចាំពណ៌តាមលំដាប់',type:'memory'},
  {id:'truefalse',icon:'❓',name:'ពិត ឬ មិនពិត',desc:'ឆ្លើយសំណួរទូទៅ',type:'brain'},
  {id:'pattern',icon:'🔷',name:'លំនាំរូបភាព',desc:'រករូបបន្ទាប់តាមលំនាំ',type:'memory'},
  {id:'coin',icon:'🪙',name:'ទាយកាក់',desc:'ទាយក្បាល ឬ កន្ទុយ',type:'fun'},
  {id:'hangman',icon:'📝',name:'ទាយពាក្យ',desc:'ទាយអក្សរដើម្បីរកពាក្យ',type:'brain'}
];

let score = 0;
let best = Number(localStorage.getItem('brainBest') || 0);
let current = '';
let state = {};
let clock = null;
let timeout = null;
let keyHandler = null;

$('best') && ($('best').textContent = best);

function random(min,max) {
  return Math.floor(Math.random()*(max-min+1))+min;
}

function shuffle(arr) {
  return [...arr].sort(()=>Math.random()-.5);
}

function addScore(n) {
  score += n;
  $('score').textContent = score;
  $('gameScore').textContent = score;

  if(score > best) {
    best = score;
    localStorage.setItem('brainBest',best);
    $('best').textContent = best;
  }
}

function message(text) {
  $('message').textContent = text;
}

function clearGame() {
  clearInterval(clock);
  clearTimeout(timeout);

  if(keyHandler) {
    document.removeEventListener('keydown',keyHandler);
    keyHandler = null;
  }
}

function button(text,callback,extra='') {
  const b = document.createElement('button');
  b.textContent = text;
  b.className = extra;
  b.onclick = callback;
  $('gameArea').appendChild(b);
  return b;
}

function input(placeholder='បញ្ចូលចម្លើយ',type='text') {
  const el = document.createElement('input');
  el.type = type;
  el.placeholder = placeholder;
  el.autocomplete = 'off';
  $('gameArea').appendChild(el);
  return el;
}

function question(text) {
  const el = document.createElement('div');
  el.className = 'big-question';
  el.textContent = text;
  $('gameArea').appendChild(el);
  return el;
}

function note(text) {
  const el = document.createElement('div');
  el.className = 'small-note';
  el.textContent = text;
  $('gameArea').appendChild(el);
}

function startGame(id) {
  clearGame();
  current = id;
  state = {};

  const game = games.find(g=>g.id===id);
  if(!game) return;

  $('home').classList.add('hidden');
  $('play').classList.remove('hidden');
  $('gameName').textContent = game.icon+' '+game.name;
  $('gameDesc').textContent = game.desc;
  $('gameTimer').textContent = '--';
  $('gameScore').textContent = score;

  launchGame(id);
}

function goHome() {
  clearGame();
  $('play').classList.add('hidden');
  $('home').classList.remove('hidden');
  current = '';
}

function restartGame() {
  if(current) startGame(current);
}

// Home game list
function renderGames() {
  const grid = $('gameGrid');
  const query = $('search').value.toLowerCase();
  const filter = document.querySelector('.filter.active').dataset.filter;

  grid.innerHTML = '';

  const filtered = games.filter(g=>{
    const matchesFilter = filter==='all' || g.type===filter;
    const matchesSearch =
      g.name.toLowerCase().includes(query) ||
      g.desc.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  $('gameCount').textContent = filtered.length+' Games';

  filtered.forEach(g=>{
    const card = document.createElement('button');
    card.className = 'game-card';

    const icon = document.createElement('span');
    icon.className = 'game-icon';
    icon.textContent = g.icon;

    const title = document.createElement('h3');
    title.textContent = g.name;

    const desc = document.createElement('p');
    desc.textContent = g.desc;

    card.append(icon,title,desc);
    card.onclick = ()=>startGame(g.id);
    grid.appendChild(card);
  });
}

document.querySelectorAll('.filter').forEach(b=>{
  b.onclick = ()=>{
    document.querySelectorAll('.filter').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    renderGames();
  };
});

$('search').addEventListener('input',renderGames);

// Game selector
function launchGame(id) {
  $('gameArea').innerHTML = '';
  message('សូមចាប់ផ្ដើមលេង!');

  const functions = {
    reaction:gameReaction,
    memory:gameMemory,
    math:gameMath,
    color:gameColor,
    odd:gameOdd,
    sequence:gameSequence,
    typing:gameTyping,
    scramble:gameScramble,
    ttt:gameTTT,
    rps:gameRPS,
    guess:gameGuess,
    target:gameTarget,
    lights:gameLights,
    '2048':game2048,
    slide:gameSlide,
    simon:gameSimon,
    truefalse:gameTrueFalse,
    pattern:gamePattern,
    coin:gameCoin,
    hangman:gameHangman
  };

  functions[id]();
}

// 1. REACTION GAME
function gameReaction() {
  question('⚡ ត្រៀមប្រតិកម្ម!');
  note('ចុចប៊ូតុង ហើយរង់ចាំពណ៌បៃតង។');

  button('ចាប់ផ្ដើម',()=>{
    $('gameArea').innerHTML='';
    const b=button('🟡 រង់ចាំ...',()=>{});
    b.disabled=true;
    b.style.width='100%';
    b.style.height='110px';

    timeout=setTimeout(()=>{
      const start=Date.now();
      b.textContent='🟢 ចុចឥឡូវ!';
      b.style.background='#15803d';
      b.disabled=false;
      b.onclick=()=>{
        const ms=Date.now()-start;
        b.disabled=true;
        addScore(Math.max(1,Math.round(1000/ms*5)));
        message('ល្បឿនប្រតិកម្មរបស់អ្នក: '+ms+' ms');
      };
    },random(1500,4000));
  },'primary');
}

// 2. MEMORY GAME
function gameMemory() {
  const icons=['🍎','🍌','🍇','🍉','🍓','🍒','🍍','🥝'];
  state.deck=shuffle([...icons,...icons]);
  state.open=[];
  state.matched=[];
  state.moves=0;

  const grid=document.createElement('div');
  grid.className='memory-grid';
  $('gameArea').appendChild(grid);

  state.deck.forEach((icon,i)=>{
    const b=document.createElement('button');
    b.textContent='❔';
    b.dataset.index=i;
    b.onclick=()=>flipMemory(i);
    grid.appendChild(b);
  });

  note('បើករូបភាព ២ ដើម្បីរកគូដែលដូចគ្នា។');

  function flipMemory(i) {
    if(state.open.length===2 ||
       state.open.includes(i) ||
       state.matched.includes(i)) return;

    state.open.push(i);
    grid.children[i].textContent=state.deck[i];

    if(state.open.length===2) {
      state.moves++;
      const [a,b]=state.open;

      if(state.deck[a]===state.deck[b]) {
        state.matched.push(a,b);
        state.open=[];
        addScore(5);

        if(state.matched.length===16) {
          message('🎉 អ្នករកឃើញគូទាំងអស់!');
          addScore(20);
        }
      } else {
        timeout=setTimeout(()=>{
          grid.children[a].textContent='❔';
          grid.children[b].textContent='❔';
          state.open=[];
        },700);
      }
    }
  }
}

// 3. MATH GAME
function gameMath() {
  const a=random(2,20);
  const b=random(2,15);
  const op=['+','-','×'][random(0,2)];
  const answer=op==='+'?a+b:op==='-'?a-b:a*b;

  question(`${a} ${op} ${b} = ?`);
  const field=input('បញ្ចូលចម្លើយ','number');

  button('ពិនិត្យចម្លើយ',()=>{
    if(Number(field.value)===answer && field.value!=='') {
      addScore(10);
      message('🎉 ត្រឹមត្រូវ!');
    } else {
      message('ចម្លើយមិនត្រឹមត្រូវទេ។ ចម្លើយគឺ '+answer);
    }
  },'primary');
}

// 4. COLOR GAME
function gameColor() {
  const colors=[
    {name:'ក្រហម',value:'#ef4444'},
    {name:'ខៀវ',value:'#3b82f6'},
    {name:'បៃតង',value:'#22c55e'},
    {name:'លឿង',value:'#eab308'},
    {name:'ស្វាយ',value:'#a855f7'}
  ];

  const answer=random(0,colors.length-1);
  const word=colors[random(0,colors.length-1)];

  const q=question(word.name);
  q.style.color=colors[answer].value;
  note('ជ្រើសរើសពណ៌តាមអត្ថន័យពាក្យ មិនមែនតាមពណ៌អក្សរ។');

  colors.forEach((c,i)=>{
    button(c.name,()=>{
      if(i===wordIndex) {
        addScore(10);
        message('ត្រឹមត្រូវ!');
      } else {
        message('ខុសហើយ!');
      }
    });
  });

  // Correct answer is the displayed word.
  const wordIndex=colors.indexOf(word);
}

// 5. FIND THE ODD ONE
function gameOdd() {
  const icons=['🐱','🐱','🐱','🐱','🐱','🐱','🐱','🐱','🐱'];
  const odd=random(0,8);
  icons[odd]='🐸';

  const grid=document.createElement('div');
  grid.className='tiles';
  $('gameArea').appendChild(grid);

  icons.forEach((icon,i)=>{
    const b=document.createElement('button');
    b.textContent=icon;
    b.onclick=()=>{
      if(i===odd) {
        addScore(10);
        message('🎉 រកឃើញរូបខុសហើយ!');
      } else {
        message('មិនត្រូវទេ សាកម្ដងទៀត!');
      }
    };
    grid.appendChild(b);
  });
}

// 6. NUMBER SEQUENCE
function gameSequence() {
  const n=random(1,15);
  question(`${n}, ${n+2}, ${n+4}, ${n+6}, ?`);
  const field=input('លេខបន្ទាប់','number');

  button('ឆ្លើយ',()=>{
    if(Number(field.value)===n+8 && field.value!=='') {
      addScore(10);
      message('ត្រឹមត្រូវ!');
    } else {
      message('ចម្លើយគឺ '+(n+8));
    }
  },'primary');
}

// 7. TYPING GAME
function gameTyping() {
  const words=['BRAIN','PUZZLE','KHMER','GAMING','COMPUTER','MOBILE'];
  const word=words[random(0,words.length-1)];

  question(word);
  note('វាយពាក្យខាងលើឱ្យបានត្រឹមត្រូវ។');
  const field=input('វាយពាក្យនេះ');

  button('ពិនិត្យ',()=>{
    if(field.value.trim().toUpperCase()===word) {
      addScore(10);
      message('ល្អណាស់! ត្រឹមត្រូវ!');
    } else {
      message('សូមព្យាយាមម្ដងទៀត!');
    }
  },'primary');
}

// 8. WORD SCRAMBLE
function gameScramble() {
  const words=['APPLE','BRAIN','WATER','MOUSE','PHONE','GAMES'];
  const word=words[random(0,words.length-1)];
  let scrambled=shuffle(word.split('')).join('');

  if(scrambled===word) scrambled=word.split('').reverse().join('');

  question(scrambled.split('').join(' '));
  const field=input('រៀបអក្សរឱ្យត្រឹមត្រូវ');

  button('ពិនិត្យ',()=>{
    if(field.value.trim().toUpperCase()===word) {
      addScore(10);
      message('🎉 ពូកែណាស់!');
    } else {
      message('សាកល្បងម្ដងទៀត!');
    }
  },'primary');
}

// 9. TIC TAC TOE
function gameTTT() {
  state.board=Array(9).fill('');
  state.finished=false;

  const grid=document.createElement('div');
  grid.className='tiles';
  $('gameArea').appendChild(grid);

  function winner(p) {
    const lines=[
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    return lines.some(line=>line.every(i=>state.board[i]===p));
  }

  function draw() {
    grid.innerHTML='';
    state.board.forEach((v,i)=>{
      const b=document.createElement('button');
      b.textContent=v||' ';
      b.style.fontSize='25px';
      b.style.width='65px';
      b.style.height='65px';
      b.onclick=()=>move(i);
      grid.appendChild(b);
    });
  }

  function move(i) {
    if(state.board[i]||state.finished) return;

    state.board[i]='X';
    draw();

    if(winner('X')) {
      state.finished=true;
      addScore(15);
      message('🏆 អ្នកឈ្នះ!');
      return;
    }

    if(state.board.every(Boolean)) {
      state.finished=true;
      message('ស្មើគ្នា!');
      return;
    }

    const free=state.board.map((v,i)=>v===''?i:-1).filter(i=>i!==-1);
    const j=free[random(0,free.length-1)];
    state.board[j]='O';
    draw();

    if(winner('O')) {
      state.finished=true;
      message('កុំព្យូទ័រឈ្នះ!');
    } else if(state.board.every(Boolean)) {
      state.finished=true;
      message('ស្មើគ្នា!');
    }
  }

  note('អ្នកលេង X • កុំព្យូទ័រលេង O');
  draw();
}

// 10. ROCK PAPER SCISSORS
function gameRPS() {
  const choices=['✊ ថ្ម','✋ ក្រដាស','✌️ កន្ត្រៃ'];

  choices.forEach((choice,i)=>{
    button(choice,()=>{
      const cpu=random(0,2);
      let result='ស្មើគ្នា!';

      if(i!==cpu) {
        result=(i-cpu+3)%3===1?'អ្នកឈ្នះ!':'កុំព្យូទ័រឈ្នះ!';
      }

      if(result==='អ្នកឈ្នះ!') addScore(10);

      message('អ្នក: '+choices[i]+' | កុំព្យូទ័រ: '+choices[cpu]+' — '+result);
    });
  });
}

// 11. GUESS THE NUMBER
function gameGuess() {
  state.number=random(1,50);
  state.tries=0;

  question('ទាយលេខ 1 ដល់ 50');
  const field=input('លេខរបស់អ្នក','number');
  field.min=1;
  field.max=50;

  button('ទាយលេខ',()=>{
    const n=Number(field.value);
    if(!field.value||n<1||n>50) {
      message('សូមបញ្ចូលលេខពី 1 ដល់ 50');
      return;
    }

    state.tries++;

    if(n===state.number) {
      addScore(Math.max(5,25-state.tries));
      message('🎉 ត្រឹមត្រូវ! អ្នកទាយ '+state.tries+' ដង។');
    } else {
      message(n<state.number?'លេខសម្ងាត់ធំជាងនេះ ⬆️':'លេខសម្ងាត់តូចជាងនេះ ⬇️');
    }
  },'primary');
}

// 12. TARGET GAME
function gameTarget() {
  state.hits=0;
  state.left=15;
  state.finished=false;

  question('🎯 15 វិនាទី!');
  note('ចុចគោលដៅឱ្យបានច្រើនតាមដែលអាចធ្វើបាន។');

  const timer=document.createElement('div');
  timer.className='big-question';
  timer.textContent='15';
  $('gameArea').appendChild(timer);

  const target=button('🎯 ចុច!',()=>{
    if(state.finished) return;
    state.hits++;
    target.textContent='🎯 '+state.hits;
  },'primary');

  target.style.width='160px';
  target.style.height='100px';
  target.style.fontSize='25px';

  clock=setInterval(()=>{
    state.left--;
    timer.textContent=state.left;

    if(state.left<=0) {
      clearInterval(clock);
      state.finished=true;
      target.disabled=true;
      addScore(state.hits);
      message('ចប់ហើយ! អ្នកចុចបាន '+state.hits+' ដង!');
    }
  },1000);
}

// 13. LIGHTS OUT
function gameLights() {
  state.lights=Array.from({length:9},()=>Math.random()>.5);
  if(state.lights.every(x=>!x)) state.lights[0]=true;

  const grid=document.createElement('div');
  grid.className='tiles';
  $('gameArea').appendChild(grid);

  function draw() {
    grid.innerHTML='';
    state.lights.forEach((on,i)=>{
      const b=document.createElement('button');
      b.textContent=on?'💡':'🌑';
      b.style.background=on?'#68521c':'#10172b';
      b.onclick=()=>{
        const row=Math.floor(i/3);
        const col=i%3;
        const positions=[
          [row,col],[row-1,col],[row+1,col],
          [row,col-1],[row,col+1]
        ];

        positions.forEach(([r,c])=>{
          if(r>=0&&r<3&&c>=0&&c<3) {
            const k=r*3+c;
            state.lights[k]=!state.lights[k];
          }
        });

        draw();

        if(state.lights.every(x=>!x)) {
          addScore(20);
          message('🎉 អ្នកបិទភ្លើងទាំងអស់បាន!');
          grid.querySelectorAll('button').forEach(x=>x.disabled=true);
        }
      };
      grid.appendChild(b);
    });
  }

  note('ចុចអំពូលមួយ ដើម្បីប្ដូរស្ថានភាពវា និងអំពូលជិតខាង។');
  draw();
}

// 14. 2048
function game2048() {
  state.board=Array(16).fill(0);
  state.over=false;

  add2048Tile();
  add2048Tile();

  const grid=document.createElement('div');
  grid.className='tiles';
  $('gameArea').appendChild(grid);

  function add2048Tile() {
    const empty=state.board.map((v,i)=>v===0?i:-1).filter(i=>i>=0);
    if(empty.length) state.board[empty[random(0,empty.length-1)]]=Math.random()<.9?2:4;
  }

  function draw() {
    grid.innerHTML='';
    state.board.forEach(v=>{
      const b=document.createElement('button');
      b.textContent=v||'';
      b.style.background=v?'#4b3c78':'#11172b';
      b.style.fontSize='20px';
      grid.appendChild(b);
    });
  }

  function move(direction) {
    if(state.over) return;

    const old=state.board.join(',');
    const b=state.board.slice();

    for(let r=0;r<4;r++) {
      let ids=[];

      for(let c=0;c<4;c++) {
        if(direction==='left') ids.push(r*4+c);
        if(direction==='right') ids.push(r*4+3-c);
        if(direction==='up') ids.push(c*4+r);
        if(direction==='down') ids.push((3-c)*4+r);
      }

      const values=ids.map(i=>b[i]).filter(Boolean);
      const merged=[];

      for(let i=0;i<values.length;i++) {
        if(values[i]===values[i+1]) {
          merged.push(values[i]*2);
          i++;
        } else {
          merged.push(values[i]);
        }
      }

      while(merged.length<4) merged.push(0);
      ids.forEach((id,i)=>b[id]=merged[i]);
    }

    if(old===b.join(',')) return;

    state.board=b;
    add2048Tile();
    draw();

    if(state.board.some(v=>v>=2048)) {
      state.over=true;
      addScore(100);
      message('🏆 អ្នកឈ្នះ 2048!');
    } else if(!canMove2048()) {
      state.over=true;
      message('ហ្គេមចប់ហើយ! សាកល្បងម្ដងទៀត។');
    }
  }

  function canMove2048() {
    for(let i=0;i<16;i++) {
      if(state.board[i]===0) return true;
      if(i%4!==3&&state.board[i]===state.board[i+1]) return true;
      if(i<12&&state.board[i]===state.board[i+4]) return true;
    }
    return false;
  }

  ['⬅️','⬆️','⬇️','➡️'].forEach((v,i)=>{
    button(v,()=>move(['left','up','down','right'][i]));
  });

  keyHandler=e=>{
    const dirs={
      ArrowLeft:'left',ArrowRight:'right',
      ArrowUp:'up',ArrowDown:'down'
    };
    if(dirs[e.key]) {
      e.preventDefault();
      move(dirs[e.key]);
    }
  };
  document.addEventListener('keydown',keyHandler);

  // Touch swipe for mobile
  let sx=0,sy=0;
  grid.addEventListener('touchstart',e=>{
    sx=e.changedTouches[0].clientX;
    sy=e.changedTouches[0].clientY;
  },{passive:true});

  grid.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-sx;
    const dy=e.changedTouches[0].clientY-sy;
    if(Math.max(Math.abs(dx),Math.abs(dy))<25) return;
    move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
  },{passive:true});

  note('ប្រើប៊ូតុងព្រួញ ឬអូសម្រាមដៃលើក្តារហ្គេម។');
  draw();
}

// 15. SLIDING PUZZLE
function gameSlide() {
  state.board=[1,2,3,4,5,6,7,8,0];

  // Shuffle by making valid moves
  for(let n=0;n<60;n++) {
    const z=state.board.indexOf(0);
    const options=[z-3,z+3,z-1,z+1].filter(i=>
      i>=0&&i<9&&
      !(Math.abs(i-z)===1&&Math.floor(i/3)!==Math.floor(z/3))
    );
    const k=options[random(0,options.length-1)];
    [state.board[z],state.board[k]]=[state.board[k],state.board[z]];
  }

  const grid=document.createElement('div');
  grid.className='tiles';
  $('gameArea').appendChild(grid);

  function draw() {
    grid.innerHTML='';
    state.board.forEach((v,i)=>{
      const b=document.createElement('button');
      b.textContent=v||'';
      if(!v) b.classList.add('empty');

      b.onclick=()=>{
        const z=state.board.indexOf(0);
        const adjacent=[z-3,z+3,z-1,z+1].includes(i);
        const sameRow=Math.floor(i/3)===Math.floor(z/3);

        if(adjacent&&(sameRow||Math.abs(i-z)===3)) {
          [state.board[z],state.board[i]]=[state.board[i],state.board[z]];
          draw();

          if(state.board.join(',')==='1,2,3,4,5,6,7,8,0') {
            addScore(30);
            message('🎉 រៀបលេខបានត្រឹមត្រូវ!');
          }
        }
      };
      grid.appendChild(b);
    });
  }

  note('ចុចលេខនៅជាប់ចន្លោះទទេ ដើម្បីផ្លាស់ទី។');
  draw();
}

// 16. SIMON MEMORY
function gameSimon() {
  const colors=['🔴','🟢','🔵','🟡'];
  state.sequence=[random(0,3)];
  state.position=0;
  state.lock=false;

  question('ចងចាំលំដាប់ពណ៌');
  const status=document.createElement('div');
  status.className='small-note';
  $('gameArea').appendChild(status);

  const controls=document.createElement('div');
  controls.style.width='100%';
  controls.style.display='flex';
  controls.style.justifyContent='center';
  controls.style.flexWrap='wrap';
  controls.style.gap='8px';
  $('gameArea').appendChild(controls);

  function showSequence() {
    state.lock=true;
    state.position=0;
    status.textContent='មើលលំដាប់: '+state.sequence.map(i=>colors[i]).join(' ');
    timeout=setTimeout(()=>{
      status.textContent='ឥឡូវជាវេនអ្នក!';
      state.lock=false;
    },Math.max(1200,state.sequence.length*500));
  }

  colors.forEach((color,i)=>{
    const b=document.createElement('button');
    b.textContent=color;
    b.style.fontSize='27px';
    b.onclick=()=>{
      if(state.lock) return;

      if(i!==state.sequence[state.position]) {
        state.lock=true;
        message('ខុសហើយ! អ្នកបានដល់លំដាប់ '+(state.sequence.length-1));
        return;
      }

      state.position++;

      if(state.position===state.sequence.length) {
        addScore(5);
        state.sequence.push(random(0,3));
        showSequence();
      }
    };
    controls.appendChild(b);
  });

  showSequence();
}

// 17. TRUE OR FALSE
function gameTrueFalse() {
  const questions=[
    ['ព្រះអាទិត្យរះពីទិសខាងកើត',true],
    ['មួយសប្ដាហ៍មាន 7 ថ្ងៃ',true],
    ['2 + 2 = 5',false],
    ['ត្រីអាចរស់នៅក្នុងទឹកបាន',true],
    ['ផែនដីមានព្រះចន្ទពីរ',false],
    ['មួយម៉ោងមាន 60 នាទី',true],
    ['សត្វឆ្មាជាសត្វស្លាប',false],
    ['មួយឆ្នាំមាន 12 ខែ',true]
  ];

  const q=questions[random(0,questions.length-1)];
  question(q[0]);

  button('ពិត ✓',()=>answer(true));
  button('មិនពិត ✕',()=>answer(false));

  function answer(v) {
    if(v===q[1]) {
      addScore(10);
      message('🎉 ចម្លើយត្រឹមត្រូវ!');
    } else {
      message('ចម្លើយខុសហើយ!');
    }
  }
}

// 18. PATTERN GAME
function gamePattern() {
  const patterns=[
    {items:['🔴','🔵','🔴','🔵','🔴'],answer:'🔵',choices:['🔴','🔵','🟢']},
    {items:['⭐','⭐','🌙','⭐','⭐'],answer:'🌙',choices:['⭐','🌙','☀️']},
    {items:['🟩','🟨','🟦','🟩','🟨'],answer:'🟦',choices:['🟩','🟨','🟦']}
  ];

  const p=patterns[random(0,patterns.length-1)];
  question(p.items.join(' ')+' ?');
  note('តើរូបបន្ទាប់ជាអ្វី?');

  p.choices.forEach(c=>{
    button(c,()=>{
      if(c===p.answer) {
        addScore(10);
        message('ត្រឹមត្រូវ!');
      } else {
        message('សាកម្ដងទៀត!');
      }
    });
  });
}

// 19. COIN GAME
function gameCoin() {
  question('🪙 ទាយកាក់');
  note('តើកាក់នឹងចេញក្បាល ឬ កន្ទុយ?');

  ['ក្បាល','កន្ទុយ'].forEach((choice,i)=>{
    button(choice,()=>{
      const result=random(0,1);
      const name=result===0?'ក្បាល':'កន្ទុយ';

      if(i===result) {
        addScore(10);
        message('🎉 ឈ្នះហើយ! ចេញ '+name);
      } else {
        message('ចាញ់ហើយ! ចេញ '+name);
      }
    });
  });
}

// 20. HANGMAN
function gameHangman() {
  const words=['APPLE','TIGER','WATER','HOUSE','BRAIN','PHONE'];
  state.word=words[random(0,words.length-1)];
  state.used=[];
  state.mistakes=0;
  state.finished=false;

  const display=document.createElement('div');
  display.className='big-question';
  $('gameArea').appendChild(display);

  const info=document.createElement('div');
  info.className='small-note';
  $('gameArea').appendChild(info);

  const letters=document.createElement('div');
  letters.style.width='100%';
  letters.style.display='flex';
  letters.style.flexWrap='wrap';
  letters.style.justifyContent='center';
  letters.style.gap='5px';
  $('gameArea').appendChild(letters);

  function draw() {
    display.textContent=state.word.split('').map(x=>
      state.used.includes(x)?x:'_'
    ).join(' ');

    info.textContent='កំហុស: '+state.mistakes+'/6';

    letters.innerHTML='';

    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(letter=>{
      if(state.used.includes(letter)) return;

      const b=document.createElement('button');
      b.textContent=letter;
      b.style.minWidth='37px';
      b.style.padding='7px';
      b.onclick=()=>{
        if(state.finished) return;

        state.used.push(letter);

        if(!state.word.includes(letter)) {
          state.mistakes++;
        }

        if(state.word.split('').every(x=>state.used.includes(x))) {
          state.finished=true;
          addScore(20);
          message('🏆 អ្នកឈ្នះ! ពាក្យគឺ '+state.word);
        } else if(state.mistakes>=6) {
          state.finished=true;
          message('ចប់ហើយ! ពាក្យគឺ '+state.word);
        }

        draw();
      };
      letters.appendChild(b);
    });
  }

  note('ជ្រើសរើសអក្សរដើម្បីរកពាក្យ។');
  draw();
}

// Start website
renderGames();
