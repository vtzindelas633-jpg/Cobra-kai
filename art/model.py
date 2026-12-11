import numpy as np
v=[];g={}
for l in open('base.obj'):
 a=l.split()
 if not a:continue
 if a[0]=='v':v.append(list(map(float,a[1:])))
 if a[0]=='g':f=g[a[1]]=[]
 if a[0]=='f':f.append([int(b.split('/')[0])-1 for b in a[1:]])
v=np.array(v)
import json,math
from math import sin,cos,pi
parts={}
def add(name,p,f):
 P,F=parts.setdefault(name,([],[]))
 F.extend((np.array(f)+len(P)).tolist());P.extend(np.array(p).tolist())
for name,cond,offset in [('face',lambda x,y,z:y>5.73,[0,5.9,.34]),('foot',lambda x,y,z:x>0 and y<-6.95,[2.2,-7.45,0])]:
 f=[a for a in g['body'] if all(cond(*v[i]) for i in a)]
 ids,ix=np.unique(sum(f,[]),return_inverse=True)
 add(name,(v[ids]-offset)*.102,[t for a,b,c,d in ix.reshape(-1,4) for t in [(a,b,c),(a,c,d)]])
def loft(name,rings,fold=0,n=32,offset=(0,0,0),tilt=0):
 p=[];f=[]
 for j,r in enumerate(rings):
  y,w,*d=r
  for i in range(n):
   a=2*pi*i/n
   m=1+fold*(.042*sin(8*a+y*12)+.022*cos(13*a-y*19)+.015*sin(5*a+y*60))
   x,z=w*cos(a)*m,(d or [w])[0]*sin(a)*m
   p.append((x+y*tilt,y+fold*.009*cos(a*3+y*18),z))
   if j:
    k=j*n+i;l=j*n+(i+1)%n
    f.extend([[k-n,k,l],[l,l-n,k-n]])
 add(name,np.array(p)+offset,f)
def oval(name,x,y,z,w,h,d,t=0,n=16):
 loft(name,[(h*sin(a),w*cos(a),d*cos(a)) for a in np.linspace(-pi/2,pi/2,11)],0,n,(x,y,z),t)
for s in [-1,1]:
 oval('white',s*.032,.14,.105,.015,.006,.008)
 oval('eye',s*.032,.14,.112,.005,.005,.002)
 oval('brow',s*.034,.155,.111,.021,.006,.005,s*2.7)
 oval('ear',s*.081,.126,.013,.016,.03,.02)
oval('lip',0,.07,.124,.024,.003,.005)
# swept hair locks
rng=np.random.default_rng(74)
for j in range(4):
 name='hair'+str(j)
 P,F=parts['face']
 def scalp(i):
  x,y,z=P[i]
  return y>.134+z*.56+abs(x)*.13 and abs(x)<.093
 add(name,[(x*1.08,y*1.04,z*1.07) for x,y,z in P],[f for f in F if all(scalp(i) for i in f)])
 for i in range(115):
  a=rng.uniform(0,2*pi)
  r=rng.uniform(.05,.99)
  x=.082*cos(a)*r;z=.105*sin(a)*r
  y=.256-.076*r*r+.022*max(0,sin(a))*r
  h=rng.uniform(.026,.069)*[1,.49,1.23,.61][j]
  start=len(parts[name][0])
  loft(name,[(-.02,.013),(h*.22,.024),(h*.57,.017),(h,.0001)],0,8,(x,y,z),[-.43,.32,.13,-.1][j]-.32*cos(a))
  for l in range(start,len(parts[name][0])):
   point=parts[name][0][l]
   point[2]-=(point[1]-y)*[.42,.5,.15,.83][j]
 if j==3:
  oval('hair3',0,.205,-.105,.059,.055,.069)
  oval('hair3',0,.105,-.126,.04,.11,.04,.17)
loft('headband',[(.17,.095,.124),(.173,.096,.125),(.193,.096,.124),(.194,.094,.123)],.09)
loft('neck',[(-.06,.075),(.08,.061),(.16,.058)])
loft('gi',[(-.115,.219,.161),(-.104,.221,.161),(.02,.178,.129),(.09,.161,.126),(.117,.18,.135),(.15,.169,.125),(.22,.183,.144),(.258,.19,.14),(.35,.222,.155),(.405,.24,.142),(.455,.237,.116),(.51,.096,.084),(.516,.06,.061)],1)
loft('belt',[(.036,.183,.145),(.042,.185,.146),(.091,.179,.144),(.097,.174,.14)],.23)
oval('knot',0,.063,.151,.041,.033,.029)
oval('chest',0,.436,.1,.09,.071,.046)
for s in [-1,1]:
 loft('lapel',[(.09,.028,.015),(.22,.029,.013),(.36,.028,.012),(.46,.028,.014),(.507,.025,.011)],0,16,(-s*.169,0,.148),s*.53)
 loft('stripe',[(.09,.004),(.49,.004)],0,8,(-s*.154,0,.161),s*.53)
 loft('tail',[(-.21,.023,.006),(.05,.024,.009)],.2,14,(s*.034,0,.177),-s*.26)
# local +Y along limbs
loft('thigh',[(-.08,.025),(-.04,.094),(.02,.122),(.13,.121),(.21,.109),(.31,.099),(.345,.11),(.369,.089),(.4,.103),(.445,.089),(.49,.035)],1)
loft('shin',[(-.066,.026),(-.039,.083),(.01,.094),(.04,.099),(.06,.09),(.086,.105),(.166,.096),(.325,.084),(.333,.085),(.334,.05)],1)
loft('ankle',[(.28,.05),(.4,.038),(.445,.041)])
loft('arm',[(-.078,.009),(-.058,.057),(-.012,.08),(.038,.081),(.09,.068),(.13,.063),(.17,.065),(.214,.058),(.267,.044),(.316,.045),(.343,.019)])
loft('sleeve',[(-.079,.015),(-.04,.084),(.02,.096),(.1,.09),(.16,.083),(.19,.088),(.24,.082),(.246,.083),(.247,.04)],.83)
loft('forearm',[(-.041,.008),(-.02,.041),(.031,.054),(.074,.057),(.13,.049),(.217,.034),(.27,.032),(.29,.01)])
loft('wrap',[(.177,.044),(.199,.042),(.204,.044),(.237,.043),(.24,.046),(.274,.045)])
loft('glove',[(.244,.036,.041),(.29,.055,.059),(.338,.054,.06),(.357,.038,.049),(.367,.001,.001)])
oval('glove',.044,.302,0,.022,.041,.027)
loft('band',[(.201,.0445),(.21,.0445)])
# Cluster small facial and hair details for distant views.
for name,(points,faces) in list(parts.items()):
 if not name.startswith(('face','hair','foot')):continue
 points=np.array(points)
 ids,faces=np.unique(np.array(faces),return_inverse=True)
 points=points[ids];faces=faces.reshape(-1,3)
 parts[name]=(points.tolist(),faces.tolist())
 _,mapping=np.unique(np.rint(points/(.009 if name=='face' else .014)),axis=0,return_inverse=True)
 mapping=mapping.flatten()
 count=np.bincount(mapping)
 reduced=np.stack([np.bincount(mapping,weights=a)/count for a in points.T],axis=1)
 tris=mapping[faces]
 tris=tris[np.all(np.diff(np.sort(tris,axis=1),axis=1)!=0,axis=1)]
 parts[name+'Lite']=(reduced.tolist(),tris.tolist())
json.dump(parts,open('parts.json','w'))
