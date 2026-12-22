from motion import *
# ---------------------------------------------------------------- letting go: both begin in the very pose the game holds while aiming (chars.js, st.aim)
AIM=dict(sp=(.02,-.70,0),hd=(0,.60,0),aL=(-1.57,0,1.05),fL=(-.05,0,0),hL=(0,0,0),aR=(-1.45,0,.50),fR=(-2.10,0,0),hR=(0,0,0),h=-.012,L=(.09,0,0),R=(-.08,0,0),sL=.06,sR=-.07)
CARRY=dict(sp=(.02,0,0),hd=(0,0,0),aL=(-.05,0,.09),fL=(-.14,0,0),hL=(0,0,0),aR=(-.05,0,-.09),fR=(-.14,0,0),h=0,L=(0,0,0),R=(0,0,0),sL=.03,sR=-.03)
BST=dict(aL=(40,.62),fL=(40,.7),aR=(64,.72),fR=(60,.70),sp=(44,.8),hL=(20,.5));C=[]
# a full draw: the string hand flies back past the ear, the bow arm stays on the mark and the bow rocks over in the fist, and he watches it go
C.append(bake('bow.loose',[(0,AIM),(1.4,dict(sp=(-.03,-.84,-.02),aL=(-1.60,0,1.12),aR=(-1.50,-.10,-.42),fR=(-2.02,0,0),hL=(.10,0,0)),'snap'),(4.5,dict(sp=(-.05,-.90,-.03),hd=(0,.74,0),aL=(-1.53,0,1.10),aR=(-1.34,-.20,-.86),fR=(-1.62,0,0),hL=(.42,0,0)),'out'),(11,dict(sp=(-.02,-.84,-.02),hd=(-.02,.72,0),aL=(-1.49,0,1.05),aR=(-1.18,-.15,-.80),fR=(-1.50,0,0),hL=(.36,0,0)),'io'),(18,dict(sp=(.05,-.42,0),hd=(.02,.36,0),aL=(-.80,0,.55),fL=(-.42,0,0),aR=(-.52,0,-.34),fR=(-.92,0,0),hL=(.10,0,0),h=-.008),'io'),(25,CARRY,'io')],26,soft=.8,wrist=False,stiff=BST))
# a quick shot: the fingers open, the hand drops away, and the bow is already coming down for the next
C.append(bake('bow.snap',[(0,dict(AIM,fR=(-1.5,0,0))),(1.4,dict(sp=(.00,-.76,0),aL=(-1.58,0,1.08),aR=(-1.38,-.05,-.05),fR=(-1.40,0,0),hL=(.08,0,0)),'snap'),(4,dict(sp=(.02,-.72,0),aL=(-1.48,0,1.00),aR=(-1.10,-.05,-.30),fR=(-1.20,0,0),hL=(.22,0,0)),'out'),(8,dict(sp=(.05,-.40,0),hd=(.02,.34,0),aL=(-.90,0,.60),fL=(-.35,0,0),aR=(-.55,0,-.25),fR=(-.85,0,0),hL=(.08,0,0)),'io'),(14,CARRY,'io')],15,soft=.75,wrist=False,stiff=BST))
if __name__=='__main__':
    import react
    save(react.C+C,'/home/claude/games/wayfarer/js/react-clips.js','// How people take a blow, and let go of a bowstring (Build 16.37). Made by motion/react.py and bow.py (wayfarer-art, art/studies/armoury-18/motion); the same format as clips.js.\n','REACT_CLIPS')
