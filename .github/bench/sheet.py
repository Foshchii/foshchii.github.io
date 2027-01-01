# Puts a walkthrough's screenshots on contact sheets and prints them to the log, because this is the only way out.
import glob,base64,io,sys,os
from PIL import Image,ImageDraw
def out(name,im,q=62):
    b=io.BytesIO();im.convert('RGB').save(b,'JPEG',quality=q);e=base64.b64encode(b.getvalue()).decode()
    for i in range(0,len(e),3500):print('IMG',name,e[i:i+3500])
fs=sorted(f for f in glob.glob('shots/*.png') if not f.endswith('-full.png'));full=sorted(glob.glob('shots/*-full.png'))
def sheet(files,name,w,per,maxh):
    for s in range(0,len(files),per):
        ims=[]
        for f in files[s:s+per]:
            im=Image.open(f).convert('RGB');im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS);ims.append((os.path.basename(f)[:-4],im.crop((0,0,w,min(im.height,maxh)))))
        H=max(i.height for _,i in ims)+18;S=Image.new('RGB',((w+10)*len(ims),H),'#8890a8');d=ImageDraw.Draw(S)
        for k,(n,i) in enumerate(ims):S.paste(i,(k*(w+10),18));d.text((k*(w+10)+3,3),n,fill='white')
        out(f'{name}-{s//per+1}',S)
if sys.argv[1:]==['single']:
    for f in fs:
        im=Image.open(f).convert('RGB');w=min(im.width,1500);out(os.path.basename(f)[:-4],im.resize((w,round(im.height*w/im.width)),Image.LANCZOS),80)
    fs=full=[]
if fs:
    wide=Image.open(fs[0]).width
    narrow=wide<=860
    A=os.path.basename(fs[0]).split('-')[0]
    sheet(fs,A+'-view',330 if narrow else 640,5 if narrow else 3,900)
    sheet(full,A+'-full',330 if narrow else 640,5 if narrow else 2,1900)
