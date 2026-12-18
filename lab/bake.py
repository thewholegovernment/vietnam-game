"""Build the six clothed inspection meshes. Python 3 + NumPy only."""
import csv, gzip, hashlib, io, json, os, struct, urllib.request
from pathlib import Path
from collections import defaultdict
import numpy as np

here = Path(__file__).parent
cache = Path(os.getenv('MPFB_CACHE', '/tmp/hem47-mpfb'))
cache.mkdir(exist_ok=True)
catalog = {r['file'].split('data/')[1]: r for r in csv.DictReader(open(here/'sources.csv'))}

def read(name):
    spec=catalog[name]
    path=cache/name
    if not path.exists():
        path.parent.mkdir(parents=True,exist_ok=True)
        url=spec['file URL'].replace('github.com','raw.githubusercontent.com').replace('/blob/','/')
        path.write_bytes(urllib.request.urlopen(url).read())
    data=path.read_bytes()
    if hashlib.sha256(data).hexdigest()!=spec['SHA256']:raise ValueError(name)
    return gzip.decompress(data) if name.endswith('.gz') else data

verts=[]
groups=defaultdict(set)
faces=defaultdict(list)
for line in read('3dobjs/base.obj').decode().splitlines():
    s=line.split()
    if not s:continue
    if s[0]=='v':verts.append(list(map(float,s[1:])))
    if s[0]=='g':g=s[1]
    if s[0]=='f':
        f=[int(i.split('/')[0])-1 for i in s[1:]]
        groups[g].update(f)
        for j in range(2,len(f)):faces[g].append([f[0],f[j-1],f[j]])
base=np.array(verts)*.1
rig=json.loads(read('rigs/standard/rig.game_engine.json'))
weights=json.loads(read('rigs/standard/weights.game_engine.json'))['weights']
W=np.zeros((len(base),len(rig)))
for j,name in enumerate(rig):
    for i,w in weights[name]: W[i,j]=w

def target(name):
    raw=read('targets/'+name+'.target.gz')
    if not raw.strip():return np.zeros_like(base)
    a=np.loadtxt(io.BytesIO(raw))
    d=np.zeros_like(base)
    d[a[:,0].astype(int)]=a[:,1:]*.1
    return d

# height, sex, ageing, mass, jaw, nose, face width
specs=[(1.72,'male',.03,-.13,.3,.24,.99),(1.54,'female',.49,.44,-.35,.45,1.06),
 (1.64,'male',.94,-.36,.52,.38,.96),(1.60,'female',.07,-.34,.04,-.35,.97),
 (1.68,'male',.45,.54,-.22,.63,1.07),(1.48,'female',-.52,-.12,-.3,-.13,1.01)]

def morph(spec):
    height,sex,age,mass,jaw,nose,width=spec
    def macro(label):return target('macrodetails/'+label)
    def feature(key,k):return abs(k)*target(key+('-incr' if k>0 else '-decr'))
    v=base+macro('asian-'+sex+'-young')*(1-abs(age))+abs(age)*macro('asian-'+sex+('-old' if age>0 else '-child'))
    prefix='universal-'+sex+'-young-averagemuscle-'
    v+=(1-abs(age)) * ((1-abs(mass))*macro(prefix+'averageweight')+abs(mass)*macro(prefix+('minweight' if mass<0 else 'maxweight')))
    v+=feature('chin/chin-height',jaw)+feature('nose/nose-flaring',nose)
    v[:,0]*=1+(width-1)*np.clip((v[:,1]-v[list(groups['joint-l-eye']),1].mean()+.16)/.07,0,1)
    return v

