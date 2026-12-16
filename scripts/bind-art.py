"""Rebuild the 22 original magazine pages from the source crops and editorial copy."""
from pathlib import Path
import json
import random
from PIL import Image, ImageDraw, ImageFont, ImageOps

root=Path(__file__).resolve().parents[1]
deck=json.loads((root/'artwork/edition.json').read_text())
source=root/'artwork/source'
dest=root/'artwork/pages'
dest.mkdir(exist_ok=True)
w,h=640,883
fonts='/usr/share/fonts/truetype/liberation2/'
serif=fonts+'LiberationSerif-Regular.ttf'
italic=fonts+'LiberationSerif-Italic.ttf'
sans=fonts+'LiberationSans-Regular.ttf'
bold=fonts+'LiberationSans-Bold.ttf'
def font(size,face=serif):
 return ImageFont.truetype(face,size)
def image(i,size,center=(.5,.48)):
 im=Image.open(source/f'frame-{i:02}.webp').convert('RGB')
 return ImageOps.fit(im,size,Image.Resampling.LANCZOS,centering=center)
def ink(x):
 return x
def fade(im,top=0,bottom=0,whole=0):
 layer=Image.new('RGBA',im.size)
 d=ImageDraw.Draw(layer)
 for y in range(im.height):
  t=y/im.height
  a=int(whole+top*max(0,1-t*2.3)+bottom*max(0,(t-.48)/.52))
  d.line((0,y,im.width,y),fill=(16,10,16,min(255,a)))
 return Image.alpha_composite(im.convert('RGBA'),layer).convert('RGB')
def textbox(d,text,x,y,width,f,fill,leading=None):
 words=text.split();line=''; advance=leading or int(f.size*1.32)
 for item in words:
  candidate=(line+' '+item).strip()
  if line and d.textlength(candidate,font=f)>width:
   d.text((x,y),line,font=f,fill=fill);y+=advance;line=item
  else:line=candidate
 if line:d.text((x,y),line,font=f,fill=fill);y+=advance
 return y
def number(d,n,color,y=845):
 d.line((40,y-11,600,y-11),fill=color,width=1)
 d.text((40,y),'AFTERLIGHT   ·   FIELD EDITION 2026',font=font(12,bold),fill=color)
 d.text((592,y),str(n).zfill(2),font=font(13,sans),fill=color,anchor='ra')
def barcode(d,x,y,seed,fill):
 r=random.Random(seed);cur=x
 while cur<x+115:
  k=r.randint(1,4);d.rectangle((cur,y,cur+k,y+28),fill=fill);cur+=k+r.randint(1,3)
def save(im,n):
 im.save(dest/f'page-{n:02}.webp',quality=83,method=6)
cover=fade(image(1,(w,h),(.5,.54)),top=140,bottom=135,whole=26);d=ImageDraw.Draw(cover)
d.text((38,33),'AFTERLIGHT   /   EDITORIAL NO. 01',font=font(18,bold),fill='#fff5e9')
d.text((29,63),'2026',font=font(245,serif),fill='#fff7ed',stroke_width=0)
d.line((46,318,591,318),fill='#fffaf0',width=1)
d.text((48,334),'THE LAST LIGHT ON AN ORDINARY DAY',font=font(15,bold),fill='#fff8ee')
d.multiline_text((44,500),'Notes\nafter\ndusk',font=font(45,serif),fill='#ffede5',spacing=-2)
d.text((44,820),'TWENTY-TWO PAGES OF THINGS WE KEPT',font=font(10,bold),fill='#fff8ed');barcode(d,487,795,2026,'#fff7ee');save(cover,1)
tones=[
 ('#f7e4e7','#631a39','#b12146'),('#fce9e3','#701b34','#a84050'),('#dde0ed','#272748','#534479'),
 ('#e4e9d8','#323d29','#75824e'),('#e9d9dc','#3b263b','#75445d'),('#efd9cb','#58242c','#a1454c'),
 ('#ded6e1','#30243d','#7e5373'),('#ede1ce','#533a41','#b46c56'),('#e2eadb','#274936','#659275'),('#f1dfc9','#574036','#a57142')]
pics=[2,3,4,5,6,7,8,9,10,12]
for i,(label,title,body) in enumerate(deck['chapters']):
 n=2+i*2; bg,fg,mark=tones[i]; ix=pics[i]
 left=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(left)
 d.text((40,31),f'0{i+1}' if i<9 else '10',font=font(14,bold),fill=mark)
 d.text((75,30),label.upper(),font=font(14,bold),fill=fg)
 if i in (1,3,5,7,9):
  d.text((35,70),label,font=font(73,serif),fill=fg);left.paste(image(ix,(556,560)),(42,182))
  d.line((43,763,590,763),fill=mark,width=1);d.text((43,780),'A FRAME FROM THE FIELD EDITION',font=font(12,bold),fill=fg)
 else:
  left.paste(image(ix,(555,586)),(42,68))
  d.rectangle((42,676,214,804),fill=mark);d.text((56,695),'NOTES',font=font(31,serif),fill='#fff4ef');d.text((56,744),'EXPOSURE STUDY',font=font(12,bold),fill='#fff4ef')
  textbox(d,body,244,678,349,font(23,italic),fg)
 number(d,n,fg);save(left,n)
 right=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(right)
 if i%3==0:
  right.paste(image((ix%12)+1,(560,400)),(40,43));y=textbox(d,title,42,470,553,font(56),fg,59)
  textbox(d,body,45,y+24,531,font(28),fg,38)
 elif i%3==1:
  d.polygon([(90,150),(545,129),(575,740),(105,758)],fill='#fff5ef')
  right.paste(image(ix,(460,300)),(89,88))
  y=textbox(d,title,114,414,415,font(50),fg,54);textbox(d,body,115,y+26,415,font(27,italic),fg,37)
 else:
  y=textbox(d,title,42,57,546,font(60),fg,64)
  y=textbox(d,body,43,y+20,535,font(29,italic),fg,37)
  sy=max(y+43,389);right.paste(image((ix%12)+1,(555,790-sy)),(42,sy))
 d=ImageDraw.Draw(right);number(d,n+1,fg);save(right,n+1)
back=fade(image(4,(w,h)),top=145,bottom=153,whole=35);d=ImageDraw.Draw(back)
d.text((320,105),'THE LAST',anchor='ma',font=font(62),fill='#fff0e4')
d.text((320,170),'LIGHT',anchor='ma',font=font(109),fill='#fff0e4')
d.text((320,295),'There is more to notice tomorrow.',anchor='ma',font=font(22,italic),fill='#f4e0ea')
barcode(d,475,779,22,'#fff0e5');d.text((48,794),'AFTERLIGHT  /  2026',font=font(15,bold),fill='#fff0e5');save(back,22)
