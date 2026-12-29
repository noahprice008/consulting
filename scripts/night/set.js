window.shoot=async(o)=>{const e=window.office;cancelAnimationFrame(e.raf);e.loop=()=>{};window.requestAnimationFrame=()=>0;
 const T=window.T3||(window.T3=await import('/node_modules/.vite/deps/three.js'));
 const s=e.scene,r=e.renderer,c=e.camera;
 e.night=e.nightGoal=o.night??1;e.keepRoof=true;e.out=true;e.roofK=1;
 e.still={p:o.p,look:o.l,fov:o.f};r.setPixelRatio(1);r.setSize(o.w,o.h,false);e.size={w:o.w,h:o.h};e.sizeShade?.();c.aspect=o.w/o.h;c.fov=o.f;c.updateProjectionMatrix();
 e.world.setRoof(1);e.light();r.shadowMap.needsUpdate=true;e.frameCamera();window.after(e,T,o);c.updateMatrixWorld();e.sortOut();for(const f of e.flags)f.visible=false;
 e.scene.traverse(q=>{if(q.material?.map&&q.material.map===e.board?.tex)q.visible=false;
  if(q.isInstancedMesh&&q.customDepthMaterial&&q.geometry.attributes.clip){const m=new T.Matrix4(),v=new T.Vector3();for(let i=0;i<q.count;i++){q.getMatrixAt(i,m);v.setFromMatrixPosition(m);if(o.on===false||Math.abs(v.x-25)>1.2||Math.abs(v.z-15.8)>1.2){m.makeScale(0,0,0);q.setMatrixAt(i,m)}}q.instanceMatrix.needsUpdate=true}
  if(q.isInstancedMesh&&!q.customDepthMaterial&&q.count<=12&&o.nocars!==false){let far=0;const m=new T.Matrix4(),v=new T.Vector3();for(let i=0;i<q.count;i++){q.getMatrixAt(i,m);v.setFromMatrixPosition(m);if(v.z>25.5&&v.z<34&&v.x>9)far++}if(far)window.__c=(window.__c||0)+1,q.visible=false}});
 e.draw();if(!o.nosmooth)e.smooth?.apply(r);return r.domElement.toDataURL('image/png')};
window.after=(e,T,o)=>{const s=e.scene,L=e.lights,on=o.on!==false;
 for(const f of e.flags)f.visible=false;for(const m of e.alarms||[])m.opacity=0;
 for(const w of [...e.walkers,...e.drinkers])w.fig.root.visible=false;
 const jobs=[...e.seatedReady];
 if(!e._seat){e._seat=true;for(const j of jobs)if(j!==o.keep)e.crowd.show(j,false);}
 if(!on)e.crowd.show(o.keep,false);else e.crowd.show(o.keep,true);
 e.kit.detail.stale=true;
 const c=e.world.ceiling;c.children.forEach((q,i)=>{if(q.material?.emissiveIntensity)q.material.emissiveIntensity=o.ceil??0.01;else q.visible=false});
 s.traverse(q=>{for(const m of [].concat(q.material||[])){if(m.emissive&&m.emissive.getHex()===0xffc98a){m.emissiveIntensity=0;m.opacity=o.pane??.16;m.envMapIntensity=.7}if(m.emissive&&m.emissive.getHex()===0xffc879)m.emissiveIntensity=o.town??0.05}});
 for(const m of [...e.kit.screens,e.kit.blockedScreen,e.kit.overdueScreen])m.color.setScalar(.03);
 e.kit.bulb.color.setHex(o.bulb??0x2a2620);e.kit.pool.opacity=0;
 e.world.group.traverse(q=>{if(q.isInstancedMesh&&q.renderOrder===6)q.visible=false});
 if(e.board){const b=e.board;for(const k of Object.values(b))if(k&&k.isMesh)k.visible=false}
 L.hemi.intensity=o.hemi??.3;L.hemi.color.setHex(0x6d88cc);L.hemi.groundColor.setHex(0x141b2c);L.fill.intensity=o.fill??.05;s.environmentIntensity=o.env??.07;L.sun.intensity=o.sun??.55;L.sun.color.setHex(0x8fabec);if(o.day){L.hemi.color.setHex(0xfff1df);L.hemi.groundColor.setHex(0xb09a80);L.sun.color.setHex(0xffc98a);}if(o.dir)L.sun.position.set(...o.dir);
 if(!e._lamps){const g=e._lamps=new T.Group();for(const [x,y,z,i] of [[25,3.0,14.6,1],[25,2.9,17.8,.7],[22,2.9,16,.4],[28.4,2.9,16,.4]]){const p=new T.PointLight(0xffbf78,34*i,12,1.7);p.position.set(x,y,z);p.castShadow=true;p.shadow.mapSize.set(1024,1024);p.shadow.bias=-.002;p.userData.i=i;g.add(p)}
  const strip=new T.MeshBasicMaterial({color:0xffe2b0,toneMapped:false});for(const z of [14.8,17.8])for(const x of [21.6,24.8,28.1]){const q=new T.Mesh(new T.BoxGeometry(1.5,.03,.16),strip);q.position.set(x,3.35,z);g.add(q)}
  for(const k of [-1,1]){const q=new T.Mesh(new T.PlaneGeometry(.6,.345),new T.MeshBasicMaterial({map:e.kit.screens[k<0?0:1].map,toneMapped:false,color:0xe8eef8}));q.position.set(25+k*.35,.76+.172+.179,14.9+.02);q.rotation.y=-k*.13;g.add(q)}
  const ceil=new T.Mesh(new T.PlaneGeometry(9.8,7.2).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xb98d5c}));ceil.position.set(25,3.37,16.3);g.add(ceil);s.add(g)}
 e._lamps.visible=on;for(const p of e._lamps.children)if(p.isLight)p.intensity=34*p.userData.i*(o.lamp??1);
 if(o.exp)e.renderer.toneMappingExposure=o.exp;
};
