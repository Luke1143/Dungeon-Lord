# Builds the two werewolf mocks (a: lean, almost upright; b: crouching, forward) from the same parts. Own drawing (CC0).
# Limbs are tubes (a joint is a circle): first all outlines, then all fills, so a limb has one clean outline.
# Usage: python3 build.py   -> werewolf-a.svg, werewolf-b.svg
import math
C=dict(fur='#6b4f38', dark='#3e2c1e', light='#b89a6c', chest='#8a6a48', line='#140d08', bone='#efe6cf', rag='#33302c')
def limb(pts, ws, fill, rot=None):
    """pts: joint positions, ws: widths; returns svg (outline pass, fill pass)"""
    parts=[]
    for i in range(len(pts)-1):
        (x0,y0),(x1,y1)=pts[i],pts[i+1]; dx,dy=x1-x0,y1-y0; l=math.hypot(dx,dy); nx,ny=-dy/l,dx/l; a,b=ws[i]/2,ws[i+1]/2
        parts.append(f"M{x0+nx*a:.1f} {y0+ny*a:.1f} L{x1+nx*b:.1f} {y1+ny*b:.1f} L{x1-nx*b:.1f} {y1-ny*b:.1f} L{x0-nx*a:.1f} {y0-ny*a:.1f}Z")
    circ=''.join(f'<circle cx="{x}" cy="{y}" r="{w/2}"/>' for (x,y),w in zip(pts,ws))
    d=' '.join(parts)
    return (f'<g fill="{C["line"]}" stroke="{C["line"]}" stroke-width="3.4"><path d="{d}"/>{circ}</g>',
            f'<g fill="{fill}" stroke="none"><path d="{d}"/>{circ}</g>')
def hand(x,y,col,s=0.8):
    return f'''<g transform="translate({x} {y}) scale({s})">
      <path d="M-4 0 L3 0 L4 5 L1 7 L-4 6Z M-3.5 5 L-5 14 L-2.4 14 L-1.4 6 M-0.5 6 L-0.5 16 L2 16 L2.2 6 M2.5 5 L5 13 L7 12 L4.5 4" fill="{col}"/>
      <path d="M-5 14 L-5.6 18 L-2.4 14 M-0.5 16 L-0.2 20 L2 16 M5 13 L7.6 16 L7 12" fill="{C['bone']}" stroke-width="1.1"/></g>'''
def build(name, rot, headrot, tail, hip, knee, hock, toe, lean_y):
    tails={'a':("M35 56 C22 54 10 64 4 84 L12 78 L12 88 L20 78 C30 72 38 64 37 58Z","M4 84 L12 78 L12 88 L8 84Z"),
           'b':("M35 54 C20 48 8 54 2 70 L10 66 L8 76 L18 68 L18 78 L26 66 C32 62 38 60 37 56Z","M2 70 L10 66 L8 76 L5 72Z")}[tail]
    legN=lambda dx:[(hip[0]+dx,hip[1]),(knee[0]+dx,knee[1]),(hock[0]+dx,hock[1]),(toe[0]+dx-8,toe[1]-3),(toe[0]+dx,toe[1])]
    wL=[12,8,6,5,4]
    far=limb(legN(8),wL,C['dark']); near=limb(legN(0),wL,C['fur'])
    foot=lambda dx,col:f'<path d="M{toe[0]+dx-8} {toe[1]-2} L{toe[0]+dx+4} {toe[1]-1} L{toe[0]+dx+5} 92 L{toe[0]+dx-9} 92Z" fill="{col}" stroke="{C["line"]}"/>'
    sh=(46,32); 
    arm=lambda dx,col:limb([(sh[0]+dx,sh[1]),(sh[0]+dx+5,sh[1]+14),(sh[0]+dx+5,sh[1]+26)],[9,7,5],col)
    af,an=arm(6,C['dark']),arm(0,C['fur'])
    handpos=(sh[0]+5,sh[1]+27)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
  <!-- werewolf mock {name}: less human than 3c; a slim wiry body, long arms with big long-fingered hands, a hound's legs, a big brush of a tail. Own drawing (CC0). -->
  <g stroke="{C['line']}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <path d="{tails[0]}" fill="{C['fur']}"/><path d="{tails[1]}" fill="{C['light']}" stroke="none"/>
    {far[0]}{far[1]}{foot(8,C['dark'])}
    <g transform="translate(0 {lean_y}) rotate({rot} {hip[0]} {hip[1]})">
      {af[0]}{af[1]}{hand(handpos[0]+6,handpos[1],C['dark'])}
      <path d="M34 {hip[1]+3} C32 46 33 38 38 31 L44 27 L52 31 C54 39 52 47 48 {hip[1]-1} L45 {hip[1]+4} C39 {hip[1]+5} 35 {hip[1]+4} 34 {hip[1]+3}Z" fill="{C['fur']}"/>
      <path d="M40 28 L33 29 L38 25 L34 20 L41 21 L41 14 L47 19 L49 13 L54 20 C49 20 45 24 41 28Z" fill="{C['light']}"/>
      <path d="M35 33 L29 34 L34 30 L31 26 L37 27 L37 31Z M34 46 L28 47 L33 43 L30 39 L35 40 L35 44Z" fill="{C['light']}"/>
      <path d="M47 36 C51 38 51 46 48 52 C45 46 45 40 47 36Z" fill="{C['chest']}" stroke="none"/>
    </g>
    {near[0]}{near[1]}{foot(0,C['fur'])}
    <path d="M34 {hip[1]-2} L47 {hip[1]-1} L46 {hip[1]+6} L43 {hip[1]+4} L41 {hip[1]+9} L38 {hip[1]+4} L35 {hip[1]+7}Z" fill="{C['rag']}"/>
    <g transform="translate(0 {lean_y}) rotate({rot} {hip[0]} {hip[1]})">
      <path d="M46 23 C53 23 60 25 62 29 L60 36 L48 34Z" fill="{C['fur']}" stroke="none"/>
      <g transform="rotate({headrot} 56 24)">
        <path d="M64 33 L60 41 L65 39 L64 46 L69 39 L71 36Z" fill="{C['light']}"/>
        <path d="M50 15 C50 6 60 4 66 10 L68 15 L82 19 C85 20 85 24 82 25 L75 26 L66 28 C56 28 50 22 50 15Z" fill="{C['fur']}"/>
        <path d="M52 9 L53 1 L61 8Z" fill="{C['fur']}"/><path d="M54 4 L55 8 L53 9Z" fill="#2a1a10" stroke="none"/>
        <path d="M66 27 L81 26 L77 32 L67 32Z" fill="#2a0e0c"/><path d="M64 29 L78 30 L74 36 L63 35Z" fill="{C['fur']}"/>
        <path d="M71 26.5 L72.5 31 L74 26.5Z M77 26 L78 29 L79.5 25.5Z M69 32 L70.5 28.5 L72 32Z" fill="{C['bone']}" stroke="none"/>
        <ellipse cx="83.5" cy="21.5" rx="2.4" ry="2.1" fill="{C['line']}"/>
        <path d="M59 12 L71 16" stroke-width="2.6" fill="none"/><path d="M62 15 L68 16.4 L63 18Z" fill="#ffb020" stroke="none"/>
      </g>
      {an[0]}{an[1]}{hand(handpos[0],handpos[1],C['fur'])}
    </g>
  </g>
</svg>'''
open('werewolf-a.svg','w').write(build('A (lean)',3,0,'a',(41,58),(50,68),(40,80),(53,90),-3))
open('werewolf-b.svg','w').write(build('B (crouching)',24,-16,'b',(40,58),(55,67),(36,79),(52,90),-2))
