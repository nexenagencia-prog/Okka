// Mean luminance and RGB offsets per band (0–35, 35–75, 75–100 percentiles).
const cinema=[
 ['B01','Beco de Jade','Pretos petróleo, meios-tons musgo e luz oliva. O laranja se destaca nas cenas de rua.',[[19,-6,2,0],[49,-4,3,-11],[119,-2,5,-26]],-.24],
 ['B02','Riviera','Sombras suaves, pele dourada e brancos em tom de creme. Para retratos à beira da água.',[[48,-1,2,-12],[117,17,-1,-35],[196,10,1,-32]],.04],
 ['B03','Estrada Solar','Sombras azul-petróleo e luz de mel. O contraste entre o carro e o céu lembra o fim de tarde.',[[32,-12,5,-1],[80,-4,5,-19],[183,23,0,-57]],-.09],
 ['B04','Cobre Antigo','Marrons profundos, ferrugem e verde envelhecido. Realces contidos para metal e arquitetura.',[[19,4,0,-6],[59,10,-1,-17],[129,-1,3,-19]],-.33],
 ['B05','Bosque Azul','Sombras azul-noite, folhagem discreta e luz quase neutra. Para retratos em meio à natureza.',[[19,-9,2,8],[51,-6,2,1],[145,0,1,-6]],-.32],
 ['B06','Cais','Sombras marinhas, verdes acinzentados e brancos levemente quentes. Para fotografia documental.',[[27,-12,4,6],[84,-2,2,-9],[172,4,0,-9]],-.21],
 ['B07','Ritmo Retrô','Sombras castanhas, vermelhos intensos e luz âmbar. Azuis vivos dão contraste aos interiores.',[[36,8,-2,-6],[77,29,-7,-30],[147,28,-5,-41]],.19],
 ['B08','Pulso Urbano','Pretos levemente vinho, pele quente e luz de bronze. Cores discretas para retratos na cidade.',[[25,4,-2,0],[69,13,-3,-14],[121,14,-2,-21]],-.23],
 ['B09','Fluorescente','Sombras azuladas, médios verde-menta e luz amarelada. Para ambientes com iluminação artificial.',[[18,-6,1,6],[82,-11,5,-2],[164,-5,5,-21]],-.29],
 ['B10','Vidro Fosco','Grafite nas sombras, cinza esverdeado e branco suave. Baixa saturação para interiores com luz difusa.',[[26,-4,2,-2],[96,-6,3,-3],[167,-2,1,-3]],-.44]
]
const cinemaInfo=new Map()
for(const [id,title,detail,bands,sat] of cinema){
 let key=id
 while(Object.hasOwn(styles,key))key+='·'
 names[key]=id+' · '+title
 styles[key]=[...bands,[sat]]
 cinemaInfo.set(key,detail)
}
