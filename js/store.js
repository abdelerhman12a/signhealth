// Zero PII: codes only. Shape A in-memory session; Shape B IndexedDB on-device only.
(function(){
"use strict";
var IDLE_MS=15*60*1000, timer=null, deadline=0, wipeCb=null;
var session=null, responses=[], summary=null;
function uid(){return "s-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8);}
function touch(onWipe){
  if(onWipe)wipeCb=onWipe;
  deadline=Date.now()+IDLE_MS; clearTimeout(timer);
  timer=setTimeout(function(){var cb=wipeCb;wipeSession(); if(cb)cb();},IDLE_MS);
}
function startSession(packVersion,onWipe){
  session={id:uid(),started_at:new Date().toISOString(),pack_version:packVersion||"0.1.0-prototype",device_id:"tablet-local"};
  responses=[]; summary=null; touch(onWipe); return session;
}
function record(questionId,answerCode,onWipe){
  if(!session)startSession();
  responses=responses.filter(function(r){return r.question_id!==questionId;});
  responses.push({session_id:session.id,question_id:questionId,answer_code:answerCode,answered_at:new Date().toISOString()});
  touch(onWipe);
}
function makeSummary(fields){
  summary=Object.assign({session_id:session?session.id:null,generated_at:new Date().toISOString()},fields||{});
  return summary;
}
function wipeSession(){session=null;responses=[];summary=null;clearTimeout(timer);deadline=0;wipeCb=null;}
function idleSecondsLeft(){return deadline?Math.max(0,Math.round((deadline-Date.now())/1000)):0;}

// ---- Shape B IndexedDB (fallback: localStorage if IDB unavailable) ----
function idb(){
  return new Promise(function(resolve,reject){
    if(!window.indexedDB)return reject(new Error("no-idb"));
    var req=indexedDB.open("signhealth_patient_db",1);
    req.onupgradeneeded=function(){var db=req.result;
      ["Profile","PackRef","RequestLog"].forEach(function(s){if(!db.objectStoreNames.contains(s))db.createObjectStore(s,{keyPath:"key"});});};
    req.onsuccess=function(){resolve(req.result);}; req.onerror=function(){reject(req.error);};
  });
}
function idbPut(store,key,value){
  return idb().then(function(db){return new Promise(function(res,rej){
    var tx=db.transaction(store,"readwrite"); tx.objectStore(store).put({key:key,value:value});
    tx.oncomplete=res; tx.onerror=function(){rej(tx.error);};});})
  .catch(function(){localStorage.setItem("sh:"+store+":"+key,JSON.stringify(value));});
}
function idbGet(store,key){
  return idb().then(function(db){return new Promise(function(res,rej){
    var rq=db.transaction(store).objectStore(store).get(key);
    rq.onsuccess=function(){res(rq.result?rq.result.value:null);}; rq.onerror=function(){rej(rq.error);};});})
  .catch(function(){var v=localStorage.getItem("sh:"+store+":"+key);return v?JSON.parse(v):null;});
}
function saveProfile(p){p.updated_at=new Date().toISOString();return idbPut("Profile","me",p).then(function(){return p;});}
function loadProfile(){return idbGet("Profile","me");}
function savePackRef(r){return idbPut("PackRef","current",r);}
function logRequest(code){return idbPut("RequestLog",code+":"+Date.now(),{request_code:code,ts:new Date().toISOString()});}
function exportProfileCode(profile){
  var json=JSON.stringify(profile||{});
  return btoa(unescape(encodeURIComponent(json)));
}
function importProfileCode(code){
  var raw=JSON.parse(decodeURIComponent(escape(atob(String(code).trim()))));
  if(!raw||typeof raw!=="object"||Array.isArray(raw))throw new Error("invalid profile");
  var allowed=["severe_pain","one_handed","vision","low_literacy","hard_hearing","child","distressed","prefers_human"];
  var p={locale:["esl","ar","en"].indexOf(raw.locale)>-1?raw.locale:"esl",
   one_handed:!!raw.one_handed,literacy_level:raw.literacy_level==="low"?"low":"standard",
   residual_hearing:!!raw.residual_hearing,pain_level:Math.max(0,Math.min(5,Number(raw.pain_level)||0)),
   is_child:!!raw.is_child,distressed:!!raw.distressed,prefers_human:!!raw.prefers_human,
   conditions:Array.isArray(raw.conditions)?raw.conditions.filter(function(c){return allowed.indexOf(c)>-1;}):[]};
  return saveProfile(p);
}
window.SHStore={startSession:startSession,record:record,makeSummary:makeSummary,wipeSession:wipeSession,
 idleSecondsLeft:idleSecondsLeft,touch:touch,
 getSession:function(){return session;},getResponses:function(){return responses.slice();},getSummary:function(){return summary;},
 saveProfile:saveProfile,loadProfile:loadProfile,savePackRef:savePackRef,logRequest:logRequest,
 exportProfileCode:exportProfileCode,importProfileCode:importProfileCode,IDLE_MS:IDLE_MS};
})();
