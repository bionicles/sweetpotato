// SP-10. Batched independent runs share an immutable tape of draws per world.
// The Python driver checks dimensions before entering this compiled kernel.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <numeric>
#include <vector>
using namespace std;
constexpr int N=48, K=8, L=30, T=12, G=2400;
using Genes=array<uint8_t,L>;
using Ids=array<int,N>;
using Features=array<double,T>;
using Pick=array<int,K>;
enum Rule {UniformMix, Feedback, Pause, Tournament, Front, Spread, Novelty,
           Far, Minimum, Specialist, Niche, Discount, Rank, SpreadTwo, Split, NoPause};
struct Params {
    int rule, baseline, calendar, group, reduction, grow, transfer, pulse,
        novelty, boost, pooled, placement;
};
struct Sample {
    Genes g;
    Features x;
    double score, lottery, burden;
    bool pass;
};
struct Quality {double value, miss;};
struct Record {
    double product, parent, misses, diversity, group, moves, novel, reserve, fallback, active, early;
};
struct Candidates {
    Sample a[N];
    Ids order{};
    int count=0;
    // All rankings act only on eligible entries.
    Pick first() const {
        Pick p;
        copy_n(order.begin(),K,p.begin());
        return p;
    }
    bool better(int i,int j) const {
        return a[i].score==a[j].score ? i<j : a[i].score>a[j].score;
    }
    template<class F> Pick rank(int fixed, F key) const {
        Ids v=order;
        array<double,N> keys{};
        for(int i=fixed;i<count;i++)keys[v[i]]=key(v[i]);
        partial_sort(v.begin()+fixed,v.begin()+K,v.begin()+count,[&](int i,int j){
            return keys[i]==keys[j]? i<j : keys[i]>keys[j];
        });
        Pick p;copy_n(v.begin(),K,p.begin());return p;
    }
    bool dominates(int i,int j) const {
        bool strict=false;
        for(int f=0;f<T;f++){
            if(a[i].x[f]<a[j].x[f])return false;
            strict |= a[i].x[f]>a[j].x[f];
        }
        return strict;
    }
    Pick pareto(int fixed, bool spread) const {
        Pick out=first();
        int n=fixed;
        vector<int> pool(order.begin()+fixed,order.begin()+count);
        while(n<K) {
            vector<int> front,rest;
            for(int i:pool) {
                bool dominated=false;
                for(int j:pool)if(i!=j && dominates(j,i)){dominated=true;break;}
                (dominated?rest:front).push_back(i);
            }
            if(!spread)front.insert(front.end(),rest.begin(),rest.end());
            else if(n+int(front.size())>K){
                array<double,N> gap{};
                for(int f=0;f<T;f++){
                    sort(front.begin(),front.end(),[&](int i,int j){return a[i].x[f]<a[j].x[f];});
                    double span=a[front.back()].x[f]-a[front.front()].x[f];
                    if(span<=0)continue;
                    gap[front.front()]=gap[front.back()]=INFINITY;
                    for(int j=1;j+1<int(front.size());j++)
                        gap[front[j]]+=(a[front[j+1]].x[f]-a[front[j-1]].x[f])/span;
                }
                sort(front.begin(),front.end(),[&](int i,int j){return gap[i]==gap[j]?i<j:gap[i]>gap[j];});
            }
            for(int i:front){if(n==K)break;out[n++]=i;}
            pool.swap(rest);
        }
        return out;
    }
    Pick conventional(const Params& p,int age,double lost) const {
        switch(p.rule){
        case Tournament:{
            Ids v=order; sort(v.begin(),v.begin()+count,[&](int i,int j){return a[i].lottery>a[j].lottery;});
            Pick out;
            for(int j=0;j<count;j++)if(j<K || better(v[j],out[j%K]))out[j%K]=v[j];
            return out;
        }
        case Front: return pareto(0,false);
        case Spread: return pareto(0,true);
        case SpreadTwo: return pareto(6,true);
        case Rank:{
            array<int,N> r{};
            for(int j=0;j<count;j++)r[order[j]]=j+1;
            return rank(0,[&](int i){return log1p(-a[i].lottery)*r[i]*sqrt(double(r[i]));});
        }
        case Minimum: return rank(0,[&](int i){return *min_element(a[i].x.begin(),a[i].x.end());});
        case Discount: return rank(0,[&](int i){
            return a[i].score*sqrt(sqrt(.5*erfc((a[i].burden-1.5)/(.65*sqrt(2.)))));
        });
        case Far:{
            Pick out=first();
            for(int j=6;j<K;j++){
                array<int,N> d{};
                for(int h=0;h<count;h++){
                    int i=order[h],near=100000;
                    for(int k=0;k<j;k++){
                        int sq=0;
                        for(int f=0;f<L;f++){int t=a[i].g[f]-a[out[k]].g[f];sq+=t*t;}
                        near=min(near,sq);
                    }
                    d[i]=near;
                }
                int best=-1;
                for(int h=0;h<count;h++){
                    int i=order[h]; if(find(out.begin(),out.begin()+j,i)!=out.begin()+j)continue;
                    if(best<0 || d[i]>d[best] || (d[i]==d[best] && i<best))best=i;
                }
                out[j]=best;
            }
            return out;
        }
        case Niche:{
            array<bool,T> seen{};array<bool,N> lead{};
            for(int h=0;h<count;h++){
                int i=order[h];auto &v=a[i].x;int j=max_element(v.begin(),v.end())-v.begin();
                lead[i]=!seen[j];seen[j]=true;
            }
            return rank(0,[&](int i){return a[i].score+2*lead[i];});
        }
        case Specialist:{
            Pick out;array<bool,N> used{};
            for(int j=0;j<K;j++){
                int best=-1,k=(j%4)*3;double maxscore=-1;
                for(int i=0;i<N;i++)if(a[i].pass&&!used[i]){
                    double z=a[i].x[k]+a[i].x[k+1]+a[i].x[k+2];
                    if(z>maxscore){best=i;maxscore=z;}
                }
                out[j]=best;used[best]=true;
            }
            return out;
        }
        default:{
            int n=p.baseline;
            if(p.rule==Feedback||p.rule==NoPause)n=int(nearbyint(3*lost));
            if((p.rule==Feedback||p.rule==Pause)&&age<8)n=0;
            if(!n)return first();
            return rank(K-n,[&](int i){return a[i].lottery;});
        }}
    }
};

