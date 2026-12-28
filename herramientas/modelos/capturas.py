# python -I herramientas/modelos/capturas.py <carpeta de salida> <movimiento.max.fbx ...>
# giro global de cada hueso y sitio de la cadera, a 15 por segundo
import bpy,sys,numpy as np,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from avatar import *
for f in sys.argv[2:]:
    A=abre(f); n=os.path.basename(f).replace('.max.fbx',''); s=bpy.context.scene; a=A.animation_data.action; r=a.frame_range; fps=s.render.fps; PB={corto(b.name):b for b in A.pose.bones}
    q=[];p=[];t=r[0]
    while t<=r[1]+1e-3:
        s.frame_set(int(t),subframe=t-int(t)); W=A.matrix_world; q.append([orienta(W@PB[h].matrix) for h in H]); p.append([EJE@(W@PB[h].matrix).translation for h in H]); t+=fps/15
    np.savez_compressed(f'{sys.argv[1]}/{n}.npz',G=np.array(q),P=np.array(p)); p=np.array(p); print(n,'fps',fps,'cuadros',len(q),'cadera',p[0,0].round(2),p[-1,0].round(2),'bucle',np.abs(np.array(q[0])-np.array(q[-1])).max().round(2),'pies',p[0,16].round(2))
