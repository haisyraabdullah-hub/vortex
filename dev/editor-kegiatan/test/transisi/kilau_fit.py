import numpy as np, cv2, base64, json
O=np.load('O.npy'); A=np.load('A.npy'); B=np.load('B.npy')
N0,N1,CUT=79,122,105
def src(n): return A[n+45] if n<CUT else B[n-CUT]
GW,GH=9,16
def field(o,s):
    w=((1-s)**3)                       # piksel gelap paling informatif
    est=np.clip(1-(1-o)/np.maximum(1-s,1e-3),0,1)
    out=None
    for k in (41,121,301):
        num=cv2.GaussianBlur(est*w,(k,k),0); den=cv2.GaussianBlur(w,(k,k),0)
        f=num/np.maximum(den,1e-6)
        if out is None: out=f; cov=den
        else:
            m=(cov.mean(2,keepdims=True)<0.02); out=np.where(m,f,out); cov=np.maximum(cov,den)
    return out
grids=[]; errs=[]
for n in range(N0,N1+1):
    o=O[n]; s=src(n); F=field(o,s)
    g=cv2.resize(F,(GW,GH),interpolation=cv2.INTER_AREA)
    grids.append(np.clip(np.round(g*255),0,255).astype(np.uint8))
    up=cv2.resize(cv2.resize(g,(90,160),interpolation=cv2.INTER_LINEAR),(270,480),interpolation=cv2.INTER_LINEAR)
    pred=1-(1-up)*(1-s)
    errs.append(float(np.abs(pred-o).mean()))
G=np.array(grids)  # N,GH,GW,3 BGR
rgb=G[...,::-1].copy()
print('frames',len(G),'err mean',np.round(np.mean(errs),4),'max',np.round(max(errs),4))
print([round(e,3) for e in errs])
open('/tmp/tr4/grid.b64','w').write(base64.b64encode(rgb.tobytes()).decode())
print('b64 len',len(open('/tmp/tr4/grid.b64').read()))
np.save('/tmp/tr4/grid.npy',rgb)
