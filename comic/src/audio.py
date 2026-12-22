import numpy as np
from scipy.signal import butter,sosfilt,lfilter
from scipy.io import wavfile
SR=44100; T=62.0; N=int(T*SR); mus=np.zeros((N,2)); fx=np.zeros((N,2)); rng=np.random.default_rng(4)
def add(b,s,t,g=1,pan=0):
    i=int(t*SR); 
    if i>=N or i<0: return
    s=s[:N-i]; b[i:i+len(s),0]+=s*g*np.sqrt((1-pan)/2)*1.2; b[i:i+len(s),1]+=s*g*np.sqrt((1+pan)/2)*1.2
tt=lambda d:np.arange(int(d*SR))/SR
def filt(x,f,kind): return sosfilt(butter(2,f,kind,fs=SR,output='sos'),x)
F=lambda m:440*2**((m-69)/12)
cache={}
def koto(m,d=1.8,br=.5):
    k=(m,d,br)
    if k not in cache:
        f=F(m);n=int(d*SR);p=SR/f-.5;L=int(p);ex=np.zeros(n);b=rng.uniform(-1,1,L);b=filt(b,min(9000,f*9),'low');b-=np.roll(b,L//5)*.7;ex[:L]=b
        a=np.zeros(L+2);a[0]=1;g=.996 if m<70 else .994;fr=p-L;a[L]=-g*(1-br*.5);a[L+1]=-g*br*.5
        y=lfilter([1],a,ex);y*=np.minimum(1,np.arange(n)/60)*np.minimum(1,(n-np.arange(n))/3000);cache[k]=y/np.abs(y).max()
    return cache[k]
def taiko(f=62,d=.9,h=1):
    t=tt(d);x=np.sin(2*np.pi*np.cumsum(f*(1+1.1*np.exp(-t*28)))/SR)*np.exp(-t*5.5);x+=filt(rng.normal(size=len(t)),900,'low')*np.exp(-t*45)*1.3*h;return np.tanh(x*1.6)*.8
def tick(d=.09): t=tt(d);return filt(rng.normal(size=len(t)),5000,'high')*np.exp(-t*55)*.5
def wood(f=900): t=tt(.12);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.7*t))*np.exp(-t*45)
def pad(ms,d,a=.8):
    t=tt(d);x=sum(np.sin(2*np.pi*F(m)*t*(1+k))+.4*np.sin(4*np.pi*F(m)*t) for m in ms for k in(-.0018,.0018));e=np.minimum(1,t/a)*np.minimum(1,(d-t)/a);return x*e/len(ms)*.25
def brass(m,d):
    t=tt(d);f=F(m)*(1+.004*np.sin(2*np.pi*5.5*t)*np.minimum(1,t*2));ph=2*np.pi*np.cumsum(f)/SR;x=sum(np.sin(ph*k)/k*np.exp(-(k-1)*(.12+.35*np.exp(-t*9))) for k in range(1,11));return x*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.12)*.5
def flute(m,d):
    t=tt(d);f=F(m)*(1+.006*np.sin(2*np.pi*5*t)*np.clip(t*1.5-.4,0,1))*(1-.04*np.exp(-t*25));ph=2*np.pi*np.cumsum(f)/SR;x=np.sin(ph)+.25*np.sin(2*ph)+.08*np.sin(3*ph)+filt(rng.normal(size=len(t)),2500,'high')*.05;return x*np.minimum(1,t/.07)*np.clip((d-t)/.15,0,1)*.5
P=[0,4.2,13.8,23.6,33,42.6,53.6]
def seq(notes,t0,b,f,g,pan=0,inst=None):
    t=t0
    for m,l in notes:
        if m: add(mus,f(m) if inst is None else inst(m,l*b*.97),t,g,pan)
        t+=l*b
