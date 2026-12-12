import bpy,math,sys,os
from pathlib import Path
root=Path(__file__).resolve().parent
from math import *
from mathutils import Vector,Matrix,Quaternion
args=sys.argv[sys.argv.index('--')+1:]
item=args[0]; size=int(args[1]); samples=int(args[2]); sc=bpy.context.scene
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=samples;sc.cycles.use_denoising=False
sc.render.resolution_x=size;sc.render.resolution_y=size;sc.render.resolution_percentage=100
sc.render.film_transparent=True;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
sc.cycles.adaptive_threshold=.015;sc.cycles.max_bounces=7; sc.cycles.glossy_bounces=6
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - High Contrast'
sc.render.filepath=str(root/(item+'.png'))
sc.world=bpy.data.worlds.new("studio");sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.083,.088,.098,1)
def make(name,col,rough,metal=1,brush='',bump=.12):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
 b=n.get('Principled BSDF');b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
 def new(type):return n.new("ShaderNode"+type)
 if brush:
  coords=new('TexCoord')
  if brush=='radial':
   uv=new('VectorMath');uv.operation="MULTIPLY";uv.inputs[1].default_value=(1,1,0);l.new(coords.outputs['Object'],uv.inputs[0])
   dist=new('VectorMath');dist.operation="LENGTH";l.new(uv.outputs[0],dist.inputs[0]);vec=dist.outputs[1]
  elif brush=='axial':
   sep=new('SeparateXYZ');l.new(coords.outputs['Object'],sep.inputs[0]);vec=sep.outputs['Z']
  else:vec=coords.outputs['Object']
  noise=new('TexNoise');noise.inputs['Scale'].default_value=14 if brush!='cast' else 13;noise.inputs['Detail'].default_value=3;l.new(vec,noise.inputs[0])
  rg=new('MapRange');rg.inputs[3].default_value=max(.04,rough-.14);rg.inputs[4].default_value=rough+.14;l.new(noise.outputs[0],rg.inputs[0]);l.new(rg.outputs[0],b.inputs['Roughness'])
  bu=new('Bump');bu.inputs[0].default_value=bump;bu.inputs[1].default_value=.023;l.new(noise.outputs[0],bu.inputs["Height"]);l.new(bu.outputs[0],b.inputs['Normal'])
  if brush!='cast':
   tang=new("Tangent");tang.direction_type='RADIAL';tang.axis='Z';l.new(tang.outputs[0],b.inputs['Tangent'])
   b.inputs["Anisotropic"].default_value=.55;b.inputs["Anisotropic Rotation"].default_value=.25
 return m
steel=(.69,.72,.77)
face=make("ground",steel,.244,1,'radial',.12)
wall=make("satin",(.50,.52,.55),.19,1,'axial',.05)
rim=make('polished',steel,.12)
chrome=make('balls',(.84,.87,.92),.094)
cage=make('cage',(.49,.47,.445),.26)
black=make('dark',(.065,.062,.062),.39,.68)
ink=make('marking',(.085,.083,.08),.48,.45)
cast=make('forged',(.48,.50,.53),.33,1,'cast',.54)
allmat=[face,wall,rim,chrome,cage,black,ink,cast]
def mesh(name,vs,fs,mats,smooth=True):
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob)
 for m in allmat:me.materials.append(m)
 for i,poly in enumerate(me.polygons):poly.use_smooth=smooth;poly.material_index=mats[i%len(mats)]
 return ob
def bevel(ob,w,segs=4):
 m=ob.modifiers.new('Edge','BEVEL');m.width=w;m.segments=segs;m.limit_method='ANGLE';m.angle_limit=.44;m.harden_normals=True
 ob.modifiers.new('Normals','WEIGHTED_NORMAL')
 return ob
def lathe(name,points,steps=320,func=None):
 vs=[];fs=[];mats=[];k=len(points)
 for j in range(steps):
  a=j*2*pi/steps
  for i,(r,z,m) in enumerate(points):
   if func:r,z=func(a,r,z,i)
   vs.append((r*cos(a),r*sin(a),z))
   nxt=(i+1)%k;j1=(j+1)%steps
   fs.append((j*k+i,j1*k+i,j1*k+nxt,j*k+nxt));mats.append(m)
 return mesh(name,vs,fs,mats)
def sphere(pos,r,m,flat=1):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=r,location=pos)
 o=bpy.context.object;o.data.materials.append(m);o.scale[2]=flat
 for p in o.data.polygons:p.use_smooth=True
 return o
def text(s,r,a,sz,z,space=.78,material=ink):
 ft=bpy.data.fonts.load(os.getenv('DATAFIX_FONT','/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'))
 for i,c in enumerate(s):
  if c==' ':continue
  b=radians(a)-(i-.5*(len(s)-1))*space*sz/r
  crv=bpy.data.curves.new('engraving','FONT');crv.body=c;crv.align_x='CENTER';crv.align_y='CENTER';crv.size=sz;crv.font=ft
  o=bpy.data.objects.new(c,crv);sc.collection.objects.link(o);o.location=(r*cos(b),r*sin(b),z);o.rotation_euler[2]=b-pi/2;crv.materials.append(material)
