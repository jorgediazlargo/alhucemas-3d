# Montes de la bahía hasta 13-18 km, con el mismo DEM; islas del Peñón con la costa de OSM.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
import triangle,shapely,scipy.ndimage as nd
from shapely.geometry import box,Polygon
S=REPO+'gen/salida/';J=json.load(open(S+'altura.json'));A=np.fromfile(S+'altura.bin','<f4').reshape(J['nz'],J['nx'])
B=box(-1344,-1344,1728,1536);D=nd.gaussian_filter(np.clip(DEM,0,None),1.0);PS=40.;x0,z0,x1,z1=-7900,-11000,18000,13000
X,Z=np.meshgrid(np.arange(x0,x1+1,PS),np.arange(z0,z1+1,PS));H=dem(X,Z,D).astype(np.float32);mar=H<.6;mar=nd.binary_opening(mar,iterations=2);mar|=(Z<-1344)&(X>-600)&(X<9000)&(H<5) # al norte el DEM da ruido de un metro sobre el agua
lab,n_=nd.label(~mar);alto=nd.maximum(H,lab,np.arange(n_+1));mar|=(lab>0)&(alto[lab]<4) # lenguas de arena que no existen
H=np.where(mar,-12,np.maximum(H,1.5))
def cur(n):o=cv2.resize(cv2.resize(cv2.GaussianBlur(H,(0,0),n*.4),(X.shape[1]//n+1,X.shape[0]//n+1)),X.shape[::-1]);return nd.maximum_filter(np.abs(o-H),n)
def val(A,p):return nd.map_coordinates(A,[(p[:,1]-z0)/PS,(p[:,0]-x0)/PS],order=1,mode='nearest')
Q=[]
for n,k in((32,0),(16,.0014),(8,.0013),(4,.0013),(2,.0015),(1,.0016)): # error tolerado según la distancia al pueblo
    s=n*PS;x,z=np.meshgrid(np.arange(x0,x1+1,s),np.arange(z0,z1+1,s));q=np.c_[x.ravel(),z.ravel()];d=np.hypot(q[:,0]-400,q[:,1]-300);E=cur(n);Q.append(q if n==32 else q[(val(E,q)>np.maximum(2.5,d*k))&((n>2)|(d<6500))])
Q=np.unique(np.vstack(Q),axis=0);Q=Q[~shapely.contains(B.buffer(35),shapely.points(Q))]
e=[]
for t in np.arange(-1344,1728+1,24):e+=[(t,-1344),(t,1536)]
for t in np.arange(-1344,1536+1,24):e+=[(-1344,t),(1728,t)]
e=np.unique(np.array(e,float),axis=0);Q=np.vstack([e,Q]);seg=[]
ix={tuple(v):i for i,v in enumerate(map(tuple,e))}
for a,b in((( -1344,-1344),(1728,-1344)),((1728,-1344),(1728,1536)),((1728,1536),(-1344,1536)),((-1344,1536),(-1344,-1344))):
    n=int(max(abs(b[0]-a[0]),abs(b[1]-a[1]))/24);p=[ix[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)] for i in range(n+1)];seg+=list(zip(p,p[1:]))
r=triangle.triangulate(dict(vertices=Q,segments=np.array(seg),holes=np.array([[100.,100.]])),'pcQ');v=r['vertices'];t=r['triangles']
h=val(H,v);b=np.arange(len(v))<len(e);h[b]=nd.map_coordinates(A,[(v[b,1]+1344)/2,(v[b,0]+1344)/2],order=1);t=t[(h[t]>0).any(1)];c=v[t].mean(1);t=t[~shapely.contains(B,shapely.points(c))]
o=(v[t[:,1],0]-v[t[:,0],0])*(v[t[:,2],1]-v[t[:,0],1])-(v[t[:,1],1]-v[t[:,0],1])*(v[t[:,2],0]-v[t[:,0],0]);t[o>0]=t[o>0][:,[0,2,1]];h=np.maximum(h,-6)
# barranco (+) o loma (-): cuánto queda cada punto por debajo de lo que lo rodea; con eso se oscurecen los pliegues del monte (foto 153)
hu=sum(nd.gaussian_filter(np.maximum(H,0),s/PS)-np.maximum(H,0) for s in(90,200,420))/3;hu=val(hu,v)
u=np.unique(t);m=np.zeros(len(v),int);m[u]=np.arange(len(u));O=osm()
json.dump(dict(v=np.c_[v[u,0],h[u],v[u,1]].round(1).tolist(),t=m[t].tolist(),hueco=hu[u].round(1).tolist(),islas={n:[(round(x,1),round(z,1)) for x,z in O[i][1][:-1]] for n,i in(('penon',8692684),('tierra',8692720),('mar',8692779))}),open(S+'lejos.json','w'));print(len(u),len(t))