ref=morph(specs[0])
def bake(idx,spec):
    v=morph(spec)
    def centre(name):return v[list(groups[name])].mean(0)
    def pt(a):return (centre(a['cube_name']) if a['strategy']=='CUBE' else v[a['vertex_indices']].mean(0)).tolist()
    bones={k:[b['parent'],pt(b['head']),pt(b['tail'])] for k,b in rig.items()}
    cloth='helper-tights'
    # Offset and relax the fitted garment, preserving the original joint mapping.
    ids=np.array(sorted(groups[cloth]))
    tri=np.array(faces[cloth]);a,b,c=v[tri].transpose(1,0,2)
    normals=np.zeros_like(v)
    for col in tri.T:np.add.at(normals,col,np.cross(b-a,c-a))
    normals[ids]/=np.maximum(1e-9,np.linalg.norm(normals[ids],axis=1)[:,None])
    x,y,z=ref.T
    loose=np.clip((.44-y)*6,0,1)*np.clip((y+.05)*9,0,1)
    offset=.009+loose*.009+.011*(y<-.09)+.002*np.cos(y*125+x*21+z*32)
    # Compress folds at the waist, bent elbow and trouser cuff, following the grain.
    waist=.114 if idx in (3,5) else .047
    fold=y-waist+.046*np.sin(x*10+idx)+.024*np.sin(z*18)
    offset+=.006*np.exp(-((y-waist-.046)/.091)**2)*np.sin(fold*83)
    offset+=.0045*np.exp(-((y+.625)/.095)**2)*np.sin(93*y+26*x)
    offset-=.009*np.clip((-y-.33)*6,0,1)
    v[ids]+=normals[ids]*offset[ids,None]
    # Cut the garment on consistent topology across all six morphs.
    sleeve=[.335,.313,.279,.265,.276,.275][idx]
    shorts=idx in (2,4)
    hem=-.323 if shorts else -.716
    # Perpendicular sleeve cut along the upper arm instead of a vertical plane.
    reach=(abs(x)-.176)*.66+(.466-y)*.751
    outer=np.clip((abs(x)-.191)*21,0,1)
    arm=np.where((abs(x)>.19)&(y>.08),np.maximum((sleeve-.176)*1.45-reach,.010-.09*outer),1.)
    arm=np.where(abs(x)>.355,-.15,arm)
    neck=.545-y-.031*np.clip(z*12,0,1)*np.clip(1-abs(x)*12,0,1)
    keep=np.minimum(np.minimum(arm,neck),y-hem)
    points=[];facesOut=[];cacheIds={}
    def vertex(i,j,t,kind):
        key=(min(i,j),max(i,j),kind)
        if key not in cacheIds:
            xyz=v[i]+t*(v[j]-v[i])
            w=W[i]+t*(W[j]-W[i])
            top=w.argsort()[-4:]
            assert w[top].sum()>0
            tag=ref[i]+t*(ref[j]-ref[i])
            cacheIds[key]=len(points)
            points.append([*xyz,*tag,*top,*(w[top]/w[top].sum()),kind])
        return cacheIds[key]
    for f in faces[cloth]:
        poly=[]
        for i,j in zip(f,f[1:]+f[:1]):
            if keep[i]>=0:poly.append(vertex(i,i,0,1))
            if (keep[i]>=0)!=(keep[j]>=0):poly.append(vertex(i,j,keep[i]/(keep[i]-keep[j]),1))
        for j in range(2,len(poly)):facesOut.extend([poly[0],poly[j-1],poly[j]])
    # Roll exposed seams back through the skin to close collar, cuffs and hems.
    borders={}
    for a,b,c in np.array(facesOut).reshape(-1,3):
        for u,t in [(a,b),(b,c),(c,a)]:
            if (t,u) in borders:del borders[t,u]
            else:borders[u,t]=1
    def inside(a):
        p=points[a].copy()
        ids=np.array(p[6:10],int)
        joints=np.array([bones[list(rig)[j]][1] for j in ids])
        target=np.array(p[10:14])@joints
        if p[4]>.475:
            target=np.array(bones['neck_01'][1])
            target[1]=p[1]-.016
        elif p[4]<0:target[1]=p[1]
        else:
            key='upperarm_'+('l' if p[0]>0 else 'r')
            a,b=np.array(bones[key][1:])
            target=a+(b-a)*np.dot(p[:3]-a,b-a)/np.dot(b-a,b-a)
        p[:3]=np.array(p[:3])*.48+.52*target
        p[-1]=2
        points.append(p)
        return len(points)-1
    rims={a:inside(a) for a in sorted({i for e in borders for i in e})}
    for a,b in borders:facesOut.extend([b,a,rims[a],b,rims[a],rims[b]])
    # Follow the fitted neckline so the collar shares the shoulder skinning.
    collared=idx in (0,2,3,4,5)
    collar={}
    def seam(a):
        if a in collar:return collar[a]
        p=points[a]
        X,Y,Z=p[:3]
        angle=np.arctan2(X,Z-.009)
        u,w=np.sin(angle),np.cos(angle)
        front=max(0,w)
        lift=(.023 if collared else .006)*(1-.62*front**5)
        # Keep the outer folded edge clear of the shirt, with two points in front.
        wing=np.exp(-((abs(u)-.53)/.27)**2)*front**2 if idx in (2,3,4,5) else 0
        centre=np.array([.068*u,bones['neck_01'][1][1]-.012,.009+.067*w])
        if idx in (1,3,5):centre[0]*=.89
        edge=centre.copy()
        edge[0]*=1.31
        edge[2]+=.011*w+.041*wing
        edge[1]-=.003+(.052 if idx in (2,5) else .042)*wing
        if idx in (2,3,4,5):
            # Turn the two leaves down independently at the opening.
            edge[1]-=.016*front**24
            edge[2]+=.014*front**24
        top=centre.copy()
        top[1]+=lift
        row=[a]
        for pos in [top,edge] if collared else [top]:
            row.append(len(points))
            points.append([*pos,*p[3:-1],3])
        collar[a]=row
        return row
    for a,b in borders:
        if points[a][4]<.5 or points[b][4]<.5:continue
        left,right=seam(a),seam(b)
        for j in range(len(left)-1):
            facesOut.extend([right[j],left[j],left[j+1],right[j],left[j+1],right[j+1]])
    for f in faces['body']:
        if keep[f].min()>.034 or ref[f,1].max()<-.765:continue
        if not shorts and -.65<ref[f,1].mean()<-.08:continue
        facesOut.extend(vertex(i,i,0,0) for i in f)
    eye=centre('joint-l-eye')
    head=v[(ref[:,1]>.6)&(abs(ref[:,0])<.095)]
    meta=dict(bones=bones,eye=eye.tolist(),lip=v[520].tolist(),top=float(head[:,1].max()),
        bottom=float(v[:13380,1].min()),height=spec[0],count=len(points),sleeve=sleeve,hem=hem)
    raw=json.dumps(meta,separators=(',',':')).encode()
    raw+=b' '*(-len(raw)%4)
    with open(here/f'{idx}.bin','wb') as out:
        out.write(struct.pack('<I',len(raw))+raw+np.array(points,'<f4').tobytes()+np.array(facesOut,'<u2').tobytes())
    print(idx,len(points),len(facesOut)//3,eye.round(3),meta['top'],meta['bottom'])
for i,s in enumerate(specs):bake(i,s)
