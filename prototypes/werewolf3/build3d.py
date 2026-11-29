# The werewolf as a tiny 3D figure of flat shapes (ellipsoids, tubes, plates), drawn from any yaw with painter's order: the side, the front and the three-quarter view
# from one model. Version "A with B's head": lean and wiry, long arms, big hands, a hound's legs, a brush of a tail, the head pushed forward. Own drawing (CC0).
# Axes: x to the creature's left, y down (the floor at 92), z forward. yaw 0: it faces us; yaw 90: it faces right.
# Usage: python3 build3d.py   -> werewolf-seite.svg, werewolf-vorn.svg, werewolf-schraeg.svg
import math
C=dict(fur='#6b4f38', dark='#3e2c1e', light='#b89a6c', chest='#8a6a48', line='#140d08', bone='#efe6cf', rag='#33302c', mouth='#2a0e0c', eye='#ffb020')
def mix(a,b,t):
    pa=[int(a[i:i+2],16) for i in (1,3,5)]; pb=[int(b[i:i+2],16) for i in (1,3,5)]
    return '#'+''.join('%02x'%round(x+(y-x)*t) for x,y in zip(pa,pb))
def figure(yaw_deg, name):
    th=math.radians(yaw_deg); co,si=math.cos(th),math.sin(th); items=[]
    def P(p):
        x,y,z=p; return (48+x*co+(z-4)*si, y, z*co-x*si)
    def add(depth,svg): items.append((depth,svg))
    def far_t(x): return 1-max(0,min(1,x*si/9))*0.9
    def side_fill(x): return mix(C['dark'],C['fur'],far_t(x))
    def ell(c,a,b,h,fill,d=None,sw=1.6):
        sx,sy,n=P(c); rx=math.hypot(a*co,b*si); add(n if d is None else d,f'<ellipse cx="{sx:.1f}" cy="{sy:.1f}" rx="{max(rx,0.6):.1f}" ry="{h}" fill="{fill}" stroke="{C["line"]}" stroke-width="{sw}"/>')
    def chain(pts,ws,fill,d=None):
        q=[P(p) for p in pts]; parts=[]; circ=''
        for i in range(len(q)-1):
            (x0,y0,_),(x1,y1,_)=q[i],q[i+1]; dx,dy=x1-x0,y1-y0; l=math.hypot(dx,dy) or 1; nx,ny=-dy/l,dx/l; a,b=ws[i]/2,ws[i+1]/2
            parts.append(f"M{x0+nx*a:.1f} {y0+ny*a:.1f} L{x1+nx*b:.1f} {y1+ny*b:.1f} L{x1-nx*b:.1f} {y1-ny*b:.1f} L{x0-nx*a:.1f} {y0-ny*a:.1f}Z")
        circ=''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{w/2}"/>' for (x,y,_),w in zip(q,ws)); dd=' '.join(parts)
        n=sum(p[2] for p in q)/len(q)
        add(n if d is None else d,f'<g fill="{C["line"]}" stroke="{C["line"]}" stroke-width="3.2"><path d="{dd}"/>{circ}</g><g fill="{fill}" stroke="none"><path d="{dd}"/>{circ}</g>')
    def poly(pts,fill,d=None,sw=1.3):
        q=[P(p) for p in pts]; n=sum(p[2] for p in q)/len(q)
        add(n if d is None else d,f'<path d="M{" L".join(f"{x:.1f} {y:.1f}" for x,y,_ in q)}Z" fill="{fill}" stroke="{C["line"]}" stroke-width="{sw}"/>')
    # tail: a heavy brush
    tail=[(0,56,-5),(0,60,-12),(0,67,-19),(0,76,-24),(0,83,-26)]
    chain(tail,[8,13,16,13,5],C['fur'],d=-30)
    poly([(0,80,-25),(0,90,-28),(0,81,-30)],C['light'],d=-29)
    # legs: a hound's (the knee forward, a high hock, a long foot)
    for s in (-1,1):
        x=5*s; f=side_fill(x)
        chain([(x,57,1),(x*1.15,68,10),(x*1.1,79,0),(x*1.1,88,6),(x*1.1,91,14)],[14,9.5,7,5.5,4.5],f)
        ell((x*1.1,90.4,10),3.8,6.5,2,f,sw=1.2)
        for k in (-1,0,1): poly([(x*1.1+k*1.3,90,15),(x*1.1+k*1.5,91.5,19),(x*1.1+k*0.5,90,16)],C['bone'],sw=0.8)
    # torso: leaning forward
    chain([(0,56,-1),(0,42,5)],[14,17],C['fur'],d=0)
    ell((0,56,-1),8,6.5,6,C['fur']); ell((0,48,2),7,6.5,6,C['fur']); ell((0,39,5.5),10.5,8.5,11,C['fur'])
    ell((0,30,3.5),11.5,7.5,5.5,mix(C['fur'],C['light'],0.45)); ell((0,40,9.8),5.2,3,7.5,C['chest'],d=9,sw=0)
    # arms: long, to big hands with long fingers and claws
    for s in (-1,1):
        x=9.5*s; f=side_fill(x)
        chain([(x,32,3),(x*1.15,45,4.5),(x*1.15,56,8)],[10,8,6],f)
        ell((x*1.15,59.5,8.5),3.5,2.8,3.8,f,sw=1.2)
        for k,(dx,dy,dz) in enumerate([(1.3,10,2.5),(0,11,3),(-1.3,10,2.5)]):
            b=(x*1.15+dx*0.5,61.5,9); e=(x*1.15+dx,60+dy,8.5+dz)
            chain([b,e],[2.8,2.2],f)
            poly([(e[0]-0.6,e[1],e[2]),(e[0]+0.6,e[1],e[2]),(e[0]+0.1,e[1]+3.5,e[2]+1)],C['bone'],sw=0.8)
    # waist rag
    ell((0,58,0),7.6,6.6,3,C['rag']); poly([(-5,58,6),(5,58,6),(4,65,6),(1.5,62.5,6.3),(0,67,6.3),(-2.5,62.5,6.3),(-4.5,66,6)],C['rag'],d=6.8)
    # mane: jags lying back along the spine, tufts at the shoulders
    for i,y in enumerate(range(27,50,6)):
        poly([(0,y,-4.5-i*0.3),(0,y+5,-4.5-i*0.3),(0,y+1,-12-i*0.2)],C['light'],d=-8)
    for s in (-1,1):
        poly([(9*s,27,1),(11*s,32,1),(15*s,31,-2)],C['light'],d=3); poly([(7*s,28,-2),(9*s,24,-4),(11*s,28,-3)],C['light'],d=-2)
    # neck and head
    chain([(0,29,4.5),(0,22,12)],[10,9],C['fur'])
    ell((0,16,16),7,7.6,7.6,C['fur'])
    for s in (-1,1):
        poly([(3*s,12,13),(7*s,1,12),(8*s,11,10)],C['fur'],d=12); poly([(3.8*s,10.5,12.5),(6.5*s,4.5,11.8),(7*s,10,10.5)],'#2a1a10',d=12.2,sw=0)
        poly([(4*s,22,12),(5*s,28,12),(2.5*s,24,15)],C['light'],d=13)
    chain([(0,23,17),(0,26,28)],[6,3.5],C['fur'],d=21)           # lower jaw, hanging
    chain([(0,21.8,21),(0,22.2,30)],[3.4,2.4],C['mouth'],d=22)   # the dark mouth
    chain([(0,17.5,20),(0,19.5,31)],[7,4.6],C['fur'],d=23)       # the muzzle
    for s in (-1,1):
        poly([(2.2*s,20.8,26.5),(1.2*s,20.8,26.5),(1.8*s,25,27.5)],C['bone'],d=24,sw=0.7); poly([(2.0*s,20.8,30.5),(0.8*s,20.8,30.5),(1.5*s,24.5,31.5)],C['bone'],d=24,sw=0.7)
        poly([(1.8*s,25,28),(0.8*s,25,28),(1.3*s,22,29)],C['bone'],d=24.5,sw=0.6)
        poly([(2.8*s,13,21.5),(5.4*s,12.5,18.5),(5*s,15.4,19.5)],C['eye'],d=30,sw=0.5)
        chain([(6.4*s,11.6,17.5),(1.4*s,13.4,22)],[1.6,1.6],C['line'],d=29)
    ell((0,18.8,32.4),2.4,2.2,2.2,C['line'],d=31,sw=0.5)
    items.sort(key=lambda t:t[0])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">\n  <!-- werewolf mock, {name}: one 3D model of flat shapes, yaw {yaw_deg}. Own drawing (CC0). -->\n  <g stroke-linejoin="round" stroke-linecap="round">\n    '+'\n    '.join(s for _,s in items)+'\n  </g>\n</svg>'
for yaw,name in ((90,'seite'),(0,'vorn'),(40,'schraeg')):
    open(f'werewolf-{name}.svg','w').write(figure(yaw,name))
