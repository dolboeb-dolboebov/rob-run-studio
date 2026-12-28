import numpy as np,json
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,resample_poly
from pathlib import Path
import sfx_gen as s
import dsp
base=Path(__file__).parent
pub=base.parent/'build'/'audio'
pub.mkdir(parents=True,exist_ok=True)
sr=48000
voice=np.zeros(sr*15)
fx=voice.copy()
r=np.random.default_rng(433)
for frame,i,target in [(200,13,.135),(301,1,.102)]:
 rate,a=wavfile.read(base/f'qvoice{i}.wav')
 a=a.astype(float)/32768
 hits=np.flatnonzero(abs(a)>.012)
 a=a[max(0,hits[0]-1800):hits[-1]+2700].copy()
 a*=min(target/np.sqrt(np.mean(a**2)),.94/np.max(abs(a)))
 a[:120]*=np.linspace(0,1,120)
 a[-240:]*=np.linspace(1,0,240)
 a=resample_poly(a,2,1)
 voice[frame*1600:frame*1600+len(a)]=a
def add(f,a,level):
 if a.ndim==2:a=a.mean(axis=1)
 offset=int(f*1600)
 a=a[:len(fx)-offset]
 fx[offset:offset+len(a)]+=a*(level/abs(a).max())
def noise(t,lo,hi):
 return sosfilt(butter(3,[lo,hi],fs=sr,btype='bandpass',output='sos'),r.normal(size=len(t)))
t=np.arange(sr*15)/sr
add(0,noise(t,220,4400)*np.minimum(1,t*3)*np.clip(15-t,0,1),.019)
t=t[:sr*4]
env=np.interp(t,[0,.2,1.35,1.6,2.4,3.8,4],[.65,1,1,.85,.25,0,0])
rot=np.cos(6.283*(15.5*t-.95*t*t))
add(0,(noise(t,48,270)*10+noise(t,300,1400)*.8)*(.23+.77*np.maximum(rot,0)**3)*env,.67)
add(0,np.sin(6.283*(91*t-3*t*t))*(.5+.4*rot)*env,.12)
for f in [0,36,74,128,140,188,248,291,395]:
 add(f,s.whoosh(.53,r,peak=.22,tail=.1),.19 if f<200 else .084)
for f in [2,18,34,47,51,56,60,65,68,71,75,78,82,84,89,91,130,135,150,200,257,414]:
 add(f,s.boot(r),.43 if f<198 or f==414 else .16)
for f in np.linspace(94,131,20):
 add(f,s.clink(r,1150+25*(f-94)),.26)
 add(f,s.boot(r),.22)
for f in [91,132,137,149,298,413]:
 add(f,s.bolt_snap(r),.39 if f<160 else .24)
for f in [154,161,171,417]:
 add(f,s.clink(r,980 if f==171 else 2050,.23),.25)
t=np.arange(sr)/sr
add(298,noise(t,3000,11900)*np.exp(-t*7),.20)
add(299,s.clink(r,2350),.24)
add(414,s.rattle(.45,r,density=20),.13)
add(423,s.clink(r,1490,.32),.34)
fx[1:]+=np.pad(fx[:-3150],(3149,0))*.095
out=voice+fx
gain=min(.92/max(abs(out)),10**((-15-dsp.integrated(np.stack((out,out),axis=0)))/20))
print('gain',gain)
for n,a in [('dialogue',voice),('effects',fx),('master',out)]:
 wavfile.write(pub/(n+'.wav'),sr,(a*gain*32767).astype('int16'))
v=[round(min(1,float(np.std(a))*5.2),3) for a in np.split(voice,450)]
(pub/'lips.json').write_text(json.dumps(v))