struct Memory {
    Features saved[32];int length=0,cursor=0;
    double distance(const Sample& c) const {
        if(!length)return c.lottery;
        double d1=100,d2=100,d3=100;
        for(int j=0;j<length;j++){
            double d=0;
            for(int t=0;t<T;t++){double delta=c.x[t]-saved[j][t];d+=delta*delta;}
            if(d<d1){d3=d2;d2=d1;d1=d;}
            else if(d<d2){d3=d2;d2=d;}else if(d<d3)d3=d;
        }
        return sqrt(d1)+sqrt(d2)+sqrt(d3);
    }
    void remember(const Candidates& c,const Pick& p){
        for(int i:p){saved[cursor]=c.a[i].x;cursor=(cursor+1)%32;length=min(32,length+1);}
    }
};

struct Controls {
    int group,cap,unusual;
};
Controls control(const Params& p,int age,double loss) {
    if(p.rule!=Split)return {0,0,0};
    bool recent=age<10;
    int size=clamp(p.group+(loss>.7?p.grow:0)-(recent?p.reduction:0),2,4);
    int moves=clamp(p.transfer+(recent?p.pulse:0),0,2);
    int novel=clamp(p.novelty+(loss>.7?p.boost:0)-(recent && p.boost>0?1:0),0,size);
    return {size,moves,novel};
}
Pick split_parents(const Candidates& c,Controls plan,Memory& mem,Record& rec) {
    int b=plan.group,a=K-b,limit=N-6*b;
    int main[N],other[N],n=0,m=0;
    for(int j=0;j<c.count;j++){
        int i=c.order[j];
        if(i<limit)main[n++]=i;else other[m++]=i;
    }
    int migrants=0;
    // Admit a high-performing explorer only if it beats a displaced main parent.
    if(n>=a && m>=b){
        while(migrants<plan.cap && m>=b+migrants+1 &&
              c.better(other[migrants],main[a-1-migrants]))migrants++;
    }
    Pick out{};
    int h=0;
    for(int i=0;i<min(n,a-migrants);i++)out[h++]=main[i];
    for(int i=0;i<migrants;i++)out[h++]=other[i];
    rec.moves=migrants;
    // If a group's screen is depleted, backfill from surviving entries.
    int offset=migrants;
    while(h<a){out[h++]=other[offset++];rec.fallback++;}
    for(int j=0;j<migrants;j++)out[h++]=main[a-migrants+j];
    int needed=K-h,available=m-offset;
    int exp=min(needed,available);
    int novel=min(plan.unusual,exp);
    for(int j=0;j<exp-novel;j++)out[h++]=other[offset++];
    if(novel){
        array<double,N> keys{};
        for(int j=offset;j<m;j++){
            auto& x=c.a[other[j]];
            keys[other[j]]=mem.distance(x);
        }
        partial_sort(other+offset,other+offset+novel,other+m,[&](int i,int j){
            return keys[i]==keys[j]?i<j:keys[i]>keys[j];});
        for(int j=0;j<novel;j++)out[h++]=other[offset++];
    }
    int extra=a;
    while(h<K){out[h++]=main[extra++];rec.fallback++;}
    rec.novel=novel;
    return out;
}
bool access(int schedule,int t,int age,double lost,int used){
    if(used>=960)return false;
    if(2*(G-t)<=960-used)return true;
    switch(schedule){
      case 0:return (t+1)%5==0;
      case 1:return age<12;
      case 2:return age<6 || (t+1)%11==0;
      case 3:return age<4 || (lost>.85 && (t+1)%6==0);
      case 4:return age<8 || (lost>.75 && (t+1)%10==0);
      default:return false;
    }
}
double weight(const Features& x,int group) {
    int k=group*3;
    double main=x[k]+x[k+1]+x[k+2];
    return (.85/3)*main+(.15/9)*(accumulate(x.begin(),x.end(),0.)-main);
}
double gene_diversity(const int* sums){
    int total=0;
    for(int j=0;j<L;j++)total+=sums[j]*(6*N-sums[j]);
    return 2.*total/(L*6*N*6*N);
}
struct Tape {
    const uint8_t *ancestor,*initial,*transmission,*draw,*ids; const uint16_t *pair;
    const double *center,*effects,*noise,*lottery;
    const uint8_t *target,*known;
};
int simulate(const Tape& tape,const Params& config,Record *history){
    Genes parents[K];int sums[L]={};
    for(int i=0;i<K;i++)copy_n(tape.initial+i*L,L,parents[i].begin());
    for(int i=0;i<N*L;i++)sums[i%L]+=tape.ancestor[i];
    double start=gene_diversity(sums),lost=0;
    int used=0,age=G,real_age=G,previous=config.rule==Split?config.group:0;
    Memory memory;
    for(int t=0;t<G;t++){
        if(t && tape.target[t]!=tape.target[t-1])real_age=0;else ++real_age;
        if(t && tape.known[t]!=tape.known[t-1])age=0;else ++age;
        auto plan=control(config,age,lost);
        bool take=access(config.calendar,t,age,lost,used);
        auto &rec=history[t];
        rec.early=real_age<15;
        rec.group=plan.group;
        rec.reserve=take*2;
        Candidates c;Quality truth[N];fill_n(sums,L,0);
        for(int i=0;i<N;i++){
            int slot=t*N+i;
            Sample& x=c.a[i];
            bool exploring=i>=N-6*plan.group;
            int left=exploring?K-previous:0,size=exploring?previous:K-previous;
            if(config.pooled){left=0;size=K;}
            if(size<2)return 1;
            int first=tape.pair[2*slot]%size;
            int second=(first+1+tape.pair[2*slot+1]%(size-1))%size;
            const auto& a=parents[left+first];const auto& b=parents[left+second];
            int reserve_start=config.placement?0:N-2;
            if(take && i>=reserve_start && i<reserve_start+2){
                int id=tape.ids[used++];
                copy_n(tape.ancestor+id*L,L,x.g.begin());
            }else{
                auto u=tape.draw+slot*2*L;
                for(int j=0;j<L;j++)
                    x.g[j]=tape.transmission[a[j]*20+u[j]]+tape.transmission[b[j]*20+u[j+L]];
            }
            double z[T+1]={};
            for(int j=0;j<L;j++){
                sums[j]+=x.g[j];double v=x.g[j]-tape.center[j];
                for(int k=0;k<=T;k++)z[k]+=v*tape.effects[j*(T+1)+k];
            }
            const double* err=tape.noise+slot*(T+1);
            x.burden=z[T]+err[T];x.pass=x.burden<=1.5;
            x.lottery=tape.lottery[slot];
            if(!x.pass)continue;
            Features hidden;
            for(int k=0;k<T;k++){
                x.x[k]=1/(1+exp(-z[k]-err[k]));
                hidden[k]=1/(1+exp(-z[k]));
            }
            x.score=weight(x.x,tape.known[t]);
            truth[i]={z[T]<=1.5?weight(hidden,tape.target[t]):0., double(z[T]>1.5)};
            c.order[c.count++]=i;
        }
        if(c.count<K){
            rec=Record{}; rec.reserve=take*2;
            return 0;
        }
        rec.active=1;
        rec.diversity=gene_diversity(sums);
        lost=clamp(1.-rec.diversity/start,0.,1.);
        sort(c.order.begin(),c.order.begin()+c.count,[&](int i,int j){return c.better(i,j);});
        Pick picks;
        if(config.rule==Split)picks=split_parents(c,plan,memory,rec);
        else if(config.rule==Novelty){
            picks=c.rank(K-config.baseline,[&](int i){return memory.distance(c.a[i]);});
            rec.novel=config.baseline;
        }else picks=c.conventional(config,age,lost);
        sort(picks.begin(),picks.end()-plan.group);
        sort(picks.end()-plan.group,picks.end());
        if(config.rule==Split||config.rule==Novelty)memory.remember(c,picks);
        bool seen[N]={};
        for(int i=0;i<K;i++){
            int chosen=picks[i],product=c.order[i];
            if(chosen<0 || chosen>=N || seen[chosen] || !c.a[chosen].pass)return 2;
            seen[chosen]=true;
            parents[i]=c.a[chosen].g;
            rec.parent+=truth[chosen].value/K;
            rec.product+=truth[product].value/K;
            rec.misses+=truth[product].miss/K;
        }
        previous=plan.group;
    }
    return used==960?0:3;
}

extern "C" int evaluate(const uint8_t *founders,const uint8_t *initial,const uint8_t *transmission,
 const uint8_t *draw,const uint8_t *ids,const uint16_t *pair,const double *center,const double *effects,
 const double *noise,const double *lottery,const uint8_t *target,const uint8_t *known,
 const int *parameters,int count,double *out){
    static_assert(sizeof(Record)==11*sizeof(double) && sizeof(Params)==12*sizeof(int));
    Tape tape{founders,initial,transmission,draw,ids,pair,center,effects,noise,lottery,target,known};
    for(int i=0;i<count;i++){
        const int* p=parameters+i*12;
        Params cfg{p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7],p[8],p[9],p[10],p[11]};
        Record r[G]={};
        int result=simulate(tape,cfg,r);
        if(result)return result;
        for(int j=0;j<G;j++){
            auto z=out+(i*G+j)*11;
            const Record& a=r[j];
            double values[]={a.product,a.parent,a.misses,a.diversity,a.group,a.moves,a.novel,
                             a.reserve,a.fallback,a.active,a.early};
            copy_n(values,11,z);
        }
    }
    return 0;
}
