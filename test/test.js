// Runs the whole game on a private in-memory chain.
const assert=require('assert'),fs=require('fs'),path=require('path'),ganache=require('ganache'),{ethers}=require('ethers');
global.window={};eval(fs.readFileSync(path.join(__dirname,'../contract-data.js'),'utf8'));const C=window.CONTRACTS;
const E=n=>ethers.parseEther(String(n));let passed=0;const ok=m=>{passed++;console.log('  ok  '+m)};
(async()=>{
 const g=ganache.provider({logging:{quiet:true},chain:{hardfork:'shanghai',chainId:1337},wallet:{totalAccounts:4}});
 const p=new ethers.BrowserProvider(g,undefined,{cacheTimeout:-1});p.pollingInterval=20;
 const [a,b,c]=await Promise.all([0,1,2].map(i=>p.getSigner(i)));
 const rev=async(q,m)=>{let e;try{const t=await q();if(t?.wait)await t.wait()}catch(x){e=x}assert(e,'should revert: '+m);const s=(e.reason||'')+e.message+JSON.stringify(e.info||'')+JSON.stringify(e.data||'');if(m)assert(s.includes(m),'expected "'+m+'" got '+s.slice(0,400))};
 const tx=async q=>(await q).wait();
 const skip=async s=>{await g.request({method:'evm_increaseTime',params:[s]});await g.request({method:'evm_mine',params:[]})};
 const game=await new ethers.ContractFactory(C.ScrapyardBids.abi,C.ScrapyardBids.bytecode,a).deploy();
 const dep=await game.deploymentTransaction().wait();const GA=await game.getAddress();
 const scrap=new ethers.Contract(await game.scrap(),C.ScrapToken.abi,a),items=new ethers.Contract(await game.items(),C.RustlineItems.abi,a);
 console.log('deployment gas',dep.gasUsed.toString());
 const bal=async s=>scrap.balanceOf(s.address);
 assert.equal(await scrap.symbol(),'SCRAP');ok('one deployment creates token and NFT collection');
 await rev(()=>scrap.mint(a.address,1),'Only game');await rev(()=>items.mint(a.address,0,0,1),'Only game');await rev(()=>items.gameTransfer(b.address,a.address,1),'Only game');ok('outsiders cannot mint or move assets');
 for(const s of[a,b,c])await tx(game.connect(s).doDailyJob());
 assert.equal(await bal(a),E(100));await rev(()=>game.doDailyJob(),'already done');ok('daily job pays 100 SCRAP once a day');
 await tx(game.startAuction({gasLimit:300000}));await rev(()=>game.startAuction(),'still running');
 await rev(()=>game.placeBid(1,E(19)),'too low');await rev(()=>game.placeBid(1,E(101)));
 await tx(game.placeBid(1,E(20)));assert.equal(await bal(a),E(80));
 await rev(()=>game.placeBid(1,E(50)),'already lead');await rev(()=>game.connect(b).placeBid(1,E(20.5)),'too low');
 await tx(game.connect(b).placeBid(1,E(21)));assert.equal(await bal(a),E(100));assert.equal(await bal(b),E(79));ok('outbid player is refunded in full');
 await rev(()=>game.connect(b).openContainer(1),'still running');await skip(301);
 await rev(()=>game.placeBid(1,E(60)),'over');await rev(()=>game.openContainer(1),'Not the winner');
 await tx(game.connect(b).openContainer(1,{gasLimit:600000}));await rev(()=>game.connect(b).openContainer(1),'Already opened');
 assert.equal(await bal(b),E(74));const n=Number(await items.nextItemId())-1,lot=await game.lots(1);
 assert.equal(BigInt(n),await game.itemsInside(lot.weight));assert.equal(await items.balanceOf(b.address),BigInt(n));ok('winner opens container and gets '+n+' item(s)');
 const meta=JSON.parse(Buffer.from((await items.tokenURI(1)).split(',')[1],'base64'));assert(meta.attributes.length===3&&meta.image.startsWith('data:image/svg'));ok('metadata valid: '+meta.name);
 await rev(()=>game.sellToShop(1),'Not your');await rev(()=>game.listItem(1,1),'Not your');
 await tx(items.connect(b).transferFrom(b.address,c.address,1));assert.equal(await items.ownerOf(1),c.address);ok('item transfers between wallets');
 await rev(()=>game.connect(c).listItem(1,0),'zero');await tx(game.connect(c).listItem(1,E(40)));assert.equal(await items.ownerOf(1),GA);
 await rev(()=>game.cancelListing(1),'Not your listing');await tx(game.connect(c).cancelListing(1));assert.equal(await items.ownerOf(1),c.address);await rev(()=>game.buyItem(1,E(99)),'Not for sale');
 await tx(game.connect(c).listItem(1,E(40)));await rev(()=>game.buyItem(1,E(39)),'went up');
 let s0=await scrap.totalSupply();await tx(game.buyItem(1,E(40)));
 assert.equal(await items.ownerOf(1),a.address);assert.equal(await bal(a),E(60));assert.equal(await bal(c),E(138));assert.equal(s0-await scrap.totalSupply(),E(2));ok('market sale: seller 95%, 5% burned');
 const r=(await items.items(1)).rarity;await tx(game.sellToShop(1));assert.equal(await bal(a),E(60)+await game.shopPrice(r));await rev(()=>items.ownerOf(1));ok('shop buys and burns the item');
 // 60 more lots
 await skip(86401);await tx(game.doDailyJob());const ty=[0,0,0],rar=[0,0,0];
 for(let i=0;i<60;i++){await tx(game.startAuction({gasLimit:300000}));const id=await game.lotCount();const l=await game.lots(id);assert(l.weight>=20n&&l.weight<=100n&&l.label<8n);ty[Number(l.containerType)]++;
  if(await bal(a)<E(25)){await skip(86401);await tx(game.doDailyJob());if(await bal(a)<E(25))throw 'broke'; await tx(game.startAuction({gasLimit:300000}));continue}
  await tx(game.placeBid(id,E(20)));await skip(301);const f=Number(await items.nextItemId());await tx(game.openContainer(id,{gasLimit:600000}));const t=Number(await items.nextItemId());assert.equal(BigInt(t-f),await game.itemsInside(l.weight));
  for(let k=f;k<t;k++){const x=await items.items(k);assert(x.kind<3n&&x.rarity<3n);rar[Number(x.rarity)]++;await items.tokenURI(k);await tx(game.sellToShop(k))}}
 ok('60 random auctions, types '+ty+' rarities '+rar);
 console.log(passed+' checks passed');process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