# 0 cover: hits and a rising run
for t,g in[(0,.9),(.35,1.2),(.65,1.2)]+[(1.3+i*.32,.75 if i%2 else 1) for i in range(8)]: add(mus,taiko(58+8*(g<.8)),t,g*.8)
for i,m in enumerate([57,60,62,64,67,69,72,74,76,79,81]): add(mus,koto(m),.05+i*.06,.4,-.3)
seq([(69,1),(72,.5),(74,.5),(76,1),(74,.5),(72,.5),(74,2)],1.3,.32,koto,.5); seq([(57,2),(64,2),(62,2),(57,2)],1.3,.32,koto,.45,.3)
for i in range(9): add(mus,tick(),1.3+i*.32,.35,.4)
# 1 home: warm major pentatonic
b=.42; t0=4.45; mel=[(74,1),(76,.5),(79,.5),(81,1),(79,1),(76,1),(74,.5),(71,.5),(74,2),(76,1),(79,.5),(81,.5),(83,1),(81,1),(79,1),(76,1),(79,2.5)]
seq(mel,t0,b,koto,.55,-.15); seq(mel,t0,b,None,.16,.2,flute)
for i in range(10):
    r=[43,40,48,50,43][i//2%5]; 
    for j,m in enumerate([r,r+12,r+19]): add(mus,koto(m,2.2),t0+i*2*b+j*b*.5,.42,.25)
for c,k in[([55,59,62],0),([52,55,59],4),([48,52,55],8),([50,54,57],12),([55,59,62],16)]: add(mus,pad(c,4.4*b),t0+k*b,.5)
for i in range(20): add(mus,wood(1100 if i%2 else 800),t0+i*b,.07,.5)
# 2 rift: drones and menace
t=tt(9.8); dr=(np.sin(2*np.pi*41.2*t)+.6*np.sin(2*np.pi*43.6*t)+.4*np.sign(np.sin(2*np.pi*82.4*t))*.4)*np.minimum(1,t/1.2)*np.minimum(1,(9.8-t)/.3); add(mus,filt(dr,500,'low'),13.8,.42)
add(mus,pad([52,53,58],4,1.4),14,.4); add(mus,pad([52,55,58,61],6.4,.6),17.1,.55)
for i in range(16): add(mus,taiko(48,1.1),17.1+i*.4,.5 if i%4 else .95)
seq([(64,1),(65,1),(64,1),(70,1),(68,1),(65,1),(64,2),(76,.5),(77,.5),(76,.5),(77,.5),(82,2)],17.1,.4,koto,.4,-.4); seq([(40,2),(41,2),(40,2),(46,2),(45,2),(41,2)],17.1,.4,None,.3,.1,brass)
# 3 chase
b=.21
for i in range(42):
    add(mus,taiko(70 if i%3 else 54,.6),23.9+i*b,.95 if i%8 in(0,3,6) else .35); add(mus,tick(),23.9+i*b,.3,.4)
seq([(m,1) for m in [64,67,69,71,69,67,64,62,64,67,69,74,71,69,67,69]*2+[64,67,69,71,74,71,69,67]],23.9,b,lambda m:koto(m,.8),.42,-.3)
seq([(40,8),(43,8),(45,8),(47,8),(40,10)],23.9,b,None,.34,0,brass)
# 4 alone, then resolve
seq([(69,2),(72,1),(71,1),(64,3),(0,.4)],33.7,.47,lambda m:koto(m,2.6),.55); add(mus,pad([45,52,57],4,1),33.2,.42); seq([(76,2.2),(74,1),(71,1.2),(69,2.6)],33.9,.47,None,.16,.2,flute)
for i in range(4): add(mus,taiko(46,.8),36.95+i*.46,.6+i*.15); add(mus,taiko(46,.5),37.1+i*.46,.35)
add(mus,pad([45,52,57,60],2,.7),36.9,.5)
for i in range(12): add(mus,taiko(56),38.65+i*.32,1 if i%4==0 else .4)
seq([(57,1.5),(60,.5),(62,1),(64,1),(69,3),(67,1),(69,3)],38.65,.32,None,.36,0,brass); add(mus,pad([45,52,57,60],3.9,.3),38.65,.5)
# 5 worlds: groove climbing one step per world
b=.2186; roots=[45,48,50,52,55]
for w in range(5):
    s=43.5+w*1.75; r=roots[w]
    for i in range(8):
        add(mus,taiko(56 if i in(0,3,6) else 80,.5),s+i*b,.9 if i in(0,3,6) else .3); add(mus,tick(),s+i*b,.35,.4); add(mus,koto(r+[0,12,7,12,0,12,7,10][i],.7),s+i*b,.42,.3); add(mus,koto(r+24+[0,3,5,7,10,7,5,3][i],.8),s+i*b,.36,-.3)
    add(mus,brass(r+12,1.2),s,.24)
for i in range(6): add(mus,taiko(60+i*4,.4),52.3+i*.2,.4+i*.1)
# 6 finale: the title tune at full size
b=.32; t0=53.8; tune=[(69,1),(72,.5),(74,.5),(76,1.5),(74,.5),(79,1),(76,1),(74,2),(72,1),(74,.5),(76,.5),(81,3)]
seq(tune,t0,b,koto,.5,-.2); seq(tune,t0,b,None,.34,.1,brass); seq([(45,4),(43,4),(48,2),(50,2),(45,3)],t0,b,None,.32,0,brass)
for i in range(13): add(mus,taiko(54 if i%4 in(0,3) else 74,.8),t0+i*b,1 if i%4 in(0,3) else .4); add(mus,tick(),t0+i*b,.35,.4)
add(mus,pad([57,60,64,69],4.6,.4),57.4,.7)
for i in range(3): add(mus,taiko(50,1.4),58.15+[0,.32,.48][i],1)
for i,m in enumerate([57,64,69,72,76,81]): add(mus,koto(m,2.6),58.6+i*.07,.5,-.3+i*.12)
# --- effects
def whoosh(d=.45,a=500,z=4500):
    t=tt(d);x=rng.normal(size=len(t));o=np.zeros(len(t));K=10
    for k in range(K): c=a*(z/a)**(k/(K-1));o+=filt(x,[c*.75,c*1.3],'band')*np.exp(-((t/d-(k+.5)/K)*5)**2)
    return o*np.sin(np.pi*np.minimum(1,t/d))*1.6
def pop(f=420): t=tt(.13);return np.sin(2*np.pi*np.cumsum(f*(1+1.6*t/.13))/SR)*np.exp(-t*26)
def stamp(): t=tt(.2);return np.sin(2*np.pi*np.cumsum(150*np.exp(-t*12)+50)/SR)*np.exp(-t*20)+filt(rng.normal(size=len(t)),1800,'low')*np.exp(-t*50)*.6
def thunder(d=2.4): t=tt(d);n=rng.normal(size=len(t));return np.tanh((filt(n,240,'low')*6*np.exp(-t*1.7)*(1+.6*np.sin(t*23)*np.sin(t*9))+filt(n,2200,'high')*np.exp(-t*24)*1.3)*1.2)
def shing(): t=tt(1.5);return sum(np.sin(2*np.pi*f*t*(1+.01*np.exp(-t*9)))*np.exp(-t*q) for f,q in[(2310,3),(3470,4),(5120,5),(6890,7)])*.25+filt(rng.normal(size=len(t)),5000,'high')*np.exp(-t*16)*.5
def boing(): t=tt(.3);return np.sin(2*np.pi*np.cumsum(260+520*t/.3)/SR)*np.exp(-t*9)
def splashy(): t=tt(.35);return filt(rng.normal(size=len(t)),[700,3500],'band')*np.exp(-t*13)
def voice(f0,d,fm,rough=.02):
    t=tt(d);f=f0*(1+rough*np.sin(2*np.pi*31*t));ph=np.cumsum(f)/SR;x=(ph%1)*2-1+rng.normal(size=len(t))*.12;y=sum(filt(x,[c*.86,c*1.15],'band')*g for c,g in fm);return y*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.06)
