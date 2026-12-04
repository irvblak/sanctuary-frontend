(() => {
"use strict";
function vaultCache(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open("sanctuaryStudioCache",1);
    request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains("canvases"))request.result.createObjectStore("canvases")};
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||new Error("Canvas cache could not be opened."));
  });
}
async function cacheCanvasState(id,state){
  const db=await vaultCache();
  try{
    await new Promise((resolve,reject)=>{
      const tx=db.transaction("canvases","readwrite");
      tx.objectStore("canvases").put(state,id);
      tx.oncomplete=resolve;
      tx.onabort=()=>reject(tx.error||new Error("Canvas cache could not be written."));
    });
  }finally{
    db.close();
  }
}
function lightweightHandoff(handoff){
  const payload={...(handoff.event_payload||{})};
  delete payload.canvas_data;
  delete payload.notice_body_html;
  delete payload.notice_body;
  delete payload.body_html;
  delete payload.body;
  delete payload.notice_media;
  return {...handoff,event_payload:payload};
}
function lightweightVaultItem(item){
  const copy={...item,project:{...(item?.project||{})}};
  delete copy.project.state;
  if(copy.project.datedHandoff){
    copy.project.datedHandoff=lightweightHandoff(copy.project.datedHandoff);
  }
  return copy;
}

async function stage(id,item){
  if(item?.project?.state)await cacheCanvasState(id,item.project.state);
  const metadata=lightweightVaultItem(item);
  sessionStorage.setItem("sanctuaryVaultOpenWork",JSON.stringify(metadata));
  return metadata;
}
window.SanctuaryVaultCanvasHandoff={stage,lightweightHandoff};
})();