def bearing():
 outer=[(23.50,-6.18,1),(23.5,6.18,2),(23.44,6.50,2),(23.24,6.79,2),(23,6.94,2),(22.71,7,0),(19.88,7,2),(19.63,6.94,2),(19.51,6.70,1),(19.51,6.20,2),(19.7,6.05,5),(19.7,5.80,4),(19.39,5.59,1),(19.39,3.22,2)]
 for ii in range(41):
  t=radians(51-102*ii/40);outer.append((16.75+4.14*cos(t),4.14*sin(t),2))
 outer.extend([(19.39,-3.25,1),(19.39,-5.6,4),(19.7,-5.8,4),(19.7,-6.05,1),(19.51,-6.22,1),(19.51,-6.72,2),(19.8,-7,0),(22.8,-7,2),(23.35,-6.79,2)])
 inner=[(33.5-r,-z,m) for r,z,m in outer]
 for nm,p in [('outer',outer),('inner',inner)]:
  ob=lathe(nm,p,512);bevel(ob,.039,3)
  for f in ob.data.polygons:
   if f.material_index==0:f.use_smooth=False
 # steel ball separator, stamped metal scallops and rivets
 num=8;R=16.75;off=.175
 for i in range(num):
  a=i*2*pi/num+off;sphere((R*cos(a),R*sin(a),0),4.02,chrome)
  a+=pi/num
  for side in [1,-1]:
   sphere((R*cos(a),R*sin(a),side*.69),1.08,rim,.28);sphere((R*cos(a),R*sin(a),side*.86),.72,cage,.38)
 for side in [1,-1]:
  def f(a,r,z,i):
   t=((a-off+pi/num)%(2*pi/num)-pi/num)
   d2=R**2+r**2-2*R*r*cos(t)
   h=4.21**2-d2
   return r,side*(sqrt((h+sqrt(h*h+5))/2+.095)+z-1.87*max(0,1-abs(t)/.29))
  pr=[(18.93,0,4),(18.93,.24,4),(18.91,.32,2)]
  pr.extend([(18.87-4.24*i/36,.36,4) for i in range(37)])
  pr.extend([(14.57,.32,2),(14.55,.25,4),(14.55,0,4)])
  lathe("retainer",pr if side==1 else list(reversed(pr)),896,f)
 text('6204',21.25,68,2.85,7.01,.62)
 text('DATAFIX',21.29,322,2.5,7.01,.63)
 text('P6',21.3,250,2.3,7.01,.67)
 return (-.515,.38,.77),54,0
def light(pos,wh,power,col=(1,1,1),spin=0):
 bpy.ops.mesh.primitive_plane_add(size=1,location=pos)
 o=bpy.context.object;o.rotation_euler=((-Vector(pos)).to_track_quat('-Z','Y')@Quaternion((0,0,1),spin)).to_euler()
 o.scale=(wh[0],wh[1],1)
 m=bpy.data.materials.new("Softbox");m.use_nodes=True;nodes=m.node_tree.nodes;em=nodes.new('ShaderNodeEmission')
 em.inputs[0].default_value=(*col,1);em.inputs[1].default_value=power/(wh[0]*wh[1])*.084
 m.node_tree.links.new(em.outputs[0],nodes['Material Output'].inputs[0])
 m.cycles.emission_sampling='NONE'
 o.data.materials.append(m);o.visible_camera=False
if item=='bearing':normal,scale,spin=bearing()
else:
 exec((root/'more.py').read_text());normal,scale,spin=globals()[item]()
q=Vector((0,0,1)).rotation_difference(Vector(normal).normalized())@Quaternion((0,0,1),spin)
bpy.context.view_layer.update()
for ob in list(sc.objects):ob.matrix_world=q.to_matrix().to_4x4()@ob.matrix_world
bpy.ops.object.camera_add(location=(0,0,174))
cam=bpy.context.object;cam.data.type='PERSP';cam.data.lens=36*174/scale;sc.camera=cam
light((-60,50,2),(24,92),39000,(1,.98,.95),.48)
light((6,68,-18),(120,35),158000,(.96,.98,1))
light((57,15,30),(20,110),88000,(1,1,1),-.46)
light((50,-55,-32),(95,24),106000,(.91,.95,1),-.6)
light((-45,-26,-21),(17,86),95000,(.92,.95,1))
light((-11,-52,40),(85,12),62000,(1,1,1),-.42)
light((-26,15,66),(20,72),65000,(1,1,1),-.3)
light((22,12,-69),(27,86),100000)
light((44,38,33),(47,25),44000)
bpy.ops.render.render(write_still=True)