def ha(f): d=.2;t=tt(d);h=filt(rng.normal(size=int(.05*SR)),[900,3500],'band')*.5;return np.concatenate([h,voice(f*np.exp(-t*1.2),d,[(720,1.6),(1150,1.1),(2500,.4)],.05)*np.exp(-t*5)])
for p in P[1:]: add(fx,whoosh(),p-.03,.75)
panels={0:[0],1:[.35,3.4,6.1],2:[.35,3.3,6.4],3:[.35,3],4:[.35,3.9,5.6],5:[.9+i*1.75 for i in range(5)],6:[.2]}
for k,v in panels.items():
    for a in v: add(fx,stamp(),P[k]+a,.7)
for k,a in[(1,3.9),(1,6.6),(2,4),(2,6.8),(3,3.7),(4,7)]: add(fx,pop(),P[k]+a,.5)
for k,a in[(0,1.3),(1,.8),(2,.7),(4,1),(5,.3),(6,1),(6,4.6)]+[(5,1.2+i*1.75) for i in range(5)]: add(fx,whoosh(.25,1200,6000),P[k]+a,.28)
add(fx,thunder(3),0.0,.45)
for i in range(9): add(fx,thunder(2),13.8+.35+i*1.1,.9 if i<3 else .3,(-1)**i*.4)
add(fx,thunder(3),15.3,1.2)
t=tt(1.1);add(fx,(np.sin(2*np.pi*np.cumsum(300+900*t/1.1+40*np.sin(2*np.pi*11*t))/SR))*np.sin(np.pi*t/1.1)*.5,20.2,.35)
for i in range(5): add(fx,ha(170-i*7),18.35+i*.24,.55,.2)
for i in range(6): add(fx,ha(175-i*8),28.8+i*.27,.8,-.2)
add(fx,whoosh(.8,300,5000),23.95,1); add(fx,whoosh(1.6,300,3500),31.6,.8)
t=tt(3.6);rain=filt(rng.normal(size=len(t)),[1200,7000],'band')*np.minimum(1,t/.5)*np.minimum(1,(3.6-t)/.6);add(fx,rain,33.3,.13);add(fx,rain[::-1]*.6,36,.08)
add(fx,shing(),39.1,.8,-.3); add(fx,whoosh(.3,900,7000),39.05,.8)
for w in range(5):
    for i in range(3): h=43.5+w*1.75+.15+i*.5; add(fx,boing(),h,.3,(-.6+i*.5)*(-1 if w%2 else 1)); add(fx,splashy(),h+.46,.3)
