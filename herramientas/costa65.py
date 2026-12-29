# Costa, puerto e islotes de 1965: OSM donde la costa no ha cambiado; plano de 1943 y fotos 136, 147 y 153 donde sí.
from base import *
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import affinity
O=osm();P=O[8692706][1]
QUEM=[(685,385),(665,391),(648,386),(636,372),(625,345),(617,304),(614,268),(613,224),(616,180),(625,136),(641,111),(662,93),(690,74),(712,66),(735,52),(741,43),(745,28),(747,7),(747,-5),(740,-16),(749,-30),(768,-40),(784,-46),(785,-57),(799,-65),(803,-78),(813,-90),(804,-102),(792,-112),(777,-122),(773,-140),(777,-158),(790,-178),(798,-188),(816,-190),(806,-200),(804,-212),(792,-216),(793,-222),(820,-226),(836,-236),(832,-241),(810,-244),(788,-244),(780,-250),(766,-258),(756,-276),(751,-292)] # de la cala al muelle, según la vista aérea de 1942: tres calitas con sus puntas y el morro, metido 25 m más adentro de lo que parecía
CANTIL=[(752,-321),(769,-356),(916,-442),(986,-483),(1036,-461),(1098,-436),(1140,-418)] # línea del muelle de ribera
costa=P[:146]+QUEM+CANTIL+P[292:]
def ancho(l,w):return LineString(l).buffer(w/2,cap_style='flat',join_style='mitre')
# camino de ribera, del muelle al espigón por el pie del morro (fotos 153, 129 y 138). Es calle de datos/calles.json; aquí se le da firme sobre el agua
RIBERA=[(745,-326),(750,-304),(757,-284),(768,-264),(782,-250),(792,-240),(797,-228),(794,-214),(800,-202),(796,-190),(786,-178),(776,-160),(772,-140),(777,-124),(790,-110),(804,-92)]
tierra=unary_union([Polygon(costa+[(-2893,1730)]).buffer(0),LineString(RIBERA).buffer(5.2,join_style='round')]).buffer(0)
tierra=tierra.difference(Polygon([(683,368),(724,368),(724,411),(698,411),(684,397)]).buffer(2)) # la punta del Quemado no tapa el club desde el agua (foto 50)
CARRETERA=[(558,165),(566,172),(575,170),(584,157),(592,141),(601,124),(612,109),(624,98),(635,91.5),(646,88)] # la Bajada sigue por detrás de la playa (fotos 149 y 45)
def lado(l,a,b,s0,s1,pas=2.): # franja junto a una línea, entre a y b metros a la derecha del avance, de s0 a s1
    L=LineString(l);n=max(2,int((s1-s0)/pas));P=[]
    for i in range(n+1):
        s=s0+(s1-s0)*i/n;p=L.interpolate(s);u=L.interpolate(max(0,s-1.5));v=L.interpolate(min(L.length,s+1.5));m=math.dist((u.x,u.y),(v.x,v.y));P.append((p.x,p.y,-(v.y-u.y)/m,(v.x-u.x)/m))
    return P,Polygon([(x+n0*a,z+n1*a) for x,z,n0,n1 in P]+[(x+n0*b,z+n1*b) for x,z,n0,n1 in P[::-1]]).buffer(0)
