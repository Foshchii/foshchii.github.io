# compose.py <out.jpg> <title=picture> ...: phone pictures side by side, each under its title
import sys
from PIL import Image,ImageDraw,ImageFont
out,*items=sys.argv[1:];W=390;pad=24;f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
ims=[]
for it in items:
    t,p=it.split('=',1);im=Image.open(p).convert('RGB');ims.append((t,im.resize((W,round(im.height*W/im.width)),Image.LANCZOS)))
H=max(i.height for _,i in ims);S=Image.new('RGB',(pad+(W+pad)*len(ims),H+66+pad),'#e8ebf3');d=ImageDraw.Draw(S)
for k,(t,i) in enumerate(ims):
    x=pad+k*(W+pad);d.text((x,24),t,font=f,fill='#1f2a4d');S.paste(i,(x,66))
S.save(out,quality=86);print(S.size)
