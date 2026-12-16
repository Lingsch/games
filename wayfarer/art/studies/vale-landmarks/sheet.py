import numpy as np
from PIL import Image,ImageFilter
atlas=Image.new('L',(1024,512))
for i,k in enumerate(['granny','wickhut','fisher','tower']):
 atlas.paste(Image.fromarray(np.load('work/'+k+'.npy')).filter(ImageFilter.GaussianBlur(1.5)),(256*(i%4),128*(i//4)))
atlas.save('game/landmarks/wayside.png')
