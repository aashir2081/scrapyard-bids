// Presentation only. Watches what the game writes on screen and dresses it up.
// It never calls the game, the wallet or the contract, and every element keeps its original text.
{
  const $=id=>document.getElementById(id),el=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;return e};
  const watch=(n,f)=>{const o=new MutationObserver(()=>{o.disconnect();try{f()}finally{on()}}),on=()=>o.observe(n,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["hidden"]});f();on()};
  const swap=(n,parts)=>n.replaceChildren(...parts);
  const play=$("play"),d=play.dataset;let topBid="",lot="",wasMe=false,state="",purse="";

  watch($("connect"),()=>{document.body.dataset.wallet=/^0x/.test($("connect").textContent)?"on":"off"});

  watch($("balance"),()=>{const n=$("balance"),m=n.textContent.match(/^([\d.,]+)( SCRAP)$/);if(!m||n.children.length)return;
    const b=el("b",m[1]);if(purse&&purse!==m[1])b.dataset.tick="";purse=m[1];swap(n,[b,m[2]])});

  watch($("lotTitle"),()=>{const n=$("lotTitle"),m=n.textContent.match(/^(Container \d+)(: )(.+)$/);if(m&&!n.children.length)swap(n,[el("span",m[1],"no"),el("span",m[2],"vh"),m[3]])});

  watch($("lotInfo"),()=>{
    const dd=$("lotInfo").querySelectorAll("dd");if(!dd.length)return;
    let m=dd[1].textContent.match(/^(\d+ kg)(, )(.+)$/);if(m)swap(dd[1],[m[1],el("span",m[2],"vh"),el("i",m[3])]);
    const t=dd[2].textContent,me=/ by you$/.test(t),id=$("lotTitle").textContent;m=t.match(/^([\d.,]+)( SCRAP)( by .+)$/);
    if(id!==lot){lot=id;wasMe=false;topBid="";delete d.outbid}
    if(m){const b=el("b",m[1]);if(topBid&&topBid!==m[1])b.dataset.tick="";topBid=m[1];swap(dd[2],[b,el("u",m[2]),el("i",m[3])])}
    if(me){wasMe=true;delete d.outbid}else if(wasMe&&m)d.outbid="";
    d.lead=me?"me":m?"other":"none"});

  const phase=()=>{const t=$("timer").textContent,s=$("clock").hidden?"empty":t==="Sold"?"sold":t==="No sale"?"nosale":"live";if(s===state)return;
    if(state==="live"&&(s==="sold"||s==="nosale"))d.stamp="";else delete d.stamp;if(s!=="live")delete d.outbid;state=s;d.state=s};
  watch($("clock"),phase);

  watch($("market"),()=>{for(const s of $("market").querySelectorAll(".item>span")){const m=s.textContent.match(/^([\d.,]+)( SCRAP from .+)$/);if(m&&!s.children.length)swap(s,[el("b",m[1]),m[2]])}});
}
