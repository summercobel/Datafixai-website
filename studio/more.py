def bolt():
 # Hexagonal cold-headed profile, M10 full thread
 def hexhead(a,r,z,i):
  lim=8.5/cos((a+pi/6+pi/12)%(pi/3)-pi/6)
  return min(lim,r),z
 pp=[(.03,11.0,7),(8.32,11.0,7),(8.32,11.38,1),(9.97,11.40,7),(9.97,16.16,7),(8.35,17.20,7),(.03,17.20,7)]
 ob=lathe('hex',pp,240,hexhead)
 for f in ob.data.polygons:f.use_smooth=False
 bevel(ob,.12,4)
 text('8.8',4.9,90,3.7,17.21,.55)
 text('DF',4.9,283,2.95,17.21,.67)
 # helical thread 
 pts=[(.02,-19,7),(3.71,-19,2),(4,-18.79,1)]
 for i in range(19):
  j=-18.8+i*1.5;pts.extend([(4.07,j,1),(4.11,j+.21,1),(4.94,j+.71,2),(5,j+.77,1),(5,j+.96,2),(4.96,j+1.0,1),(4.11,j+1.48,4)])
 pts.extend([(4.1,9.7,2),(4.17,10.55,2),(4.35,10.89,2),(5.2,11.3,7),(.02,11.35,1)])
 def pitch(a,r,z,i):
  if 3<=i<len(pts)-5:
   z+=a*1.5/(pi*2)
   r=min(r,4.03+(z+18.81)*.68,4.1+(11.1-z)*.68)
  return r,z
 ob=lathe('bolt',pts,288,pitch)
 # stitch thread rings across angular seam
 me=ob.data; k=len(pts)
 for j in range(3,k-12):
  poly=me.polygons[(288-1)*k+j]
  for ii in poly.loop_indices:
   if me.loops[ii].vertex_index<k:me.loops[ii].vertex_index+=7
 me.update()
 return (.660,.55,.513),42,-.03
def gear():
 n=24;m=2;rp=n*m/2;rb=rp*cos(radians(20));rem=pi/n/2;root=21.5
 def tooth(a,r,z,i):
  t=abs((a+pi/n)%(2*pi/n)-pi/n)
  b=rem+tan(radians(20))-radians(20)-t
  if b>=0:
   f=(3*b)**(1/3)
   for _ in range(4): f-=(tan(f)-f-b)/(tan(f)**2+.00001)
   limit=min(26,rb/cos(f))
  else:limit=root+(rb-root)*max(0,1+b/.014)**2
  if i in [2,3]:return limit,z
  if r==8:
   ang=abs((a+pi/2+pi)%(2*pi)-pi)
   if ang<.4:r=max(r,min(10/cos(ang),2.5/(sin(ang)+.00001)))
  return r,z
 profile=[(19.6,-5.6,0),(20,-6,0),(25,-6,1),(25,6,0),(20,6,2),(19.6,5.6,1),(19.6,3.09,2),(18.95,2.5,7),(12,2.5,2),(11.4,3.14,1),(11.4,7,2),(11,7.38,0),(8.01,7.38,2),(8,7,1),(8,-7,2),(8.01,-7.38,0),(11,-7.38,2),(11.4,-7,1),(11.4,-3.2,2),(12,-2.5,7),(19,-2.5,2),(19.6,-3.14,1)]
 ob=lathe('spur',profile,n*80,tooth)
 for poly in ob.data.polygons:
  if poly.material_index in (0,7):poly.use_smooth=False
 bevel(ob,.17,3)
 text('M2  Z24',15.4,87,2.6,2.51,.68)
 text('DATAFIX',15.5,333,2.4,2.51,.66)
 return (-.428,.465,.774),59,.02
