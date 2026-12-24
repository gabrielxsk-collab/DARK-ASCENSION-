const ruido=(geo,a)=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+a*(Math.sin(x*7+y*3)+Math.sin(y*11+z*5)+Math.sin(z*13+x*4))/3;p.setXYZ(i,x*n,y*n,z*n)}geo.computeVertexNormals();return geo};
G.corpo=ruido(new THREE.SphereGeometry(1,28,20),.14);G.pedra=ruido(new THREE.DodecahedronGeometry(1,1),.28);
const UP=new THREE.Vector3(0,1,0);
