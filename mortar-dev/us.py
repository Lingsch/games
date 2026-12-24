# us.py files... : American spelling in everything a player can read. Only touches quoted text that has a space or starts with a capital, never names in the code.
import re,sys
W={'colour':'color','favour':'favor','harbour':'harbor','grey':'gray','plough':'plow','mould':'mold','arbour':'arbor','neighbour':'neighbor','honour':'honor','labour':'labor','rumour':'rumor','flavour':'flavor','armour':'armor','odour':'odor','vapour':'vapor','centre':'center','theatre':'theater','metre':'meter','litre':'liter','fibre':'fiber','jewellery':'jewelry','jeweller':'jeweler','traveller':'traveler','travelled':'traveled','travelling':'traveling','cancelled':'canceled','cancelling':'canceling','catalogue':'catalog','storey':'story','learnt':'learned','burnt':'burned','spelt':'spelled','towards':'toward','whilst':'while','organise':'organize','recognise':'recognize','realise':'realize','defence':'defense','offence':'offense','licence':'license','tyre':'tire','kerb':'curb','draught':'draft','cheque':'check','aeroplane':'airplane','aluminium':'aluminum','moustache':'mustache','pyjamas':'pajamas','sceptic':'skeptic','ageing':'aging','judgement':'judgment','modelled':'modeled','levelled':'leveled','signalled':'signaled','labelled':'labeled','fuelled':'fueled','carved':'carved'}
def fix(t):
    for a,b in W.items():
        for x,y in ((a,b),(a.capitalize(),b.capitalize())): t=re.sub(r'\b'+x+('(?! orange)' if a=='burnt' else '')+r"(s|ed|ing|er|ers|ful|able|y|ies|less|ings|'s)?\b",lambda m:y+(m.group(1) or ''),t)
    return t
S=re.compile(r"'(?:\\.|[^'\\\n])*'|\"(?:\\.|[^\"\\\n])*\"|`(?:\\.|[^`\\])*`")
for f in sys.argv[1:]:
    s=open(f).read(); n=0
    def r(m):
        global n
        t=m.group(0); b=t[1:-1]
        if ' ' in b or b[:1].isupper():
            u=fix(t)
            if u!=t: n+=1
            return u
        return t
    u=S.sub(r,s)
    if u!=s: open(f,'w').write(u); print(f,n)
