// Modelos de apresentação, em metros. Os perfis são proporções conceituais.
import sharp from 'sharp';
import {mkdir, writeFile} from 'node:fs/promises';

const collection = [
  {id:'fluir',name:'FLUIR',amount:'100 ml',radius:.0215,height:.095,color:[.47,.19,.025],kind:'pump'},
  {id:'essencia',name:'ESSÊNCIA',amount:'30 ml',radius:.016,height:.056,color:[.60,.28,.19],kind:'dropper'},
  {id:'manto',name:'MANTO',amount:'50 g',radius:.034,height:.029,color:[.80,.68,.52],kind:'jar'}
];
const output = new URL('../public/modelos/',import.meta.url);
await mkdir(output,{recursive:true});

async function make(product) {
  const {id,name,amount,radius:r,height:h,color,kind}=product;
  const glass=kind!=='jar';
  const parts=[];
  let byteLength=0;
  const gltf={
    asset:{version:'2.0',generator:'Ateliê digital MATÉRIA'},
    scene:0,scenes:[{name, nodes:[]}],nodes:[],meshes:[],bufferViews:[],accessors:[],
    buffers:[],images:[],textures:[{source:0}],materials:[],
    ...(glass?{extensionsUsed:['KHR_materials_transmission']}:{})
  };
  function view(bytes,target) {
    const pad=(4-byteLength%4)%4;
    if(pad) {parts.push(Buffer.alloc(pad));byteLength+=pad;}
    const offset=byteLength;
    parts.push(bytes);byteLength+=bytes.length;
    return gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,...(target?{target}:{})})-1;
  }
  function accessor(values,width,index=false) {
    const array=index?new Uint16Array(values):new Float32Array(values);
    const acc={bufferView:view(Buffer.from(array.buffer),index?34963:34962),componentType:index?5123:5126,
      count:array.length/width,type:['','SCALAR','VEC2','VEC3'][width]};
    if(width===3) {
      acc.min=[Infinity,Infinity,Infinity];acc.max=[-Infinity,-Infinity,-Infinity];
      array.forEach((v,i)=>{const axis=i%3;acc.min[axis]=Math.min(acc.min[axis],v);acc.max[axis]=Math.max(acc.max[axis],v);});
    }
    return gltf.accessors.push(acc)-1;
  }
  function mesh(label,position,normal,uv,indices,material) {
    const attributes={POSITION:accessor(position,3),NORMAL:accessor(normal,3)};
    if(uv) attributes.TEXCOORD_0=accessor(uv,2);
    const meshIndex=gltf.meshes.push({name:label,primitives:[{attributes,indices:accessor(indices,1,true),material}]})-1;
    gltf.scenes[0].nodes.push(gltf.nodes.push({name:label,mesh:meshIndex})-1);
  }
  function material(label,rgb,rough,metal=0,extra={}) {
    return gltf.materials.push({name:label,pbrMetallicRoughness:{baseColorFactor:[...rgb,1],roughnessFactor:rough,metallicFactor:metal},...extra})-1;
  }
  // Revolve a bottom-to-top profile about Y. Radius changes also generate the bevel normals.
  function lathe(label,profile,mat,arc=2*Math.PI,offset=0,withUV=false) {
    const pos=[],norm=[],uv=[],ind=[];
    const sides=64;
    for(const [row,[rad,y]] of profile.entries()) {
      const prev=profile[Math.max(0,row-1)],next=profile[Math.min(profile.length-1,row+1)];
      const dy=next[1]-prev[1],dr=next[0]-prev[0],length=Math.hypot(dy,dr)||1;
      for(let step=0;step<=sides;step++){
        const u=step/sides,theta=u*arc+offset,s=Math.sin(theta),c=Math.cos(theta);
        pos.push(rad*s,y,rad*c);norm.push(dy*s/length,-dr/length,dy*c/length);
        if(withUV) uv.push(u,1-row/(profile.length-1));
        if(row && step) {
          const d=row*(sides+1)+step,a=d-sides-2,b=a+1;
          if(profile[row-1][0]>0) ind.push(a,b,d);
          if(rad>0) ind.push(a,d,d-1);
        }
      }
    }
    mesh(label,pos,norm,withUV?uv:null,ind,mat);
  }
  const body=material(glass?'Vidro tonalizado':'Marfim fosco',color,glass ? .15 : .65,0,glass?{extensions:{KHR_materials_transmission:{transmissionFactor:.48}}}:{});
  const cap=material(kind==='jar'?'Tampa marfim':'Acabamento escuro',glass?[.048,.031,.023]:color,glass ? .24 : .57,glass ? .42 : 0);
  lathe('Corpo',[[0,0],[r*.93,0],[r,.002],[r,h-.002],[r*.96,h],[0,h]],body);
  if(kind==='jar') {
    lathe('Tampa',[[0,h+.0002],[r*.96,h+.0002],[r,h+.0013],[r,h+.014],[r*.96,h+.015],[0,h+.015]],cap);
  } else {
    const collar=r*.66,top=h+(kind==='pump' ? .028 : .020);
    lathe('Colar',[[0,h],[collar-.001,h],[collar,h+.001],[collar,top-.001],[collar-.001,top],[0,top]],cap);
    if(kind==='dropper') {
      const rubber=material('Bulbo fosco',[.028,.025,.022],.71);
      lathe('Bulbo',[[0,top],[.0075,top],[.006,top+.005],[.0057,top+.019],[.0049,top+.023],[.0031,top+.025],[0,top+.0255]],rubber);
    } else {
      lathe('Pistão',[[0,top],[.0065,top],[.0065,top+.009],[0,top+.009]],cap);
      // Elliptic sections follow the rounded pump spout from the piston to its tip.
      const rings=[[-.008,.001,.001,0],[-.007,.007,.003,0],[.002,.008,.0032,.001],[.018,.006,.0027,0],[.027,.0045,.0023,-.002],[.029,.0035,.0018,-.003]];
      const pos=[],norm=[],idx=[],sides=24;
      for(const [i,[x,rz,ry,drop]] of rings.entries()) {
        for(let s=0;s<=sides;s++) {
          const angle=s/sides*2*Math.PI,c=Math.cos(angle),v=Math.sin(angle);
          pos.push(x,top+.009+drop+ry*c,rz*v);const len=Math.hypot(c/ry,v/rz);
          norm.push(0,c/ry/len,v/rz/len);
          if(i && s){const d=i*(sides+1)+s,a=d-sides-2;idx.push(a,a+1,d,a,d,d-1);}
        }
      }
      for(const end of [0,rings.length-1]) {
        const first=end*(sides+1);
        for(let s=1;s<sides-1;s++) idx.push(first,...(end?[first+s,first+s+1]:[first+s+1,first+s]));
      }
      mesh('Acionador',pos,norm,null,idx,cap);
    }
  }
  const ink=glass?'#fff1d7':'#33251e';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="720" height="660" viewBox="0 0 720 660"><g text-anchor="middle" fill="'+ink+'" font-family="Georgia,serif"><text x="360" y="260" font-size="94">MATÉRIA</text><text x="360" y="365" font-size="44" letter-spacing="8">'+name+'</text><text x="360" y="565" font-size="41">'+amount+'</text></g></svg>';
  const png=await sharp(Buffer.from(svg)).png().toBuffer();
  gltf.images.push({bufferView:view(png),mimeType:'image/png'});
  const print=gltf.materials.push({name:'Serigrafia',alphaMode:'BLEND',pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.68}})-1;
  lathe('Identidade impressa',[[r+.00006,h*.06],[r+.00006,h*.88]],print,2.72,-1.36,true);
  gltf.buffers.push({byteLength});
  const json=Buffer.from(JSON.stringify(gltf)),bin=Buffer.concat(parts);
  const padded=(n)=>Math.ceil(n/4)*4;
  const result=Buffer.alloc(28+padded(json.length)+padded(bin.length));
  result.write('glTF');result.writeUInt32LE(2,4);result.writeUInt32LE(result.length,8);
  result.writeUInt32LE(padded(json.length),12);result.write('JSON',16);result.fill(32,20,20+padded(json.length));json.copy(result,20);
  const offset=20+padded(json.length);result.writeUInt32LE(padded(bin.length),offset);result.write('BIN\0',offset+4);bin.copy(result,offset+8);
  await writeFile(new URL(id+'.glb',output),result);
}
await Promise.all(collection.map(make));
