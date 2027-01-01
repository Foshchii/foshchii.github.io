import glob,base64,io,os
from PIL import Image
for f in sorted(glob.glob('shots/*.png')):
    n=os.path.basename(f)[:-4]
    if not any(k in n for k in ('arrival','review','course','liv','quest1','progress-full','solved','pic-','back','talk')):continue
    im=Image.open(f).convert('RGB')
    if im.width>900:im=im.resize((900,round(im.height*900/im.width)),Image.LANCZOS)
    im=im.crop((0,0,im.width,min(im.height,3200)))
    b=io.BytesIO();im.save(b,'JPEG',quality=68);e=base64.b64encode(b.getvalue()).decode()
    for i in range(0,len(e),3500):print('IMG','P-'+n,e[i:i+3500])
