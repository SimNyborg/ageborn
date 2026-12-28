from PIL import Image, ImageDraw, ImageFont
import os
OUT='/home/user/ageborn/docs/signatures/reports/drop2-review'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
def lab(im,t):
    d=ImageDraw.Draw(im); w=d.textlength(t,font=F)
    d.rectangle([0,im.height-22,w+12,im.height],fill=(0,0,0)); d.text((6,im.height-20),t,fill=(255,230,120),font=F)
def frame_zoom(name,src,box,cap,zoomcap='zoom 2x'):
    im=Image.open(src); sc=im.width/844
    full=im.resize((844,390),Image.LANCZOS); lab(full,cap)
    bx,by,bw,bh=box
    z=im.crop((int(bx*sc),int(by*sc),int((bx+bw)*sc),int((by+bh)*sc)))
    z=z.resize((int(390*bw/bh),390),Image.LANCZOS); lab(z,zoomcap)
    W=Image.new('RGB',(full.width+z.width+6,390),(20,20,24)); W.paste(full,(0,0)); W.paste(z,(full.width+6,0))
    W.save(f'{OUT}/{name}.webp',quality=68); print(name,os.path.getsize(f'{OUT}/{name}.webp')//1024,'KB')
def grid(name,items,cols,cw,ch):
    rows=(len(items)+cols-1)//cols
    W=Image.new('RGB',(cols*cw+(cols-1)*6,rows*ch+(rows-1)*6),(20,20,24))
    for i,(src,cap,box) in enumerate(items):
        im=Image.open(src)
        if box:
            sc=im.width/844; bx,by,bw,bh=box; im=im.crop((int(bx*sc),int(by*sc),int((bx+bw)*sc),int((by+bh)*sc)))
        im=im.resize((cw,ch),Image.LANCZOS); lab(im,cap)
        W.paste(im,((i%cols)*(cw+6),(i//cols)*(ch+6)))
    W.save(f'{OUT}/{name}.webp',quality=68); print(name,os.path.getsize(f'{OUT}/{name}.webp')//1024,'KB')
C='caps/'
frame_zoom('art-burn',C+'burn-dev-844-normal.png',(232,115,380,190),'Burn, dev 844x390, t 67.45 s')
frame_zoom('art-focus',C+'focus-dev-844-normal.png',(232,115,380,190),'Focus, dev 844x390, t 55.5 s')
frame_zoom('art-tunnel-gate',C+'tunnelMine-dev-844-normal.png',(0,115,380,190),'Tunnel at your gate, dev 844x390, t 47.95 s')
frame_zoom('art-backstep',C+'backstep-dev-844-normal.png',(232,115,380,190),'Backstep, dev 844x390, t 13.8 s')
frame_zoom('art-square',C+'square-dev-844-normal.png',(232,115,380,190),'Square, dev 844x390, t 41.85 s')
frame_zoom('art-rampage',C+'rampage-dev-844-normal.png',(232,115,380,190),'Rampage, dev 844x390, t 72.15 s')
B=(232,115,380,190)
grid('art-reads',[(C+'tunnel-dev-844-normal.png','Tunnel under',B),(C+'spotting-dev-844-normal.png','Spotting',B),(C+'overrun-dev-844-normal.png','Overrun',B),(C+'firingLine-dev-844-normal.png','Firing Line',B)],2,560,280)
grid('art-lite-reduce',[(C+'burn-dev-844-lite.png','Burn, Lite',B),(C+'burn-dev-844-reduce.png','Burn, Reduce motion',B),(C+'tunnel-dev-844-lite.png','Tunnel, Lite',B),(C+'tunnel-dev-844-reduce.png','Tunnel, Reduce motion',B)],2,560,280)
D='details/'
grid('ui-sapper-detail',[(D+'sapper-844.png','Sapper, card detail 844x390',None),(D+'sapper-844-end.png','scrolled',None)],2,844,390)
grid('ui-square-wording',[(D+'carbineer-844.png','Carbineer: "they square up"',None),(D+'fusilier-844.png','Fusilier: "they form a Square"',None)],2,844,390)
im=Image.open(D+'steam_tractor-844.png').resize((844,390),Image.LANCZOS); lab(im,'Steam Tractor: "plough", card detail 844x390'); im.save(OUT+'/ui-tractor.webp',quality=68)
grid('ui-class-rows',[(D+f'{n}-844.png',n,None) for n in ['bronze_cannon','grand_marshal','steam_driller','trench_mortar']],2,844,390)
im=Image.open('crops/c667all.jpg'); im.save(f'{OUT}/ui-captions-667.webp',quality=66); print('cap667',os.path.getsize(f'{OUT}/ui-captions-667.webp')//1024)
grid('ui-warpath-tip',[('wp-tip-844.png','War Path Stone L2 tip, 844x390, sig=2',None),('wp-tip-667.png','667x375',None)],2,844,390)