_,APARCA=lado(CARRETERA,-8.8,-3.2,33,92) # coches en batería, contra el talud
ATRIO=Polygon([(281.29,384),(278.9,383.4),(279.8,376.97),(292,379.85),(293.9,387),(291.86,386.5)]);PLACITA=Polygon([(279.3,360.7),(279.8,376.97),(292,379.85)]) # delante del Banco de Estado de Marruecos: acera honda y, hasta donde se juntan la avenida y la calle Melilla, calzada
ESCALERA=[(555,-38),(560.5,-23),(564,-8),(566,2),(570,14),(580,24),(585,38),(597,48),(603,62),(612,72),(619.5,81),(624,87.5),(628.5,93.6)] # de la calle del hotel a la playa
elip=lambda x,z,a,b,g=0:affinity.rotate(affinity.scale(Point(x,z).buffer(1,32),a,b),g,origin=(x,z))
GRANDE=Polygon([(974,-214),(986,-233),(995,-253),(1006,-263),(1029,-272),(1047,-269),(1060,-255),(1074,-239),(1078,-226),(1072,-203),(1056,-190),(1045,-184),(1022,-180),(1000,-188),(985,-200)])
ISLOTES=[('grande',GRANDE,14),('este',elip(1098,-204,18,23,-20),7),('sur',elip(1032,-163,20,8,-15),5.5),('bajo',elip(988,-134,13,6,20),2.6)]
MUELLE=Polygon(CANTIL+[(1150,-440),(1140,-466),(1118,-474),(1050,-505),(1005,-524),(975,-530),(905,-492),(830,-448),(757,-402),(733,-352),(738,-322)]) # explanada a 1,6 m
ESPIGON=ancho([(804,-86),(870,-124),(940,-164)],8.5)
TERRAZA=Polygon([(934,-172),(966,-219),(980,-222),(1000,-200),(998,-178),(980,-146),(946,-146)])
DIQUE_L=[(1138,-428),(1175,-392),(1216,-347),(1246,-300),(1262,-272),(1274,-240),(1279,-205)]
DIQUE=ancho(DIQUE_L,9)
ESC=[ancho([(804,-86),(870,-124),(940,-164)],8.5+13).difference(tierra.buffer(-3)),ancho([(x+8.5,z-5.5) for x,z in DIQUE_L[:-1]]+[(1290,-204)],19).union(Point(1279,-203).buffer(14)),LineString(RIBERA).buffer(9.4).difference(tierra)]
ESCOLLERA=unary_union(ESC).difference(unary_union([ESPIGON,TERRAZA,DIQUE,MUELLE])).difference(ancho([(x-10,z+6) for x,z in DIQUE_L],13)) # la cara de dentro del dique es muro
OBRA=unary_union([MUELLE,ESPIGON,TERRAZA,DIQUE])
TODO=unary_union([tierra,OBRA]+[g for _,g,_ in ISLOTES])
PLAYA=Polygon([(692,88),(662,93),(641,111),(625,136),(616,180),(613,224),(614,268),(617,304),(625,345),(636,372),(648,386),(655,400),(630,398),(600,360),(582,300),(570,240),(566,190),(570,140),(590,105),(620,86),(655,72),(690,74)]).buffer(6)
ROCAS=[(804,440.5,3.8,8.4,1),(723,420,5.5,9.5,2),(711,404,3,4,3),(748,440,3,3.5,4),(760,41,4,3,5),(792,-44,3.5,3,6),(1006,-287,3,1.6,7),(1116,-190,4,2.5,8),(1302,560,6,5,9),(833,-236,8,7,11),(822,-235,10,11,12),(811,-236,7,8.5,13)] # x,z,radio,alto,semilla: peñascos sueltos (foto 50); los tres últimos, la peña negra que entra en la dársena (foto 153 y vista aérea)
CASITAS=[(727,-214,0,1),(712,-226,2,.95),(670,-259,2,.85),(663,-283,2,1),(652,-285,0,.9),(643,-291,0,1),(780,-211,2,1),(762,-203,0,1),(784,-222,0,.85)] # x,z,tipo,escala: casas blancas de la ladera del puerto, medidas en las fotos 147 y 153
MORRO=Polygon([(662,-262),(690,-285),(720,-268),(752,-268),(775,-255),(800,-246),(838,-238),(810,-190),(772,-140),(815,-90),(790,-50),(750,40),(690,72),(650,20),(700,-60),(690,-90),(682,-160),(672,-225)]) # peña pelada que mira al puerto (fotos 147, 129 y 153)
ROCOSAS=[MORRO,Polygon([(770,-405),(900,-490),(1010,-530),(1130,-480),(1190,-560),(1180,-650),(1000,-630),(850,-560),(740,-440)]),Polygon([(620,392),(700,392),(800,455),(885,540),(930,660),(850,720),(760,640),(690,540),(600,440)]),Polygon([(499,12),(520,20),(541,0),(558,16),(552,48),(520,54),(499,36)])] # peña viva en las fotos 147, 153 y 51
LADERA=Polygon([(398,60),(455,40),(520,36),(600,30),(655,20),(690,20),(700,72),(655,72),(616,86),(585,108),(568,140),(560,186),(552,230),(552,300),(585,305),(602,350),(625,392),(655,402),(620,440),(560,440),(480,440),(410,412),(388,330),(378,180)]) # ladera del Quemado: parda, oscura y con mata (fotos 51, 143 y 149)
PINAR=Polygon([(330,-330),(520,-345),(640,-318),(672,-262),(676,-160),(692,-95),(600,-20),(540,20),(480,-60),(400,-140),(330,-190)]) # el pinar cierra la cumbre y la espalda, no la cara al puerto
PINAR_HOTEL=Polygon([(446,86),(470,74),(490,60),(506,52),(519,60),(514,90),(490,103),(472,110),(456,102)]) # la mancha oscura de pinos al pie del hotel: las esquinas, sacadas cruzando las fotos 50 y 51
