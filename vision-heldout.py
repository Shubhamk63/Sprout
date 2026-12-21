"""Prepare public 000002.jpg through 000005.jpg saved as hold2.jpg through hold5.jpg. See VISION-RESULTS.md."""
from PIL import Image,ImageOps
for i,b in enumerate([(.38,.390,.666,.446),(.39,.386,.56,.45),(.258,.625,.656,.706),(.35,.39,.64,.46)],2):
 im=Image.open(f'hold{i}.jpg')
 r=im.crop(tuple(round(x*(im.width if j%2==0 else im.height)) for j,x in enumerate(b)))
 r=ImageOps.autocontrast(r.convert('L')).convert('RGB')
 r=r.resize((480,round(480*r.height/r.width)))
 t=Image.new('RGB',(512,512),'white')
 t.paste(r,(16,(512-r.height)//2));t.save(f'stamp{i}.png')
