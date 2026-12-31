# The terrace picture -> assets/view.webp: a clear evening sky is added above it for the hotel's name.
# python tools/view.py <picture> assets/view.webp <small preview.jpg>
# The far shore must lie at HORIZON (63.1 % of the height) and the river inside RIVER, both in assets/js/market.js.
import cv2,sys,numpy as np
p=cv2.imread(sys.argv[1]).astype(np.float32);print('picture',p.shape)
W=2304;k=W/p.shape[1];p=cv2.resize(p,(W,int(p.shape[0]*k)),interpolation=cv2.INTER_LANCZOS4 if k>1 else cv2.INTER_AREA);h=len(p)
H=round(W*.7926);SHORE=int(.481*h);sky=round(.631*H)-SHORE
o=np.zeros((H,W,3),np.float32);n=min(h,H-sky);o[sky:sky+n]=p[:n]
if sky+n<H: r=H-sky-n;o[sky+n:]=p[n-r:n][::-1]*.6
# sky: go on from the picture's own top, getting calmly bluer; blend over the first rows so no line shows
band=p[:int(.05*h)];edge=cv2.GaussianBlur(np.median(band,0)[None],(0,0),W*.06,borderType=cv2.BORDER_REPLICATE)[0]
slope=np.median(p[:int(.03*h)],(0,1))-np.median(p[int(.12*h):int(.15*h)],(0,1))
y=np.arange(sky)[:,None,None];a=((sky-y)/sky);high=np.array([226,190,152],np.float32)
o[:sky]=edge[None]*(1-a)**1.3+high*(1-(1-a)**1.3)
f=int(.06*h);t=np.linspace(0,1,f)[:,None,None];t=t*t*(3-2*t);o[sky:sky+f]=edge[None]*(1-t)+o[sky:sky+f]*t
o+=np.random.default_rng(1).normal(0,1.1,o.shape[:2])[...,None]
im=o.clip(0,255).astype(np.uint8);cv2.imwrite(sys.argv[2],im,[cv2.IMWRITE_WEBP_QUALITY,84]);print(im.shape,'sky',sky,'bottom gap',H-sky-n)
cv2.imwrite(sys.argv[3],cv2.resize(im,(1280,round(1280*H/W)),interpolation=cv2.INTER_AREA))
