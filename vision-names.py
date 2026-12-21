"""Run in the SmolVLM fixture folder. Generates centered name crops for evaluation."""
from PIL import Image,ImageDraw,ImageFont,ImageFilter
for key,title in dict(cheddar='SHARP CHEDDAR CHEESE',paneer='Fresh Paneer',curd='Probiotic Curd',sweet='Milk Chocolate',oat='Oat Milk',bread='Brown Bread',powder='Milk Powder',allergy='CONTAINS MILK',milk='Fresh Milk',salty='INGREDIENTS: SALT',nothing='KEEP REFRIGERATED',blur='Greek Yogurt',price='MRP 30.00').items():
 im=Image.new('RGB',(512,512),'white')
 g=ImageDraw.Draw(im)
 font=ImageFont.truetype('DejaVuSans-Bold.ttf',min(65,690//len(title)))
 g.text((256,256),title,anchor="mm",fill="black",font=font)
 if key=='blur': im=im.filter(ImageFilter.GaussianBlur(2))
 im.save('name-'+key+'.png')
