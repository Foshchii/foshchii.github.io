import re,glob,base64
d={}
for f in sorted(glob.glob('/home/claude/shots/*.log')):
    for m in re.finditer(r'IMG (\S+) ([A-Za-z0-9+/=]+)',open(f,errors='replace').read()):d[m[1]]=d.get(m[1],'')+m[2]
for n,b in d.items():
    try: open('/home/claude/shots/'+n+'.jpg','wb').write(base64.b64decode(b))
    except Exception as e: print('unreadable',n,e)
print(sorted(d))
