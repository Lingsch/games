# Asset stem, original ID, label, neighbourhood, study note, local Z target in GLTF, camera offset, eye elevation, radius, courier
plots=[
('Chapel','schapel','Chapel of the Tides','The upper town','Two bells flank a pair of tide mosaics. Each has twelve glass panels echoing the circular window above the chapel door.',7.45,.162, .114,13.72,(-.701,.122,9.901)),
('Harbour-House','shome','Harbour House','The upper town','A telescope looks past the porch rail. The two cups on the table belong to the best seats for watching the fleet come in.',5.612,.331,.123,10.887,(.402,.123,7.631)),
('Quiet-House','squiet','The Quiet House','The upper town','A cedar reading alcove and a bamboo water garden share the shade beneath the silk valances.',4.946,-.328,.158,9.639,(.522,.124,6.493)),
('Rose-House','srose','Rose’s House','The upper town','A climbing rose arch spans the path. Look for a sealed letter tucked into the box and a little handcart loaded with flowers.',5.732,-.301,.149,10.726,(-.578,.121,7.621)),
('Anchor-Forge','sforge','Anchor Forge','The upper town','The brick hearth faces a row of horseshoes. A stout timber block supports the anvil beside the water vat.',5.481,.258,.136,10.502,(-.481,.119,7.309)),
('Netter','shouseA','Netter House','The fishing coast','Weighted netting hangs between capped posts. Across the boardwalk, the willow pots are ready for the next tide.',4.759,.287,.149,10.418,(-.247,.122,6.241)),
('Gale','shouseB','Gale House','The fishing coast','A copper swallow perches above the striped wind sock. Cross-braced shutters and a stone wall shelter a bed of dune daisies.',4.441,-.251,.119,10.43,(.436,.122,5.848)),
('Salter','shouseC','Salter House','The fishing coast','The fill trough feeds shallow brine pans. Pale salt crystals collect in the finished trays below the guild banners.',4.852,.301,.169,10.803,(-.221,.122,6.528)),
('Rope','shouseD','Rope House','The fishing coast','A hand crank turns the winding drum. Dyed rope hangs on the drying frame above a row of colored bobbins.',4.785,-.349,.163,10.558,(.288,.122,6.083)),
('Admiralty','sadmiralty','The Admiralty','The waterfront','The original street study pairs the clock tower and citrus market. Pull back in 3D to see the harbour behind the roofs.',7.85,-.226,.159,15.203,(-2,.154,9.5)),
('Chandlery','schandler','Tamsin’s Chandlery','The waterfront','An anchor medallion marks the shop. Storm lamps, coiled line and channel floats fill the display beside the door.',5.553,.392,.131,10.991,(-.81,.148,6.04)),
('Shipwrights','swrights','Shipwrights’ Hall','The waterfront','A freshly painted hull rests on the launch cradle. Signal flags hang above a wheel and a stack of seasoned planks.',6.086,.331,.203,11.979,(.45,.095,8.33)),
('Iron-Company','scompany','Iron Company Hall','The waterfront','A crate hangs in a cargo sling opposite a freight wagon carrying sealed cases and metal ingots.',6.231,-.307,.15,12.036,(.2,.099,8.04)),
('Salt-Cellar','ssaltcellar','The Salt Cellar','The waterfront','A brass scale faces three bins under the striped awning. Tied sacks and evaporation trays line the edge of the market.',6.838,-.207,.139,11.791,(.263,.119,8.388))]
def src(n):
 return '../Trades/' if n in ['Anchor-Forge','Shipwrights','Iron-Company','Salt-Cellar'] else '../' if n=='Chandlery' else ''
new=[a[0] for a in plots if a[0]!='Admiralty' and not src(a[0])]
