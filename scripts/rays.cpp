// Offline reference renderer. Reads world-space Three.js triangles, no image of the product.
#include <bits/stdc++.h>
using namespace std;
struct V{
 float x,y,z;
 float operator[](int i)const{return i==0?x:i==1?y:z;}
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(float b)const{return {x*b,y*b,z*b};}
 V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1/sqrtf(max(1e-20f,dot(*this))));}
};
struct Vert{V p,n;float u,v;};
struct Tri{float id;Vert a,b,c;V center()const{return (a.p+b.p+c.p)*.333333f;}};
vector<Tri> tri;
struct Node{V lo,hi;int a,b,l,r;};
vector<Node> tree;
int build(int a,int b){
 int k=tree.size();tree.emplace_back();V lo{1e6,1e6,1e6},hi=lo*-1;
 for(int i=a;i<b;i++)for(V p:{tri[i].a.p,tri[i].b.p,tri[i].c.p}){
 lo={min(p.x,lo.x),min(p.y,lo.y),min(p.z,lo.z)};hi={max(p.x,hi.x),max(p.y,hi.y),max(p.z,hi.z)};}
 tree[k]={lo,hi,a,b,0,0};
 if(b-a>6){V s=hi-lo;int d=s.x>s.y?0:1;if(s.z>s[d])d=2;int m=(a+b)/2;
 nth_element(tri.begin()+a,tri.begin()+m,tri.begin()+b,[d](auto&x,auto&y){return x.center()[d]<y.center()[d];});
 int l=build(a,m),r=build(m,b);tree[k].l=l;tree[k].r=r;}
 return k;
}
struct Ray{V o,d,inv;float t=1e6,u=0,v=0;int hit=-1;
 void trace(int index){
 auto &q=tree[index];V a=(q.lo-o)*inv,b=(q.hi-o)*inv;
 float near=max(max(min(a.x,b.x),min(a.y,b.y)),min(a.z,b.z));
 float far=min(min(max(a.x,b.x),max(a.y,b.y)),max(a.z,b.z));
 if(near>t||far<0||near>far+.000005)return;
 if(q.l){trace(q.l);trace(q.r);return;}
 for(int i=q.a;i<q.b;i++){
 auto&f=tri[i];V e=f.b.p-f.a.p,g=f.c.p-f.a.p,h=d.cross(g);float det=h.dot(e);
 if(fabs(det)<1e-11)continue;
 V s=o-f.a.p;float x=h.dot(s)/det;if(x<0||x>1)continue;
 V w=s.cross(e);float y=d.dot(w)/det;if(y<0||x+y>1)continue;
 float z=g.dot(w)/det;if(z>.000025&&z<t){t=z;u=x;v=y;hit=i;}
 }
 }};
