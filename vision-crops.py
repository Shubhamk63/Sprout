"""Run in an isolated fixture folder with the two public JPGs from scanner-browser.test.mjs."""
from PIL import Image, ImageDraw, ImageOps, ImageEnhance, ImageFilter, ImageFont
from pathlib import Path
import glob
milk=Image.open(Path(__file__).with_name('sample-label.png')).convert('RGB')
milk.save("milk.png")
ImageEnhance.Brightness(milk).enhance(.15).save("dim.png")
milk.filter(ImageFilter.GaussianBlur(3)).save("blur.png")
milk.rotate(90,expand=True).save("rotate.png")
milk.save("compress.jpg",quality=6)
milk.resize((140,46)).save("tiny.png")
blank=Image.new('RGB',milk.size,'white')
blank.save("blank.png")
g=ImageDraw.Draw(blank)
for i,t in enumerate(["SHARP CHEDDAR CHEESE","MFG: 22 NOV 2026","USE BY: 22 DEC 2026","CONTAINS MILK"]):
 g.text((15,5+i*milk.height//4),t,'black',font=ImageFont.truetype("DejaVuSans.ttf",min(milk.height//5,milk.width//18)))
blank.save("cheese.png")
def save(im,name):
 im.thumbnail((480,240))
 tile=Image.new('RGB',(512,512),'white')
 tile.paste(im,((512-im.width)//2,(512-im.height)//2));tile.save('crop-'+name+'.png')
for p in ['milk.png','blur.png','dim.png','compress.jpg','tiny.png','rotate.png']:
 im=Image.open(p).convert('RGB')
 if p=='rotate.png':im=im.rotate(-90,expand=True)
 im=ImageOps.autocontrast(im.crop((int(.03*im.width),im.height//2,int(.58*im.width),int(.93*im.height))))
 save(im,p.split('.')[0])
 if p=='milk.png':
  for n in ['occlusion','glare','skew','shadow']:
   a=im.copy()
   if n=='occlusion':ImageDraw.Draw(a).rectangle((190,0,300,120),'white')
   if n=='glare':ImageDraw.Draw(a).ellipse((245,15,315,90),'white')
   if n=='skew':a=a.rotate(9,expand=True,fillcolor='white')
   if n=='shadow':ImageDraw.Draw(a,'RGBA').rectangle((0,0,260,120),(0,0,0,165))
   save(a,n)
im=Image.open('cheese.png')
save(im.crop((0,140,535,211)),'cheese')
save(im.crop((0,70,535,140)),'mfg')
for p,n,box in [(glob.glob('upload*.jpg')[0],'pack',(.04,.79,.99,.99)),('000001.jpg','box',(.22,.72,.72,.82))]:
 im=Image.open(p);save(im.crop(tuple(int(k*[im.width,im.height][i%2]) for i,k in enumerate(box))),n)
