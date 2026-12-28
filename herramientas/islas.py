# Las piezas del desplegado de un avatar, numeradas por material y tamaño
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
def islas(d): # isla de cada triángulo: pega triángulos que comparten vértice y uv
    TL=d['TL'];T=d['T'];uv=np.round(d['uv']*4096).astype(np.int64); M=d['M']
    k=(T.reshape(-1)*10**10+uv[TL.reshape(-1),0]*10**5+uv[TL.reshape(-1),1])*4+np.repeat(M,3); _,g=np.unique(k,return_inverse=True); g=g.reshape(-1,3)
    n=g.max()+1; a=np.r_[g[:,0],g[:,1]]; b=np.r_[g[:,1],g[:,2]]; _,l=cc(coo_matrix((np.ones(len(a)),(a,b)),(n,n)),False); lt=l[g[:,0]]
    u,c=np.unique(lt,return_counts=True); o=u[np.argsort([ (M[lt==x][0])*1e6 - (lt==x).sum() for x in u])]; r={x:i for i,x in enumerate(o)}; return np.array([r[x] for x in lt])

