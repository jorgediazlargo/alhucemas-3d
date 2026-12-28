# python -I herramientas/modelos/avatar.py <Rocketbox> <carpeta de salida> <avatar.fbx ...>
# saca de un avatar de Rocketbox: malla en metros (+y arriba, +z frente), uv, material, 22 huesos con pesos y su reposo. Los dedos se dejan doblados como en una mano relajada
import bpy,sys,numpy as np,os
from mathutils import Matrix
H='Pelvis,Spine,Spine1,Spine2,Neck,Head,L Clavicle,L UpperArm,L Forearm,L Hand,R Clavicle,R UpperArm,R Forearm,R Hand,L Thigh,L Calf,L Foot,L Toe0,R Thigh,R Calf,R Foot,R Toe0'.split(',')
DED=[f'{s} Finger{d}{k}' for s in 'LR' for d in range(5) for k in ('','1','2')]
EJE=Matrix(((1,0,0),(0,0,1),(0,-1,0)))
def abre(f):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f)
    return next(o for o in bpy.data.objects if o.type=='ARMATURE')
def corto(n): return n.split(' ',1)[1] if ' ' in n else n
def orienta(M): 
    c=[v.normalized() for v in M.to_3x3().col]; return np.array(EJE@Matrix(c).transposed())
if __name__=='__main__':
    R,SAL=sys.argv[1:3]
    dd={}
    for s in 'mf':
        A=abre(f'{R}/Assets/Animations/all_animations_max_motextr_static/{s}_idle_neutral_01.max.fbx'); bpy.context.scene.frame_set(1); PB={corto(b.name):b for b in A.pose.bones}; W=A.matrix_world
        G={k:orienta(W@PB[k].matrix) for k in DED+['L Hand','R Hand']}; dd[s]={k:G[k[0]+' Hand'].T@G[k] for k in DED}
    for f in sys.argv[3:]:
        A=abre(f); n=os.path.basename(f)[:-4]; W=A.matrix_world; B={corto(b.name):b for b in A.data.bones}
        def dueno(b,L):
            while b:
                c=corto(b.name)
                if c in L: return L.index(c)
                b=b.parent
            return 0
        TODO=H+DED; Ra=np.array([orienta(W@B[h].matrix_local) for h in TODO]); Pa=np.array([EJE@(W@B[h].matrix_local).translation for h in TODO]); padre=[dueno(B[h].parent,H) if B[h].parent else -1 for h in H]
        o=max((o for o in bpy.data.objects if o.type=='MESH'),key=lambda o:len(o.data.vertices)); me=o.data; me.calc_loop_triangles()
        MW=o.matrix_world; V=np.array([EJE@(MW@v.co) for v in me.vertices]); N3=MW.to_3x3().inverted().transposed(); L=np.array([list((EJE@(N3@c.vector)).normalized()) for c in me.corner_normals])
        uv=np.array([l.uv[:] for l in me.uv_layers[0].data]); g2=[dueno(A.data.bones.get(g.name),TODO) for g in o.vertex_groups]; w=np.zeros((len(V),len(TODO)))
        for v in me.vertices:
            for g in v.groups: w[v.index,g2[g.group]]+=g.weight
        w/=w.sum(1,keepdims=True)+1e-9; LV=np.array([l.vertex_index for l in me.loops])
        # dedos: cadena de la mano hacia la punta con los giros de la mano relajada
        q=dd['m' if '_Male_' in n else 'f']; V2=V*w[:,:22].sum(1,keepdims=True); L2=L*w[LV][:,:22].sum(1,keepdims=True); T={}
        for j,k in enumerate(DED):
            mano=H.index(k[0]+' Hand'); i=22+j; pa=mano if j%3==0 else i-1; Q=Ra[mano]@q[k]@Ra[i].T; Qp,tp=T.get(pa,(np.eye(3),Pa[mano])); p0=Pa[pa] if pa!=mano else Pa[mano]; t=(Qp@(Pa[i]-p0)+tp) if pa!=mano else Pa[i]; T[i]=(Q,t); V2+=w[:,i:i+1]*((V-Pa[i])@Q.T+t); L2+=w[LV][:,i:i+1]*(L@Q.T)
        for j,k in enumerate(DED): w[:,H.index(k[0]+' Hand')]+=w[:,22+j]
        L2/=np.linalg.norm(L2,axis=1,keepdims=True)+1e-9
        T3=np.array([t.vertices[:] for t in me.loop_triangles]); TL=np.array([t.loops[:] for t in me.loop_triangles]); M=np.array([t.material_index for t in me.loop_triangles])
        np.savez_compressed(f'{SAL}/{n}.npz',V=V2,LN=L2,uv=uv,w=w[:,:22],T=T3,TL=TL,M=M,R=Ra[:22],P=Pa[:22],padre=np.array(padre),mats=np.array([m.name for m in me.materials])); print(n,'cadera',len(T3),padre if 'Male_06' in n else '')
