import json,math,os,numpy as np,cv2
R=os.path.expanduser('~/alh/');REPO=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';LA0,LO0=35.2460,-3.9330;kx=111320*math.cos(math.radians(LA0));ky=110950
xz=lambda la,lo:((lo-LO0)*kx,(LA0-la)*ky)
def osm():
    out={}
    for e in json.load(open(R+'raw/osm.json')):
        if e[0]=='w':out[e[1]]=(e[2],[xz(*q) for q in e[3]])
    o=json.load(open(R+'im/mapa/mapa/osm.json'));o=o if isinstance(o,list) else o['elements'];nd={e['id']:e for e in o if e['type']=='node'}
    for e in o:
        if e['type']=='way':
            g=e.get('geometry') or [nd[i] for i in e.get('nodes',[]) if i in nd]
            if g and e['id'] not in out:out[e['id']]=(e.get('tags',{}),[xz(p['lat'],p['lon']) for p in g if p])
    return out
Z=14;n=2**Z;DEM=np.load(R+'raw/dem.npy')
def dem(x,z,D=None):
    D=DEM if D is None else D
    x=np.atleast_2d(np.asarray(x,float));z=np.atleast_2d(np.asarray(z,float));lo=LO0+x/kx;la=np.radians(LA0-z/ky)
    u=((lo+180)/360*n-8009)*256-.5;v=((1-np.arcsinh(np.tan(la))/np.pi)/2*n-6471)*256-.5
    return cv2.remap(D,u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