add(fx,whoosh(.9,250,6000),53.75,1); add(fx,shing(),56.4,.5)
add(fx,stamp(),56.4,1); add(fx,taiko(44,1.5),56.4,1.1)
# room
def verb(x,s,d=1.5):
    n=int(d*SR);o=np.zeros_like(x);r=np.random.default_rng(s)
    for c in(0,1):
        ir=r.normal(size=n)*np.exp(-np.arange(n)/SR*4.2);ir=filt(ir,5200,'low');ir/=np.sqrt((ir**2).sum());L=N+n;o[:,c]=np.fft.irfft(np.fft.rfft(x[:,c],L)*np.fft.rfft(ir,L),L)[:N]
    return o
print('mus',np.sqrt((mus**2).mean()),'fx',np.sqrt((fx**2).mean()))
m=(mus+verb(mus,1)*.22)*.62+(fx+verb(fx,2)*.16)*.9; m=np.tanh(m*.9); f=np.ones(N);k=int(.7*SR);f[-k:]=np.linspace(1,0,k)**1.5; m*=f[:,None]
for a in range(0,62,4): print(a,round(20*np.log10(np.sqrt((m[a*SR:(a+4)*SR]**2).mean())+1e-9),1),end=' | ')
wavfile.write('raw.wav',SR,(m/np.abs(m).max()*.97*32767).astype(np.int16))
