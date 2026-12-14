import subprocess,numpy as np,sys
w,h=108,192
raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
f=np.frombuffer(raw,np.uint8).reshape(-1,h,w).astype(int)
for name,a in (('atas',f[:,:96]),('bawah',f[:,96:])):
  d=np.abs(np.diff(a,axis=0)).mean(axis=(1,2)); print(name,'kembar',int((d<0.3).sum()),'dari',len(d),'| loncat(>4)',int((d>4).sum()))