unsigned char textures[14][1024*1024*3];
float sq(float x){return x*x;}
float bell(float x){return expf(-x*x);}
float noise(float x,float y){float f=sinf(x*1453+y*7667)*3546.2;return f-floorf(f)-.5;}
V env(V d,float blur=0){
 float k=atan2f(d.x,d.z),v=d.y;
 float l=.026+.21*max(0.f,v)+.5*bell((k+.7)*2)+.16*bell((k-2.8)*2);
 for(float a:{-2.49f,-1.24f,-.77f,.95f,2.26f}){
 float width=a==-.77f?.18:.047;
 l+=13*width/(width+blur)*bell((k-a)/(width+blur))*bell((v-.14)*1.5);
 }
 l+=7*bell((v-.82)/(.11+blur))+.35*bell((v+.5)*4);
 return V{1,.89,.7}*(l/(1+.079f*l));
}
V background(V p,V d){
 if(d.y<-.001&&p.y>-1.331&&p.y<8){
 V q=p+d*((-1.331-p.y)/d.y);
 if(q.z>-4.8){
 float grain=noise(q.x,q.z)*.047+noise(floor(q.x*110),floor(q.z*130))*.07;
 float shade=1-.95*expf(-powf(fabs(q.x)*1.16,6)-powf(fabs(q.z)*2.28,6));
 float beam=.6*bell((q.x+.8+q.z*.6)*1.4)+.18;
 float arc=4*bell((hypotf(q.x,q.z*1.84)-1.06)*22)*bell((q.x+.48)*1.4);
 float reflection=bell((abs(q.x)-.56)*6)*bell(q.z-1.23);
 return V{1,.68,.37}*((beam+grain+arc+.22*reflection)*shade);
 }}
 V q=p+d*((-3-p.z)/min(-.001f,d.z));
 float l=.022+.49*bell((q.x+1.7)*.8)*bell((q.y-1.6)*.8)+.08*bell(q.y*.9);
 l*=1-.67*bell((q.x+.78+q.y*.38+.17*sinf(3*q.y))*5);
 l*=1-.44*bell((q.x+1.08+q.y*.26+.26*sinf(4*q.y))*5)*bell(q.y-.9);
 l*=1-.66*bell((q.x+1.32+.62*sinf(2.44*q.y))*8)*bell((q.y-1.28)*1.35);
 l*=1-.53*bell((q.x+1.17-.56*sinf(2.12*q.y))*7)*bell((q.y-1.45)*1.4);
 return V{.56,.44,.145}*l;
}
V shade(V o,V d,int depth=0,int medium=0){
 if(depth>10)return env(d,.08)*.11;
 Ray r{o,d,{1/d.x,1/d.y,1/d.z}};r.trace(0);
 if(r.hit<0)return depth&&d.z>-.15?env(d,.12)*.35:background(o,d);
 auto&f=tri[r.hit];int id=f.id;
 V p=o+d*r.t,n=(f.a.n*(1-r.u-r.v)+f.b.n*r.u+f.c.n*r.v).unit();
 if(n.dot(d)>0)n=n*-1;
 float cosi=max(0.f,-d.dot(n));V refl=d+n*(2*cosi);
 float light=.42+.62*max(0.f,n.dot({-.63,.61,.48}));
 V col{};
 if(id<=3||id==8){
 int next=medium==id?0:id;
 if(medium==2&&id==1)next=1;
 float eta[]={1,1.52,1.52,1.36,1,1,1,1,1.43};
 float ratio=eta[medium]/eta[next],delta=1-ratio*ratio*(1-cosi*cosi);
 float F=sq((ratio-1)/(ratio+1));F+= (1-F)*powf(1-cosi,5);
 if(delta<=0)col=shade(p,refl.unit(),depth+1,medium)*.74+env(refl,.08)*.065;
 else{
 V t=(d*ratio+n*(ratio*cosi-sqrtf(delta))).unit();
 col=shade(p,t,depth+1,next)*(1-F)+env(refl)*F*(id==1?.62:1.);
 if(id==2)col=col*.5+env(refl,.035)*.119+V{.125,.077,.031}*light+V{1,.73,.42}*(.44*powf(1-cosi,3));
 if(id==1){
 float perimeter=abs(p.x)-.86+max(0.f,p.y-.817f)*.8+max(0.f,-p.y-.9f)*.65;
 float edge=bell(perimeter*154)+.6*bell((perimeter-.025)*210)+bell((p.y+1.305)*150);
 if(depth==0)col=col*(.83+.17*bell((p.y+.6)*3));
 float edge2=bell((abs(perimeter)-.127)*132)+bell((abs(perimeter)-.074)*148);
 float band=.24+.8*bell((p.y-.75)*13)+.84*bell((p.y+.84)*11)+.26*bell(p.y*5);
 float base=bell((p.y+1.29)*85)+.7*bell((p.y+1.128)*120)+.48*bell((p.y+1.094)*147);
 col=col+V{1,.65,.285}*((edge*.63+edge2*.18)*band+ .25*bell((abs(p.x)-.89)*12)*band+.135*bell((p.y+1.16)*10)+.18*base);
 if(depth==0){
 float facet=bell((perimeter-.09)*31)*(.09+.56*bell((p.y-.68)*8)+.64*bell((p.y+.76)*9));
 col=col+V{1,.62,.29}*(facet+.6*bell((p.y-1.2)*199)+.74*bell((p.y-.82)*142)*bell((abs(p.x)-.96)*16));
 }
 }
 }
 }else if(id==7||id==12||id==13){
 int i=clamp(int((f.a.u*(1-r.u-r.v)+f.b.u*r.u+f.c.u*r.v)*1024),0,1023);
 int j=clamp(int((1-f.a.v*(1-r.u-r.v)-f.b.v*r.u-f.c.v*r.v)*1024),0,1023);
 auto g=textures[id]+3*(i+j*1024);
 col=V{sq(g[0]/255.f),sq(g[1]/255.f),sq(g[2]/255.f)}*((1.18+noise(p.x,p.y)*.063)*light);
 }else if(id==10||id==11){
 col=V{.019,.052,.031}*((light+noise(p.x,p.y)*.11)*(id==11?.62:1));
 }else if(id==9)col={.012,.009,.005};
 else {
 float grain=noise(floorf(p.x*17),p.y)*.074+noise(p.x,p.y)*.05;
 col=V{1,.6,.215}*(env(refl,id==4?.21:.043)*.51+V{1,.76,.58}*(.27*light+grain));
 if(id==6)col=col*1.4; if(id==4)col=col*(.72+.7*bell((p.x+.29)*10)+.15*bell((p.x+.08)*6));
 if(id==4)col=col+V{1,.67,.31}*(.37*bell((abs(p.x)-.28)*165)+.26*bell((p.y-1.44)*140));
 }
 if(medium==3)col=col*V{expf(-r.t*.045),expf(-r.t*.34),expf(-r.t*1.16)}+V{.18,.079,.012}*((1-expf(-r.t))*(.28+.5*bell((p.x-.36)*3)+.87*bell((p.y+.93)*6)));
 else if(medium==1)col=col*V{1,.994,.974};
 return col;
}
int main(int argc,char**argv){
 if(argc<7)return 1;
 Tri f;ifstream in(argv[1],ios::binary);while(in.read((char*)&f,sizeof f))tri.push_back(f);
 if(tri.empty())return 2;
 build(0,tri.size());
 for(int k:{7,12,13})if(!ifstream(to_string(k)+".rgb",ios::binary).read((char*)textures[k],sizeof textures[k]))return 3;
 int w=atoi(argv[2]),h=atoi(argv[3]),s=atoi(argv[4]),view=atoi(argv[5]);float a=atof(argv[6])*M_PI/180;
 V target{0,.19,0},forward{float(sin(a)),0,float(cos(a))},up{0,1,0};float H=4.05;
 if(view==12){target={0,.19,0};H=4.55;}
 if(view==6){forward={0,1,.001};up={0,0,-1};H=3.15;}
 if(view==7){target={-.34,.65,.528};H=1.64;forward={-.34,.12,1};}
 if(view==8){target={0,1.61,0};H=1.2;forward={.24,.26,1};}
 if(view==9){target={0,-1.09,.18};H=1.64;forward={.29,.2,1};}
 if(view==10){target.y=.55;H=4.95;}
 if(view==11){target={-1.1,.15,1.15};H=4.55;forward={-.08,.1,1};}
 forward=forward.unit();V right=up.cross(forward).unit();up=forward.cross(right);
 vector<unsigned char> image(w*h*3),alpha(w*h);
 #pragma omp parallel for schedule(dynamic,2)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){
 V col{};
 for(int i=0;i<s;i++)for(int j=0;j<s;j++){
 V shift=right*((x+(i+.5)/s-w*.5)*H/h)+up*((h*.5-y-(j+.5)/s)*H/h);
 V d=(shift-forward*18).unit();V eye=target+forward*18;
 if(view==12){
 Ray r{eye,d,{1/d.x,1/d.y,1/d.z}};r.trace(0);
 if(r.hit<0)continue;
 alpha[y*w+x]=255;
 }
 col=col+shade(eye,d);
 }
 for(int k=0;k<3;k++){float b=max(.0f,col[k]/(s*s));b=b<.68?b:.68+.32*(1-expf(-3.125*(b-.68)));
 image[(y*w+x)*3+k]=clamp(int(255*sqrtf(b)),0,255);}
 }
 if(view==12)ofstream("alpha.raw",ios::binary).write((char*)alpha.data(),alpha.size());
 cout<<"P6\n"<<w<<" "<<h<<"\n255\n";cout.write((char*)image.data(),image.size());
}
