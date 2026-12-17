import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {scene} from './engine.js'
// Browser-only effects such as aerial perspective and water reflection are left out of the interchange file.
export async function saveModel(diningOnly=false){
 const base=new T.Scene(),groups={}
 const single=typeof diningOnly==='object'&&diningOnly?.name
 base.name='Kaili'
 for(const m of scene.children){
  const key=m.name,parts=m.userData.parts
  if((diningOnly===true||single)&&!parts)continue
  if(key==='Kaili_Terrain'){const m2=m.clone();m2.material=new T.MeshStandardMaterial({map:m.material.map,vertexColors:true});base.add(m2);continue}
  if(key==='Flag'){base.add(m.clone());continue}
  if(!parts||['city','ridge','ao'].includes(key))continue
  const mat=m.material,g=m.geometry,leaf=key.startsWith('leaf')
  let f=new T.MeshStandardMaterial({name:key,side:T.DoubleSide,vertexColors:mat.vertexColors,color:mat.color,map:mat.map,transparent:mat.transparent,opacity:mat.opacity,alphaTest:mat.alphaTest,roughness:key==='glass'?.28:.89,metalness:key==='glass'?.18:0})
  if(key==='glass')f.color.set(0x97bacb)
  for(let {name,start,end} of parts){
   if(single&&name!==single||name==='Surroundings'||diningOnly===true&&!name.startsWith('第一二食堂'))continue
   const parent=groups[name]??=new T.Group()
   parent.name=name
   let geo=new T.BufferGeometry()
   for(let attr of ['position','color','normal','uv']){
    if(attr==='uv'&&!mat.map||attr==='color'&&!mat.vertexColors)continue
    const source=g.attributes[attr],n=source.itemSize
    geo.setAttribute(attr,new T.BufferAttribute(source.array.slice(start*n,end*n),n))
   }
   let a=geo.attributes.position.array,ind=[]
   if(single)for(let i=0;i<a.length;i+=3){
    a[i]-=diningOnly.x;a[i+1]=Math.max(-.12,a[i+1]-diningOnly.b);a[i+2]-=diningOnly.z
   }
   const eq=(i,j)=>a[i*3]===a[j*3]&&a[i*3+1]===a[j*3+1]&&a[i*3+2]===a[j*3+2]
   for(let i=0;i<end-start;i+=4){
    if(single&&[0,1,2,3].every(j=>a[(i+j)*3+1]<-.119))continue
    if(key==='grass'&&Math.abs(a[i*3])>1000)continue
    if(leaf&&(a[i*3]<-250||a[i*3]>602||a[i*3+2]<-302||a[i*3+2]>135))continue
    if(!eq(i,i+1)&&!eq(i+1,i+2))ind.push(i,i+1,i+2)
    if(!eq(i+2,i+3)&&!eq(i,i+3))ind.push(i,i+2,i+3)
   }
   if(!ind.length)continue
   // Avoid exporting unused background vertices that enlarge the import bounds.
   if(single||leaf||key==='grass'){
    const ids=Array.from(new Set(ind)),lookup=new Map(ids.map((id,i)=>[id,i]))
    for(const [name,attr] of Object.entries(geo.attributes)){
     let n=attr.itemSize,values=new Float32Array(ids.length*n)
     ids.forEach((old,i)=>{for(let j=0;j<n;j++)values[n*i+j]=attr.array[n*old+j]})
     geo.setAttribute(name,new T.BufferAttribute(values,n))
    }
    ind=ind.map(i=>lookup.get(i))
   }
   geo.setIndex(ind)
   let mesh=new T.Mesh(geo,f);mesh.name=name+'_'+key
   parent.add(mesh)
  }
 }
 for(let group of Object.values(groups)){if(diningOnly===true)group.position.set(5,-16.96,154);base.add(group)}
 let buffer=await new GLTFExporter().parseAsync(base,{binary:true,maxTextureSize:4096})
 let link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}));link.download='Kaili.glb';if(single){URL.revokeObjectURL(link.href);return await new Promise(resolve=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob([buffer]))})}link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
