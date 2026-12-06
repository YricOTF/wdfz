/* 里世界 3D · 开场的黑液载入画面 */
'use strict';

var SceneLoading=(function(){
  var overlay=document.getElementById('sceneLoading');
  var status=overlay.querySelector('[role="status"]');
  var phase=0, target=0, nextAt=0, timer=0, onReveal=null;
  var hold=[0,150,440,440,390,230];
  var prompts=['',status.textContent,'正在搭建场景……','正在绘制画面……','即将进入……'];
  var reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');

  function paintFront(){
    var canvas=document.getElementById('loadingFront'), ctx=canvas.getContext('2d');
    if(!ctx)return;
    var edge='M0 43 C34 48 58 32 84 43 C108 54 110 74 128 83 C148 93 169 81 175 65'
      +' C184 41 200 45 222 55 C248 67 274 60 293 53 C328 38 351 31 385 43'
      +' C416 54 421 63 448 56 C479 48 497 49 509 72 C524 104 559 104 575 76'
      +' C591 48 606 46 632 49 C672 54 701 39 733 38 C773 35 780 54 806 53'
      +' C829 52 851 41 871 52 C887 61 893 82 911 79 C930 77 921 53 950 49'
      +' C982 45 989 56 1017 59 C1054 63 1066 38 1101 39 C1143 40 1158 61 1200 53';
    var body=new Path2D(edge+' V0 H0 Z');
    var depth=ctx.createLinearGradient(0,0,0,100);
    depth.addColorStop(0,'#030303');
    depth.addColorStop(.52,'#080706');
    depth.addColorStop(1,'#0d0b0a');
    ctx.fillStyle=depth;
    ctx.fill(body);

    ctx.save();
    ctx.clip(body);
    var rim=ctx.createLinearGradient(0,0,1200,0);
    rim.addColorStop(0,'#211a17');
    rim.addColorStop(.13,'#473b34');
    rim.addColorStop(.31,'#1a1615');
    rim.addColorStop(.45,'#504239');
    rim.addColorStop(.65,'#221c1a');
    rim.addColorStop(.76,'#422f2b');
    rim.addColorStop(1,'#2a211e');
    ctx.strokeStyle=rim;
    ctx.lineWidth=3;
    ctx.stroke(new Path2D(edge));
    ctx.strokeStyle='rgba(151,127,111,.18)';
    ctx.lineWidth=1.5;
    ctx.lineCap='round';
    ctx.stroke(new Path2D('M105 24 C121 32 117 51 136 65 M302 37 C326 27 344 29 368 35'
      +' M495 45 C521 49 513 68 532 81 C542 88 551 85 556 80'
      +' M649 40 C677 39 692 30 712 30 M878 51 C890 56 892 66 904 69'
      +' M1046 49 C1063 44 1073 31 1095 31'));
    ctx.restore();
  }

  function showPhase(value,prompt){
    phase=value;
    overlay.dataset.phase=value;
    prompt=prompt||prompts[value];
    if(prompt&&status.textContent!==prompt)status.textContent=prompt;
    nextAt=performance.now()+(reducedMotion.matches?0:hold[value]);
  }
  function hide(){
    clearTimeout(timer);
    timer=phase=target=0;
    onReveal=null;
    overlay.hidden=true;
    var menu=document.getElementById('menu');
    if(menu)menu.inert=false;
  }
  function queue(){
    if(timer||phase>=target)return;
    timer=setTimeout(function(){
      timer=0;
      if(phase===5){
        var reveal=onReveal;
        hide();
        if(reveal)reveal();
        return;
      }
      showPhase(phase+1);
      queue();
    },Math.max(0,nextAt-performance.now()));
  }
  function advance(value){
    if(!phase)return;
    target=Math.max(target,value);
    queue();
  }

  paintFront();
  return {
    begin:function(prompt){
      if(phase)return false;
      showPhase(1,prompt);
      target=1;
      overlay.hidden=false;
      var menu=document.getElementById('menu');
      if(menu)menu.inert=true;
      return true;
    },
    assetsReady:function(){advance(2);},
    sceneBuilt:function(){advance(3);},
    finish:function(reveal){
      onReveal=reveal;
      advance(6);
    },
    hide:hide
  };
})();
SceneLoading.begin();
