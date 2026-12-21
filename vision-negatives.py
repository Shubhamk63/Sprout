"""Generate synthetic negative controls for stamp inference with Pillow."""
from PIL import Image, ImageDraw, ImageFont
cases={
  "allergen":["CONTAINS MILK, SOY", "ALLERGENS: WHEAT"],
  "packed":["MFG: 2027.08.15"],
  "multiple":["MILK   EXP 20 NOV 2028","BREAD  EXP 30 NOV 2028"],
  "batch":["LOT 20270705"],
  "receipt":["PURCHASE DATE 2026.11.22"],
  "calendar":["2028.01.22", "SATURDAY"],
  "partial":["BEST BEFORE 05/2027"],
  "relative":["USE WITHIN 7 DAYS","AFTER OPENING"]
}
for key,lines in cases.items():
 im=Image.new("RGB",(512,512),"white")
 draw=ImageDraw.Draw(im)
 font=ImageFont.truetype("DejaVuSans.ttf",min(42,740//max(map(len,lines))))
 for i,line in enumerate(lines):
  draw.text((256,256+int((i-(len(lines)-1)/2)*58)),line,font=font,fill="black",anchor="mm")
 im.save("negative-"+key+".png")
