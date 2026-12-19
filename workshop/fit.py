"""Author one full resolution character from MPFB's CC0 source files."""
import csv, hashlib, gzip, io, json, os, struct, urllib.request
from pathlib import Path
from collections import defaultdict
import numpy as np

here=Path(__file__).parent
library=Path(os.getenv("MPFB_CACHE","/tmp/mh47/mpfb2"))
records={r['file'].split('data/')[1]:r for r in csv.DictReader((here.parent/'lab/sources.csv').open())}

def source(path):
    info=records[path]
    file=library/path
    if not file.exists():
        url=info['file URL'].replace('github.com','raw.githubusercontent.com').replace('/blob/','/')
        file.parent.mkdir(parents=True,exist_ok=True)
        file.write_bytes(urllib.request.urlopen(url).read())
    data=file.read_bytes()
    assert hashlib.sha256(data).hexdigest()==info['SHA256']
    return gzip.decompress(data) if path.endswith('.gz') else data

faces=defaultdict(list)
vertices=[]
for row in source('3dobjs/base.obj').decode().splitlines():
    if row.startswith('v '): vertices.append(list(map(float,row.split()[1:4])))
    if row.startswith('g '): group=row.split()[1]
    if row.startswith('f '): faces[group].append([int(x.split('/')[0])-1 for x in row.split()[1:]])
v=np.array(vertices)
def morph(key,factor):
    raw=source('targets/'+key+'.target.gz')
    if not raw.strip():return
    data=np.loadtxt(io.BytesIO(raw))
    v[data[:,0].astype(int)] += data[:,1:]*factor

morph('macrodetails/asian-male-young',1)
morph('macrodetails/universal-male-young-averagemuscle-averageweight',.86)
morph('macrodetails/universal-male-young-averagemuscle-maxweight',.14)
morph('chin/chin-height-incr',.16)
morph('nose/nose-flaring-incr',.32)
body=np.unique(np.concatenate(faces['body']))
v[:,1]-=v[body,1].min()
v*=1.715/v[body,1].max()
def center(name):
    return v[np.unique(np.concatenate(faces[name]))].mean(axis=0)
def anchor(ref):
    return center(ref['cube_name']) if ref['strategy']=='CUBE' else v[ref['vertex_indices']].mean(axis=0)
rig=json.loads(source('rigs/standard/rig.game_engine.json'))
w=json.loads(source('rigs/standard/weights.game_engine.json'))['weights']
bones={key:[desc['parent'],anchor(desc['head']).tolist()] for key,desc in rig.items()}

# All authoring coordinates are in metres. Cut independent fabric pieces
# against the fitting cage, keeping interpolated weights on the cut edges.
weights=np.zeros((len(v),len(rig)))
for j,key in enumerate(bones):
    for i,value in w[key]: weights[i,j]=value

def triangles(name):
    return np.array([(a[0],a[j-1],a[j]) for a in faces[name] for j in range(2,len(a))])
def normals(vertices,tri):
    normal=np.zeros_like(vertices)
    a,b,c=vertices[tri].transpose(1,0,2)
    for idx in tri.T:np.add.at(normal,idx,np.cross(b-a,c-a))
    return normal/np.maximum(np.linalg.norm(normal,axis=1)[:,None],1e-9)

x,y,z=v.T
X=abs(x)
arm=np.where((X>.195)&(y>1.08),.173-((X-.185)*.68+(1.354-y)*.735),1)
arm=np.where(X>.36,-.25,arm)
neck=1.477-y-.071*np.maximum(0,z*10)*np.maximum(0,1-7*X)
shirt=np.minimum(np.minimum(neck,arm),y-.938-.007*np.sin(21*x+z*17))
pants=np.minimum(1.026-y,y-.108)
cage=triangles('helper-tights')
n=normals(v,cage)
pieces=[]
def cloth(mask,kind,offset):
    fitting=v+n*offset[:,None]
    points=[];skin=[];indices=[];ids={}
    def between(a,b):
        key=tuple(sorted((a,b)))
        if key not in ids:
            ids[key]=len(points)
            t=mask[a]/(mask[a]-mask[b]) if a!=b else 0
            points.append(fitting[a]*(1-t)+fitting[b]*t)
            skin.append(weights[a]*(1-t)+weights[b]*t)
        return ids[key]
    for face in cage:
        polygon=[]
        for a,b in zip(face,np.roll(face,-1)):
            if mask[a]>=0:polygon.append(between(a,a))
            if (mask[a]>=0)!=(mask[b]>=0):polygon.append(between(a,b))
        for k in range(2,len(polygon)):indices.append([polygon[0],polygon[k-1],polygon[k]])
    p=np.array(points);s=np.array(skin);f=np.array(indices)
    # Split the panels twice and relax the interior only, preserving hems.
    for _ in range(2):
        edges,idx,cnt=np.unique(np.sort(f[:,[[0,1],[1,2],[2,0]]].reshape(-1,2)),axis=0,return_inverse=True,return_counts=True)
        mid=idx.reshape(-1,3)+len(p)
        p=np.vstack([p,p[edges].mean(axis=1)])
        s=np.vstack([s,s[edges].mean(axis=1)])
        a,b,c=f.T;d,e,h=mid.T
        f=np.vstack([np.stack(t,axis=1) for t in [(a,d,h),(d,b,e),(h,e,c),(d,e,h)]])
        tmp=np.zeros_like(p);count=np.zeros((len(p),1))
        for i,j in [(0,1),(1,2),(2,0),(1,0),(2,1),(0,2)]:
            np.add.at(tmp,f[:,i],p[f[:,j]])
            np.add.at(count,f[:,i],1)
        p+=(tmp/count-p)*.48
    a,b,c=p.T
    if kind==1:
        crease=np.sin(96*b+3*np.sin(18*a)+42*c)
        disp=.0028*crease*np.exp(-((b-1.018)/.093)**2)+.0028*np.sin(88*a+12*b+5*c)
    else:
        disp=.0028*np.sin(b*113+57*c+41*a)*(.2+np.exp(-((b-.48)/.075)**2)+np.exp(-((b-.18)/.07)**2))
    p+=normals(p,f)*disp[:,None]
    pieces.append((p,s,f,kind))

cloth(shirt,1,.011+.017*np.exp(-((y-1.03)/.17)**2)+.004*np.sin(46*x+9*y))
cloth(pants,2,.008+.011*np.clip((.9-y)*4,0,1)+.0013*np.sin(38*y+22*z))
tri=triangles('body')
exposed=(shirt<.046)&(y>.91)|(y<.153)&(y>.065)
tri=tri[exposed[tri].any(axis=1)]
ids,tri=np.unique(tri,return_inverse=True)
pieces.append((v[ids],weights[ids],tri.reshape(-1,3),0))
# Keep the source hierarchy. Skinning uses normalized weights in bind space.
mesh=[];indices=[];start=0
for p,s,tri,kind in pieces:
    ids=np.argsort(-s,axis=1)[:,:4]
    inf=np.take_along_axis(s,ids,axis=1)
    assert inf.sum(axis=1).min()>0
    inf/=inf.sum(axis=1)[:,None]
    mesh.append(np.column_stack([p,ids,inf,np.full(len(p),kind)]))
    indices.append(tri+start);start+=len(p)
data=json.dumps(dict(joints=bones,count=start)).encode()
data+=b' '*(-len(data)%4)
(here/'minh.bin').write_bytes(struct.pack('<I',len(data))+data+np.vstack(mesh).astype('<f4').tobytes()+np.vstack(indices).astype('<u4').tobytes())
print(start,len(np.vstack(indices)))
