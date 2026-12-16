"""Exercise actual controls and compare rendered pixels on an isolated save."""
def check_view(p, detail=False):
 js=p.evaluate
 state='JSON.stringify([wf.S.gold,wf.S.inv,wf.S.world.cont,wf.S.world.taken,wf.S.world.displayPositions,wf.S.world.unlocked])'
 before=js(state)
 p.keyboard.press('i')
 assert js('wf.G.menu==="examine" && wf.G.paused')
 cv=p.locator('#modal canvas')
 p.wait_for_function("document.querySelector('#modal canvas').dataset.ready==='yes'")
 start=cv.evaluate('c=>c.toDataURL()')
 print('examined',p.locator('#modal h2').inner_text(),len(start))
 assert len(start)>8000
 if detail:
  import os
  if os.getenv('VIEW'): p.screenshot(path=os.environ['VIEW'])
  box=cv.bounding_box()
  p.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
  p.mouse.down()
  p.mouse.move(box['x']+box['width']*.8,box['y']+box['height']*.8)
  p.mouse.up()
  def changed(prev):
   p.wait_for_function("s=>document.querySelector('#modal canvas').toDataURL()!==s",arg=prev)
   return cv.evaluate('c=>c.toDataURL()')
  rotated=changed(start)
  p.mouse.wheel(0,-300)
  changed(rotated)
  p.locator('#modal [data-a=reset]').click()
  p.wait_for_function("s=>document.querySelector('#modal canvas').toDataURL()===s",arg=start)
 p.keyboard.press('Escape')
 assert js('!wf.G.menu && !wf.G.paused') and js(state)==before
