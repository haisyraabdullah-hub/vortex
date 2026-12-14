import subprocess, numpy as np, sys
def barx(f, t, y=940):
    raw = subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',f,'-frames:v','1','-vf',f'scale=1080:-2,crop=1080:40:0:{y}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    a = np.frombuffer(raw,np.uint8)[:1080*40].reshape(40,1080).mean(0); xs = np.where(a>128)[0]; return int(xs.min()) if len(xs) else None
f=sys.argv[1]; y=int(sys.argv[2]) if len(sys.argv)>2 else 940
print({t: barx(f,t,y) for t in map(float, sys.argv[3].split(','))} if len(sys.argv)>3 else {t: barx(f,t,y) for t in (0.5,1,2,3)})
