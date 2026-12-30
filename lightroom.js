// Original Okka grades. Each tuple defines a base tone curve, RGB curves and eight HSL bands.
const seasonKeys=[],lrKeys=[],seasonData=[
 ['Sunbound','Casal REC','Viagem e vlog · sol dourado, pele quente e sombras em verde-petróleo.',
 [6,56,134,203,250],[1,62,135,201,255],[4,66,129,193,251],[11,70,122,177,235],
 [[3,-7,2],[-3,5,5],[-13,-16,1],[-25,-40,-8],[3,-10,1],[-17,-23,-8],[0,-35,0],[0,-20,0]],-5,12],
 ['Glass District','Pat Kay','Cidade · concreto claro, azuis de aço e luzes âmbar.',
 [3,50,125,202,249],[0,55,124,192,255],[4,65,130,192,251],[11,77,136,193,247],
 [[-4,12,0],[-6,9,2],[-17,-27,0],[-15,-62,-9],[8,-16,-4],[-6,-15,-12],[0,-36,0],[-5,-15,0]],-10,9],
 ['Olive Frame','Garrett King · Shortstache','Lifestyle · verdes oliva, pretos suaves e tons de couro.',
 [11,53,117,189,239],[3,66,133,199,253],[4,68,129,193,248],[2,62,117,177,240],
 [[5,-16,0],[1,-8,6],[-9,-32,-3],[-32,-43,-15],[-10,-39,-6],[-16,-42,-5],[0,-45,0],[0,-38,0]],-8,3],
 ['Fjord Line','Luke Stackpoole · WithLuke','Paisagem · névoa fria, mar profundo e vegetação discreta.',
 [5,47,119,194,244],[0,54,120,188,251],[4,67,132,194,250],[10,73,138,199,254],
 [[5,-8,0],[-7,3,2],[-17,-36,-4],[-12,-53,-10],[6,7,-8],[-19,-16,-14],[0,-48,0],[0,-40,0]],-6,7],
 ['Reel Dust','Jamie Windsor','Filme analógico · pretos levantados, vermelhos densos e brancos cremosos.',
 [16,65,130,192,238],[6,71,139,203,254],[1,65,128,193,251],[8,63,119,178,228],
 [[-5,11,-6],[-4,0,4],[-7,-10,2],[9,-25,-5],[0,-17,0],[-12,-28,5],[0,-28,0],[0,-22,2]],-6,4],
 ['Rose Linen','Julia Trotti','Retrato editorial · pele luminosa, rosas delicados e baixa saturação nos verdes.',
 [9,70,143,207,248],[5,70,135,197,255],[1,63,126,190,251],[9,70,129,189,246],
 [[-5,-5,8],[-5,-11,9],[-14,-34,4],[-22,-47,5],[0,-28,5],[-8,-28,9],[0,-10,0],[0,7,5]],-5,4],
 ['Ivory Veil','Jose Villa','Casamento · luz difusa, brancos claros e folhagem em verde-sálvia.',
 [5,73,150,212,253],[2,65,131,196,255],[3,68,131,193,254],[4,66,125,183,245],
 [[3,-10,7],[1,-15,8],[5,-28,8],[12,-39,8],[0,-30,8],[-9,-24,11],[0,-27,0],[0,-15,5]],-9,5],
 ['Neon Signal','Liam Wong','Noite urbana · ciano elétrico e magenta nos letreiros.',
 [2,40,110,201,251],[5,59,128,208,255],[0,58,122,188,250],[14,86,157,211,255],
 [[-15,20,-2],[-10,0,6],[0,-28,1],[30,-15,0],[6,27,5],[-21,22,-9],[12,24,4],[7,22,3]],4,14],
 ['Night Crossing','Spyros Panos','Rua à noite · sombras azul-petróleo e pontos de luz alaranjados.',
 [1,41,111,186,247],[0,48,123,207,255],[4,68,135,194,249],[7,79,138,177,223],
 [[4,8,-2],[-4,17,7],[-20,4,4],[23,-51,-6],[5,9,-2],[-18,-21,-14],[0,-65,0],[0,-37,0]],-8,8],
 ['Summit Run','Max Pawlikowsky','Aventura · contraste forte, rocha fria e vegetação cor de cobre.',
 [2,44,122,209,250],[0,60,133,197,253],[2,62,125,190,251],[7,72,127,186,247],
 [[5,3,0],[-9,13,2],[-27,-6,-5],[-40,-49,-16],[0,-17,-4],[-8,-28,-14],[0,-45,0],[0,-25,0]],-9,9],
 ['CAM 01','casal.rec','Retrato em luz natural, pele dourada, verdes oliva e brancos cremosos.',
 [4,54,124,193,251],[1,67,138,201,255],[1,63,128,191,252],[0,52,108,169,240],
 [[3,-2,-3],[1,-14,3],[2,-15,-8],[-30,-3,-19],[-18,-32,-8],[-9,-36,-5],[0,-25,0],[6,-15,0]],-4,2],
 ['CAM 02','casal.rec','Piscina em Bali · água turquesa, folhagem intensa e sombras profundas.',
 [1,44,125,205,255],[0,53,122,194,255],[3,68,132,193,255],[5,68,130,191,253],
 [[2,-14,0],[-2,-21,2],[2,-10,-3],[3,8,-11],[-6,20,8],[-27,9,5],[0,-32,0],[0,-25,0]],-2,6],
 ['CAM 03','casal.rec','Dunas · céu azul pastel, areia clara e pele bronzeada.',
 [2,58,137,204,254],[0,59,128,196,255],[1,65,131,193,251],[9,74,137,189,240],
 [[3,1,2],[-4,6,2],[-9,-41,7],[-15,-47,3],[3,-42,10],[-23,-44,21],[0,-40,0],[0,-33,0]],-6,3],
 ['CAM 04','casal.rec','Retrato em Xi’an · fundo cinza, sombras azul-marinho e pele acobreada.',
 [3,47,121,191,236],[0,62,130,194,255],[1,63,126,192,254],[7,74,131,188,243],
 [[2,1,-1],[-7,13,1],[-14,-59,0],[-10,-78,-7],[8,-73,-3],[-4,-62,-9],[0,-65,0],[5,-48,0]],-10,0],
 ['CAM 05','casal.rec','Interiores · cinzas de aço, luz fria e tons de pele suaves.',
 [3,55,116,181,249],[0,54,118,185,255],[2,65,131,194,252],[9,77,140,196,243],
 [[-2,-13,0],[-7,-28,1],[-8,-52,2],[14,-33,-6],[7,-40,-4],[-9,-39,-6],[0,-44,0],[0,-29,0]],-16,-4],
 ['CAM 06','casal.rec','Hong Kong · azul-petróleo nas sombras, luz âmbar e névoa esverdeada.',
 [2,48,112,182,247],[0,43,114,198,255],[2,74,139,202,250],[9,82,135,169,209],
 [[6,10,1],[-3,15,6],[-11,-20,1],[15,-49,-2],[-5,-23,-6],[-28,-27,-8],[0,-49,0],[5,-36,-3]],-5,4],
 ['CAM 07','casal.rec','Contraluz em Oslo · pretos recortados, azul profundo e luz quase branca.',
 [0,29,125,222,255],[0,49,120,195,255],[0,61,127,194,255],[2,83,142,186,251],
 [[0,-43,0],[0,-42,0],[0,-60,4],[0,-76,-6],[14,-37,-13],[0,-8,-12],[0,-54,0],[0,-54,0]],-22,-7],
 ['CAM 08','casal.rec','Moda em Oslo · marfim ensolarado, céu azul acinzentado e preto denso.',
 [0,50,139,212,255],[1,64,137,202,255],[1,66,132,193,249],[5,70,123,176,231],
 [[1,15,-2],[1,-6,4],[-8,-38,8],[-12,-56,0],[-5,-48,0],[-26,-46,-2],[0,-52,0],[0,-29,0]],-7,3],
 ['CAM 09','casal.rec','Ribeira · sombras verde-mar, fachadas de terracota e céu dourado.',
 [6,54,119,189,246],[0,54,126,203,255],[4,71,139,199,248],[6,72,118,157,203],
 [[8,-2,-2],[-4,9,-1],[-6,-12,4],[-19,-40,-7],[-12,-38,-5],[-39,-44,3],[0,-50,0],[8,-41,0]],-8,2],
 ['CAM 10','casal.rec','Estúdio · sombras índigo, luz pêssego e grão fino.',
 [2,43,117,201,248],[1,62,139,212,255],[1,58,122,185,236],[9,82,144,183,221],
 [[1,15,-2],[-6,8,3],[-16,-40,0],[5,-69,-6],[17,-42,-8],[-2,-13,-8],[0,-31,-3],[4,-24,0]],-6,3],
 ['CAM 11','casal.rec','São Paulo · pele rosada, verdes suaves e reflexos ciano na cidade.',
 [3,59,143,211,255],[0,56,125,197,255],[1,67,133,193,249],[7,76,137,191,240],
 [[-3,1,1],[-9,-12,9],[-3,-43,4],[17,-43,-8],[2,-29,-2],[-20,-39,2],[0,-38,0],[0,-12,1]],-9,5],
 ['CAM 12','casal.rec','Valência · luz clara, fachadas pastel, sombras frias e vermelho vivo.',
 [2,56,145,209,253],[0,56,125,193,255],[2,67,134,198,255],[8,76,126,181,244],
 [[-2,24,2],[-2,-9,7],[-6,-54,6],[1,-64,3],[-8,-45,12],[-24,-55,16],[0,-40,0],[7,-24,1]],-5,1],
 ['CAM 13','casal.rec','Metrô de Nova York · sombras ciano, aço esverdeado e luz fluorescente amarela.',
 [4,46,123,207,254],[1,38,104,186,255],[7,75,148,211,254],[7,82,150,185,218],
 [[4,-18,-2],[0,-22,3],[1,-32,9],[24,-45,4],[5,22,-9],[-34,7,-10],[-16,-60,0],[0,-48,0]],-7,1],
 ['CAM 14','casal.rec','Pôr do sol · reflexos pêssego, vegetação escura e sombras verde-petróleo.',
 [1,49,116,184,246],[0,53,143,229,255],[3,70,126,179,232],[2,66,106,145,197],
 [[9,2,1],[-1,9,5],[-21,4,1],[-19,-28,-20],[-9,-34,-3],[-30,-52,-4],[0,-54,0],[14,-37,0]],-5,2],
 ['CAM 15','casal.rec','Academia · neon vermelho, pele bronzeada e pretos azulados.',
 [1,40,119,200,252],[2,75,145,207,255],[0,58,122,186,248],[8,68,114,171,232],
 [[-5,30,-2],[-4,-10,5],[-13,-46,0],[-6,-66,-6],[8,-18,4],[-14,-33,-8],[0,-42,0],[12,9,-3]],-4,0],
 ['CAM 16','casal.rec','Xangai · névoa dourada, vidro azul-esverdeado e luz difusa.',
 [5,64,142,202,246],[0,52,131,205,253],[2,70,136,197,242],[10,82,127,166,209],
 [[6,0,1],[-4,4,2],[-6,-26,7],[24,-34,-6],[2,-27,3],[-22,-32,4],[0,-46,0],[0,-40,0]],-11,-3],
 ['CAM 17','casal.rec','Shenzhen · madeira clara, luz quente de interior e folhagem verde-lima.',
 [3,59,133,200,254],[1,75,149,213,255],[0,61,125,190,245],[3,49,102,165,231],
 [[7,-12,0],[2,4,1],[-8,-8,3],[-32,11,-10],[-8,-50,0],[0,-56,-2],[0,-46,0],[0,-36,0]],-3,2],
 ['CAM 18','casal.rec','Jantar à noite · coral intenso, pele iluminada e fundo verde frio.',
 [1,39,135,218,255],[1,68,145,206,255],[1,56,123,189,251],[5,69,122,185,244],
 [[6,20,2],[-6,7,8],[-18,-35,3],[33,-38,-7],[-9,-15,3],[-14,-39,-7],[0,-39,0],[7,-15,1]],-3,6],
 // PRO ONE · referências na ordem de envio
 ['PRO 1','PRO ONE','Retrovisor · pretos azul-marinho, pele fria e reflexos de aço.',
 [2,39,97,169,239],[2,49,108,168,238],[5,66,129,195,248],[10,84,149,215,255],
 [[-7,-28,0],[-10,-31,6],[-12,-64,-5],[18,-58,-10],[13,-18,-8],[-8,12,-15],[0,-44,0],[0,-30,0]],-23,2],
 ['PRO 2','PRO ONE','Bordô · vermelhos profundos, sombras petróleo e brancos perolados.',
 [3,41,103,185,250],[3,55,124,194,252],[12,68,130,194,253],[19,75,137,201,255],
 [[-12,22,-23],[-8,1,6],[-12,-45,0],[26,-49,3],[9,-24,-7],[-21,-34,-13],[0,-41,-7],[7,4,-11]],-14,3],
 ['PRO 3','PRO ONE','Salinas · céu turquesa, vermelho vivo, pele bronzeada e areia clara.',
 [0,44,131,214,255],[1,57,133,206,255],[2,66,130,192,248],[4,74,127,184,239],
 [[-3,24,-9],[-5,9,-6],[-20,-25,5],[32,-42,-3],[6,24,-8],[-32,20,-22],[-16,-39,0],[18,-9,0]],3,9],
 ['PRO 4','PRO ONE','Surfe ao entardecer · sombras de carvão e luz de cobre.',
 [9,44,104,177,246],[4,63,148,223,255],[6,65,119,180,242],[10,70,107,149,222],
 [[9,7,0],[-8,22,6],[-32,-9,3],[-5,-60,-8],[9,-53,-8],[-13,-56,-13],[0,-48,0],[14,-30,0]],-17,0],
 ['PRO 5','PRO ONE','Cidade · concreto grafite, céu cinza-azulado e cores discretas.',
 [9,48,111,179,243],[2,63,125,190,250],[3,64,129,195,249],[4,67,131,194,244],
 [[0,-22,0],[-2,-12,3],[-6,-37,0],[10,-49,0],[3,-13,2],[-24,-4,-6],[0,-48,0],[0,-39,0]],-55,0],
 ['PRO 6','PRO ONE','No barco · sombras azuladas, nuvens oliva e luz dourada na pele.',
 [3,43,106,171,230],[2,60,126,196,251],[7,67,133,199,249],[14,78,127,180,220],
 [[5,-8,0],[-3,9,3],[-9,-24,1],[-18,-36,-12],[-4,-33,-6],[-10,-24,-5],[0,-42,0],[0,-26,0]],-26,3],
 ['PRO 7','PRO ONE','Pista · silhuetas suaves, meios-tons verde-petróleo e luz menta.',
 [11,42,92,157,215],[3,58,113,173,233],[4,67,137,205,248],[7,70,134,191,224],
 [[0,-16,-4],[-7,-16,-6],[4,-41,0],[19,-39,1],[-5,-14,-3],[-29,-29,-9],[0,-45,0],[0,-35,0]],-31,0],
 ['PRO 8','PRO ONE','Chuva · pretos densos, azul ardósia e pele em tons de terra.',
 [1,31,83,151,221],[1,56,118,181,242],[2,65,133,198,250],[4,73,142,206,254],
 [[-3,-6,0],[-9,6,9],[-11,-44,-7],[8,-39,-20],[11,-23,-9],[-19,-21,-12],[0,-52,0],[0,-37,0]],-27,0],
 ['PRO 9','PRO ONE','Campo · verdes secos, céu suave e tons de linho.',
 [6,48,111,184,248],[4,68,137,203,255],[4,65,130,195,250],[5,61,116,172,226],
 [[5,-12,0],[-3,-7,6],[-9,-13,-3],[-34,-32,-13],[-8,-33,5],[-26,-42,6],[0,-49,0],[0,-40,0]],-19,3],
 ['PRO 10','PRO ONE','Contraluz · floresta verde-musgo e altas luzes amarelo-palha.',
 [4,43,120,210,255],[2,65,144,218,255],[6,69,142,215,252],[6,58,103,166,217],
 [[8,-15,0],[9,-6,4],[1,6,7],[-22,-17,-13],[-21,-49,-9],[-29,-59,2],[0,-55,0],[0,-46,0]],-17,1],
 ['PRO 11','PRO ONE','Lago · sol âmbar, verdes oliva e água em sombras profundas.',
 [2,32,102,194,255],[2,71,155,239,255],[6,67,137,208,250],[3,34,72,126,222],
 [[8,-7,0],[8,15,7],[-6,19,3],[-29,-18,-21],[-12,-33,-22],[-34,-51,-19],[0,-60,0],[0,-43,0]],-9,4],
 ['PRO 12','PRO ONE','Pesca · contraluz de mel, folhagem escura e azuis petróleo.',
 [6,47,121,205,253],[5,70,148,220,255],[6,65,133,201,246],[4,53,102,165,217],
 [[6,-12,0],[3,5,6],[-9,-4,7],[-24,-29,-12],[-2,1,-6],[-20,19,-11],[0,-47,0],[0,-35,0]],-13,5],
 ['PRO 13','PRO ONE','Estrada · pele bronzeada, verdes fechados e luz de areia.',
 [5,43,107,178,240],[2,71,148,210,255],[9,63,123,184,238],[15,61,106,167,219],
 [[3,-5,2],[-5,14,6],[-19,-31,-3],[-9,-49,-20],[2,-48,-9],[-16,-51,-12],[0,-51,0],[4,-32,0]],-17,2],
 ['PRO 14','PRO ONE','Dunas ao entardecer · silhuetas frias, sombras castanhas e nuvens de cobre.',
 [4,36,92,162,232],[2,74,146,214,255],[7,64,125,188,240],[12,55,102,155,201],
 [[6,-19,-3],[2,14,1],[-23,-24,-7],[-32,-57,-15],[-8,-66,-8],[-16,-67,-18],[0,-59,0],[0,-52,0]],-27,0],
 ['PRO 15','PRO ONE','Praia · capim dourado, tons de camurça e céu marfim.',
 [6,45,118,198,248],[2,72,150,217,253],[9,65,127,194,244],[13,55,104,172,233],
 [[5,-14,0],[-3,6,5],[-25,-23,-4],[-34,-46,-7],[-7,-55,4],[-12,-57,3],[0,-54,0],[0,-42,0]],-24,2],
 ['PRO 16','PRO ONE','Veneza · reflexos de bronze, água verde-azulada e luz suave na pele.',
 [7,38,115,201,245],[5,66,146,216,255],[7,63,124,192,250],[11,64,111,172,244],
 [[-6,8,-5],[-8,10,4],[-18,-12,1],[24,-51,-14],[-2,-16,-8],[-27,-26,-13],[0,-43,0],[3,-27,0]],-14,4],
 ['PRO 17','PRO ONE','Lisboa · sombras azul-noite, brancos de inverno e pele pêssego.',
 [4,39,117,202,250],[4,52,119,193,250],[8,65,134,206,253],[15,79,142,211,255],
 [[-5,4,-7],[-9,18,10],[-23,-34,-5],[12,-60,-8],[7,-11,1],[-22,-17,-10],[0,-51,0],[4,-33,0]],-19,4],
 // Neo · um tratamento por referência
 ['Neo 1','Neo','Escritório · concreto cinza, azul petróleo e pele discreta.',
 [3,41,106,174,228],[3,57,122,188,243],[6,66,130,193,244],[8,72,133,197,251],
 [[-5,-25,0],[-8,-23,4],[-14,-61,0],[20,-59,-9],[7,-15,-7],[-24,-8,-14],[0,-45,0],[5,-32,-5]],-28,1],
 ['Neo 2','Neo','Retrato corporativo · cinzas suaves, pele rosada e luz difusa.',
 [10,57,128,190,237],[4,59,123,194,248],[8,68,130,194,249],[10,70,133,199,254],
 [[1,-9,1],[-9,9,9],[-15,-57,2],[20,-62,0],[6,-34,3],[-20,-33,5],[0,-45,0],[0,-35,0]],-29,2],
 ['Neo 3','Neo','Bastidores · sombras marinho, verdes esmeralda e luz dourada.',
 [0,42,134,214,255],[3,59,140,210,255],[5,68,132,197,251],[13,77,119,168,232],
 [[-4,12,-3],[-4,7,5],[-17,-13,5],[27,9,-15],[-5,2,1],[-16,-12,-13],[0,-34,0],[0,-17,0]],-6,6],
 ['Neo 4','Neo','Aquarela · luz de mel, marfim e verde sálvia.',
 [5,50,124,199,248],[3,73,150,221,255],[8,64,132,201,248],[8,48,99,155,219],
 [[7,-10,0],[4,6,6],[-7,-11,5],[-30,-35,-5],[-16,-45,-4],[-17,-46,-12],[0,-48,0],[0,-33,0]],-14,2],
 ['Neo 5','Neo','Carro ao entardecer · grafite frio e céu pêssego pastel.',
 [2,43,122,211,253],[4,57,132,226,255],[8,65,126,191,245],[11,75,129,169,230],
 [[3,-24,0],[-5,-12,7],[-20,-42,4],[9,-65,0],[12,-40,-8],[-6,-21,-9],[0,-45,0],[0,-38,0]],-26,1],
 ['Neo 6','Neo','Floresta · pinheiros intensos, preto profundo e asfalto neutro.',
 [1,39,103,179,237],[2,61,124,190,248],[4,66,131,194,250],[2,59,126,195,252],
 [[-4,5,-7],[-4,-9,3],[20,-13,-12],[-12,13,-23],[-7,-34,-6],[-13,-40,-6],[0,-49,0],[0,-32,0]],-15,3],
 ['Neo 7','Neo','Montanha · sombras verde-petróleo, neblina fria e pele acobreada.',
 [0,33,103,190,250],[1,48,116,189,254],[4,69,135,196,249],[4,70,137,202,252],
 [[5,-4,0],[-9,16,8],[-13,-49,-5],[32,-50,-20],[-3,-23,-6],[-28,-36,-3],[0,-51,0],[0,-31,0]],-20,2],
 ['Neo 8','Neo','Capacete · pretos azulados, pele em bronze e detalhes vermelhos.',
 [0,32,112,205,253],[2,61,139,205,255],[3,59,121,190,249],[12,79,132,191,239],
 [[4,32,-3],[-9,-8,3],[-19,-47,-4],[14,-66,-16],[9,-43,-8],[-3,-20,-16],[0,-48,0],[9,-24,-4]],-17,3],
 ['Neo 9','Neo','Deserto · laranja queimado, sombras grafite e céu claro.',
 [6,49,125,209,255],[3,66,143,210,254],[7,64,125,189,252],[9,65,112,178,251],
 [[8,-7,0],[-1,25,-6],[-26,2,-6],[8,-66,-8],[7,-53,-5],[-11,-55,1],[0,-58,0],[0,-41,0]],-18,1],
 ['Neo 10','Neo','Ponte · névoa ciano, sombras azul-noite e lanternas vivas.',
 [1,37,92,169,239],[1,53,101,147,199],[4,65,133,204,250],[12,78,146,203,245],
 [[-2,45,8],[-10,22,6],[-11,-37,1],[24,-58,-10],[0,-4,3],[-24,-17,-7],[0,-54,0],[8,-18,0]],-17,2],
 ['Neo 11','Neo','Parapente · mar azul-petróleo, nuvens claras e vermelho coral.',
 [2,40,127,212,255],[3,43,108,192,255],[9,70,139,198,253],[15,81,147,206,249],
 [[5,31,4],[-8,5,4],[-17,-40,0],[25,-44,-8],[9,9,-6],[-28,6,-14],[0,-36,0],[9,-10,0]],-10,5],
 ['Neo 12','Neo','Trem no deserto · areia pêssego, sombras rosadas e céu luminoso.',
 [0,56,145,223,255],[2,75,153,220,255],[2,59,123,191,252],[6,60,112,172,250],
 [[3,-15,0],[-6,6,9],[-24,-14,9],[-19,-47,-5],[0,-52,6],[9,-52,13],[0,-37,5],[0,-26,0]],-17,2],
 ['Neo 13','Neo','Mergulho · profundidade azul, luz prateada e pele bronzeada.',
 [6,51,131,203,247],[5,46,108,185,253],[12,69,137,198,250],[18,90,158,214,255],
 [[3,4,3],[1,22,11],[-17,-14,3],[24,-42,-7],[12,-6,4],[-14,-7,-4],[-12,-33,0],[0,-28,0]],-12,2],
 ['Neo 14','Neo','Neve · sombras azul-marinho, pele rosada e realces de gelo.',
 [2,43,130,201,246],[1,57,134,196,244],[12,65,124,193,251],[19,81,139,210,255],
 [[-4,5,2],[-15,-10,5],[-16,-42,0],[22,-53,-9],[15,-6,-5],[-16,3,-12],[0,-47,0],[7,-22,0]],-14,3],
 ['Neo 15','Neo','Surfe ao amanhecer · silhuetas escuras, reflexos de cobre e céu âmbar.',
 [0,35,113,206,250],[4,81,170,246,255],[1,59,123,189,231],[3,49,91,121,183],
 [[10,-6,0],[6,17,4],[-19,9,3],[-23,-58,-6],[-8,-62,-10],[-3,-66,-11],[0,-51,0],[0,-44,0]],-16,1],
 ['Neo 16','Neo','Cidade · fachadas douradas, verdes oliva e sombras em grafite.',
 [3,45,116,192,249],[2,65,141,209,254],[7,65,129,192,251],[10,63,110,166,249],
 [[4,3,0],[2,10,4],[-13,-12,2],[-28,-35,-13],[-5,-33,-7],[5,-23,-5],[0,-35,1],[0,-27,0]],-14,3],
 ['BP1','Black Piano','Paris, bandeira e carro · preto azulado, prata fria e pele em cobre.',
 [1,30,87,171,240],[1,47,116,182,242],[7,68,130,193,252],[12,73,134,195,253],
 [[2,-12,0],[-7,6,6],[-14,-53,0],[18,-65,-12],[12,-18,-8],[-23,-28,-14],[0,-54,0],[0,-36,0]],-26,2],
 ['BP2','Black Piano','Helicóptero · sombras petróleo e luz dourada sobre a vegetação.',
 [2,37,101,183,244],[1,56,139,211,255],[8,66,129,192,247],[10,66,115,165,232],
 [[5,-8,0],[2,14,2],[-17,-23,-6],[-29,-41,-17],[8,-29,-9],[-19,-28,-13],[0,-49,0],[0,-35,0]],-20,2],
 ['BP3','Black Piano','Cachoeira · rocha escura, musgo discreto e névoa perolada.',
 [3,40,113,185,237],[2,54,121,187,245],[8,66,131,192,249],[11,67,131,189,246],
 [[5,-21,0],[-6,3,-4],[-17,-47,-9],[25,-62,-14],[6,-42,-6],[-23,-48,-9],[0,-59,0],[0,-47,0]],-34,0],
 ['BP4','Black Piano','Toronto e neve · grafite, cinza rosado e luz difusa.',
 [3,45,133,205,245],[2,54,126,194,247],[9,66,128,193,250],[15,71,132,194,251],
 [[0,-12,0],[-10,-7,5],[-17,-56,0],[14,-65,-8],[6,-23,1],[-16,-38,-10],[0,-47,0],[0,-26,0]],-31,2],
 ['BP5','Black Piano','Mônaco · mar de aço, pele bronzeada e branco luminoso.',
 [1,42,118,202,251],[2,52,120,193,253],[8,66,132,194,254],[11,72,135,190,250],
 [[3,3,0],[-4,19,6],[-17,-41,-5],[22,-61,-12],[8,-18,-7],[-24,-27,-10],[0,-57,0],[0,-36,0]],-19,4],
 ['BP6','Black Piano','Boxes · vermelho profundo sobre preto de alto contraste.',
 [0,24,76,157,232],[2,59,139,215,255],[5,65,119,182,238],[8,67,121,185,240],
 [[-5,42,-12],[-13,-7,-3],[-18,-54,-12],[16,-63,-16],[12,-39,-9],[-14,-46,-13],[0,-51,0],[9,-4,-6]],-16,1],
 ['BP7','Black Piano','Autódromo · linho marfim, pele quente e pretos neutros.',
 [3,48,131,213,253],[4,65,139,201,251],[7,64,127,191,252],[12,63,121,186,250],
 [[2,6,0],[-8,3,5],[-18,-45,1],[14,-64,-10],[6,-48,-6],[-16,-44,-9],[0,-51,0],[0,-33,0]],-23,2],
 ['BP8','Black Piano','Cidade chuvosa · azul petróleo, neon e reflexos de cobre.',
 [3,34,91,161,235],[2,44,115,202,255],[9,69,134,192,246],[13,76,139,191,242],
 [[-8,8,0],[-5,17,7],[-23,-35,-8],[29,-58,-13],[4,16,-8],[-27,-12,-15],[0,-31,0],[5,15,0]],-16,4],
 ['BP9','Black Piano','Paisagem rústica · sombras índigo, névoa azul e vegetação ferrugem.',
 [7,42,108,183,243],[7,65,118,177,244],[6,63,130,193,249],[14,76,147,207,249],
 [[-9,4,0],[-18,2,-7],[-35,-29,-9],[-42,-60,-21],[10,-16,-5],[-17,2,-9],[0,-24,0],[0,-12,0]],-18,1],
 ['BP10','Black Piano','Outono · folhagem acobreada, couro preto e cinzas suaves.',
 [7,36,97,169,234],[4,68,137,190,252],[4,63,125,193,249],[6,64,124,199,252],
 [[1,9,-5],[-6,19,-4],[-23,-32,-10],[-27,-65,-18],[10,-48,-5],[-11,-43,-8],[0,-55,0],[0,-34,0]],-25,0],
 ['BP11','Black Piano','Arquitetura · preto neutro, bege discreto e brancos luminosos.',
 [2,46,120,207,254],[3,66,131,193,249],[3,64,128,191,250],[4,63,125,194,255],
 [[1,-13,0],[-2,-11,5],[-15,-52,3],[0,-71,0],[0,-63,0],[-6,-51,4],[0,-62,0],[0,-46,0]],-43,0],
 ['BP12','Black Piano','Grafite urbano · preto frio, reflexos prateados e pele suave.',
 [4,31,89,167,235],[4,59,121,185,245],[7,65,129,193,250],[10,69,135,199,254],
 [[3,3,0],[-7,-7,4],[-11,-45,0],[5,-71,-12],[5,-53,-5],[-8,-48,-10],[0,-65,0],[0,-48,0]],-40,0],
 ['BP13','Black Piano','Retrato ao sol · couro escuro, luz dourada e pele quente.',
 [0,33,107,200,254],[2,59,136,213,255],[5,64,129,194,250],[3,60,118,168,238],
 [[5,-4,0],[3,11,8],[-11,-16,5],[20,-60,-17],[8,-13,-7],[-18,-27,-15],[0,-54,0],[0,-37,0]],-12,2],
 ['BP14','Black Piano','Retrato e moda · preto denso, rosa queimado e detalhes em vinho.',
 [1,32,96,177,248],[3,69,145,207,255],[3,62,122,188,248],[5,65,124,189,249],
 [[-8,5,-6],[-12,3,4],[-22,-49,-6],[0,-70,-14],[0,-60,-7],[-4,-49,-9],[0,-40,0],[6,-13,0]],-25,1],
 ['BP15','Black Piano','Paris à noite · azul profundo, luz laranja e vermelhos vivos.',
 [0,27,97,189,252],[1,48,109,181,248],[3,66,132,194,252],[6,76,143,201,255],
 [[5,23,0],[-6,27,7],[-26,-21,-6],[24,-64,-19],[6,-15,-5],[-20,-8,-10],[0,-41,0],[0,-23,0]],-13,3],
 ['Lifestyle 1','Lifestyle','Costa · mar de aço, rochas acobreadas e sombras índigo.',
 [1,43,107,185,241],[2,62,126,194,254],[2,64,132,195,250],[10,79,140,189,240],
 [[-4,3,0],[-9,8,3],[-22,-42,0],[12,-59,-12],[9,-12,-3],[-19,-26,-9],[0,-41,0],[0,-34,0]],-17,2],
 ['Lifestyle 2','Lifestyle','Andes · céu pastel, lã creme e tecidos em terracota.',
 [3,54,137,205,247],[3,66,136,199,255],[3,65,130,195,251],[11,75,126,187,242],
 [[4,18,-6],[-7,9,4],[-23,-23,4],[-20,-46,2],[0,-15,9],[-24,-29,16],[0,-43,0],[8,-29,0]],-8,5],
 ['Lifestyle 3','Lifestyle','Piscina natural · basalto azul, água fria e brancos suaves.',
 [1,46,119,202,253],[1,52,119,189,255],[4,66,132,195,252],[12,82,143,196,246],
 [[1,-6,0],[-6,9,6],[-16,-42,0],[27,-62,-12],[7,-7,-5],[-9,-24,-9],[-18,-45,0],[0,-33,0]],-16,1],
 ['Lifestyle 4','Lifestyle','Hidroavião · prata, marfim e folhagem âmbar.',
 [2,60,145,214,254],[3,57,128,201,255],[4,68,134,195,249],[13,78,137,186,239],
 [[3,-4,0],[-6,9,2],[-26,-22,-4],[-37,-47,-8],[6,-35,7],[-18,-32,2],[0,-54,0],[0,-42,0]],-12,2],
 ['Lifestyle 5','Lifestyle','Trilha · montanhas enevoadas e terra avermelhada.',
 [2,53,139,203,248],[4,69,138,203,255],[2,62,127,194,251],[10,72,123,184,238],
 [[3,10,0],[-10,15,5],[-30,-20,1],[-39,-46,-7],[-3,-23,7],[-25,-36,11],[0,-44,0],[0,-24,0]],-9,4],
 ['Lifestyle 6','Lifestyle','Voo · mata azul-petróleo, névoa fria e luz marfim.',
 [0,37,103,199,253],[0,48,113,189,255],[2,68,135,198,251],[9,83,142,194,242],
 [[2,-4,0],[-4,8,5],[-14,-43,0],[39,-43,-24],[9,3,-11],[-17,-8,-14],[-12,-47,0],[0,-38,0]],-12,3],
 ['Lifestyle 7','Lifestyle','Arrozais · verdes profundos, pele bronzeada e pedra clara.',
 [2,48,119,195,253],[2,59,126,197,254],[4,67,133,196,254],[12,77,133,190,249],
 [[5,1,0],[-5,12,3],[12,-8,1],[-13,5,-9],[12,-24,-7],[-8,-18,-8],[0,-41,0],[0,-35,0]],-6,3],
 ['Lifestyle 8','Lifestyle','Dunas · areia clara, sombras azuladas e céu ciano.',
 [3,59,143,211,249],[3,53,125,201,255],[6,69,134,194,247],[14,84,140,184,236],
 [[2,2,0],[-7,7,3],[-19,-42,10],[-9,-53,0],[-6,-23,11],[-24,-33,10],[0,-42,0],[0,-35,0]],-11,2],
 ['Lifestyle 9','Lifestyle','Entardecer · pele dourada, sombras ameixa e verde oliva.',
 [1,45,116,193,248],[4,70,139,204,255],[1,60,125,191,247],[9,73,124,182,232],
 [[4,4,0],[-6,12,5],[-12,-30,-6],[-23,-46,-16],[4,-33,-3],[-14,-37,-8],[0,-31,0],[5,-28,0]],-12,3],
 ['Lifestyle 10','Lifestyle','Retrato no deserto · pele cobre, jeans azul e luz pêssego.',
 [0,45,141,217,255],[1,56,134,207,255],[3,67,128,193,247],[10,80,129,178,234],
 [[5,1,0],[-4,8,6],[-20,-32,7],[17,-55,-5],[5,-12,0],[-20,-12,-12],[0,-49,0],[0,-36,0]],-8,3],
 ['Lifestyle 11','Lifestyle','Embarque · azul-ardósia, branco frio e rosa suave.',
 [1,49,127,199,247],[0,53,119,188,250],[3,66,130,194,253],[6,76,140,200,252],
 [[-3,5,1],[-6,7,3],[-12,-51,4],[12,-63,-8],[8,-46,1],[-12,-47,6],[0,-46,0],[6,-13,5]],-13,3],
 ['Lifestyle 12','Lifestyle','Hangar · céu prateado, nuvens claras e grafite.',
 [3,57,139,207,248],[1,55,122,189,249],[5,67,131,195,254],[8,73,136,197,251],
 [[-2,2,2],[-4,5,6],[-8,-42,7],[15,-61,-10],[6,-52,4],[-10,-54,13],[0,-48,0],[5,-20,7]],-16,4],
 ['Lifestyle 13','Lifestyle','Cabine · sombras petróleo, pele acobreada e rosa claro.',
 [0,40,119,201,251],[0,49,119,192,253],[4,67,130,194,252],[8,77,139,197,250],
 [[1,6,1],[-6,10,4],[-15,-55,2],[15,-68,-12],[6,-39,-6],[-15,-40,-5],[0,-45,0],[7,-10,6]],-10,4]
]
const lrStorage='okka.lightroom.v1'
let importedLooks=[]
try{const saved=JSON.parse(localStorage.getItem(lrStorage));if(Array.isArray(saved))importedLooks=saved}catch{}
function registerLook(id,title,detail,look,keys){
 while(Object.hasOwn(styles,id))id+='·'
 names[id]=title;styles[id]={look};cinemaInfo.set(id,detail);keys.push(id)
}
function isCam(key){return /^CAM \d{2}$/.test(names[key])}
const specialCollections=new Map()
const collectionTitles={season:'NIVES Cinema 2026',cam:'CAM',proOne:'PRO ONE',neo:'Neo',blackPiano:'Black Piano',lifestyle:'Lifestyle'}
function lookCollection(key){
 if(specialCollections.has(key))return specialCollections.get(key)
 return isCam(key)?'cam':'season'
}
function installLooks(){
 seasonData.forEach(([name,artist,detail,rgb,r,g,b,mixer,sat,vib],i)=>{
  registerLook('okka26-'+i,name,detail+' Referência visual: '+artist,{...clean(),curves:[rgb,r,g,b],mixer,sat,vib},seasonKeys)
  if(artist==='Lifestyle')specialCollections.set(seasonKeys[i],'lifestyle')
  if(artist==='Black Piano')specialCollections.set(seasonKeys[i],'blackPiano')
  if(artist==='PRO ONE'||artist==='Neo')specialCollections.set(seasonKeys[i],artist==='Neo'?'neo':'proOne')
  if(name==='CAM 10')styles[seasonKeys[i]].filmGrain=10
 })
 for(const p of importedLooks)registerLook(p.id,p.title,p.title,p.look,lrKeys)
}
const crs='http://ns.adobe.com/camera-raw-settings/1.0/',rdf='http://www.w3.org/1999/02/22-rdf-syntax-ns#'
const lrBands=['Red','Orange','Yellow','Green','Aqua','Blue','Purple','Magenta']
const lrAxes=['Hue','Saturation','Luminance'],lrChannels=['','Red','Green','Blue']
function xmpFor(i){
 const key=seasonKeys[i],look=styles[key].look
 const attrs={PresetType:'Normal',Cluster:'',UUID:'0F83A114BC8349B2A6E5C415292026'+String(i+1).padStart(2,'0'),
  SupportsAmount:'False',SupportsColor:'True',SupportsMonochrome:'False',SupportsHighDynamicRange:'True',
  SupportsNormalDynamicRange:'True',SupportsSceneReferred:'True',SupportsOutputReferred:'True',
  Version:'15.0',ProcessVersion:'11.0',HasSettings:'True',Saturation:look.sat,Vibrance:look.vib,ToneCurveName2012:'Custom'}
 if(styles[key].filmGrain)attrs.GrainAmount=styles[key].filmGrain
 lrBands.forEach((band,k)=>lrAxes.forEach((axis,j)=>{
  attrs[axis+'Adjustment'+band]=Math.round(look.mixer[k][j]/(j?1:.45))
 }))
 const alt=(k,v)=>'<crs:'+k+'><rdf:Alt><rdf:li xml:lang="x-default">'+v+'</rdf:li></rdf:Alt></crs:'+k+'>'
 const curves=lrChannels.map((ch,j)=>{
  const tag='crs:ToneCurvePV2012'+ch
  return '<'+tag+'><rdf:Seq>'+look.curves[j].map((v,k)=>'<rdf:li>'+[0,64,128,191,255][k]+', '+v+'</rdf:li>').join('')+'</rdf:Seq></'+tag+'>'
 }).join('')
 return new Blob(['<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="'+rdf+'"><rdf:Description rdf:about="" xmlns:crs="'+crs+'" ',
 Object.entries(attrs).map(([k,v])=>'crs:'+k+'="'+v+'"').join(' '),'>',alt('Name',names[key]),alt('Group',collectionTitles[lookCollection(key)]),curves,'</rdf:Description></rdf:RDF></x:xmpmeta>'],{type:'application/rdf+xml'})
}
function parseLook(xml,fileName){
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('XML inválido')
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 if(doc.querySelector('parsererror'))throw Error('XML inválido')
 const root=doc.getElementsByTagNameNS(rdf,'Description')[0]
 if(!root)throw Error('Formato desconhecido')
 const node=k=>root.getElementsByTagNameNS(crs,k)[0]
 const read=k=>root.getAttributeNS(crs,k)??node(k)?.textContent?.trim()
 const look=clean()
 let count=0
 function number(k,scale=1,min=-100,max=100){
  const v=read(k)
  if(!v?.trim()||!Number.isFinite(Number(v)))return 0
  count++;return clamp(Number(v)*scale,min,max)
 }
 for(const [k,tag,scale] of [['exposure','Exposure2012',50],['contrast','Contrast2012',.55],['high','Highlights2012',.65],['shadow','Shadows2012',.65],['whites','Whites2012',1],['blacks','Blacks2012',1],['sat','Saturation',1],['vib','Vibrance',1],['temp','IncrementalTemperature',1],['tint','IncrementalTint',1],['sharp','Sharpness',.5],['vignette','PostCropVignetteAmount',-.7]]){
  look[k]=number(tag,scale,k==='sharp'||k==='vignette'?0:-100)
 }
 if(read('Temperature')&&Number(read('Temperature'))>1000)look.temp=number('Temperature',1,2000,12000)/45-5500/45
 look.temp=clamp(look.temp,-100,100)
 if(read('Tint'))look.tint=number('Tint',.65)
 const mixer=lrBands.map(b=>lrAxes.map((a,j)=>number(a+'Adjustment'+b,j?1:.45)))
 if(mixer.some(b=>b.some(Boolean)))look.mixer=mixer
 const curves={}
 lrChannels.forEach((suffix,j)=>{
  const seq=node('ToneCurvePV2012'+suffix)
  if(!seq)return
  const points=Array.from(seq.getElementsByTagNameNS(rdf,'li'),li=>li.textContent.split(',').map(Number))
  if(points.length<2||points.some(([x,y],i)=>![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=255)||(i&&points[i-1][0]>=x)))throw Error('Curva inválida')
  count++
  curves[j]=[0,64,128,191,255].map(x=>{
   const n=points.findIndex(p=>p[0]>=x)
   if(n<0)return points.at(-1)[1]
   if(!n)return points[0][1]
   const [a,b]=points[n-1],[c,d]=points[n]
   return b+(d-b)*(x-a)/(c-a)
  })
 })
 if(Object.keys(curves).length)look.curves=curves
 if(!count)throw Error('Sem ajustes compatíveis')
 const title=(node('Name')?.getElementsByTagNameNS(rdf,'li')[0]?.textContent.trim()||read('Name')||fileName.replace(/\.xmp$/i,'')).slice(0,70)
 return {title,id:'lr-'+crypto.randomUUID(),look}
}
$('xmpImport').onclick=()=>{
 show('Importar presets XMP',`<div id="lrMenu"><button class="on" id="pickXmp">Escolher arquivos .xmp</button><input type="file" hidden id="lrFiles" multiple accept=".xmp">
 <p>Selecione um ou mais arquivos do dispositivo. A NIVES aproxima os ajustes de luz, cor, HSL e curvas. Máscaras e perfis ficam de fora.</p>
 <p id="lrStatus" role="status"></p>
 <label for="lrSelect">Coleção</label><select id="lrGroup"><option value="season">Cinema 2026</option><option value="cam">CAM</option><option value="proOne">PRO ONE</option><option value="neo">Neo</option><option value="blackPiano">Black Piano</option><option value="lifestyle">Lifestyle</option></select><label for="lrSelect">Preset</label><select id="lrSelect"></select><p id="lrNote"></p>
 <div class="row"><button id="lrOne">Baixar .xmp</button><button id="lrZip">Baixar coleção .zip</button></div>
 <small>Interpretações originais da NIVES. O resultado pode variar entre os editores.</small></div>`)
 const list=$('lrSelect'),input=$('lrFiles'),status=$('lrStatus'),pick=$('pickXmp')
 const group=$('lrGroup')
 group.value=Object.hasOwn(collectionTitles,activeFolder)?activeFolder:lookCollection(current.s.preset)
 const selected=()=>Number(list.value)
 list.onchange=()=>{$('lrNote').textContent=cinemaInfo.get(seasonKeys[selected()])}
 group.onchange=()=>{
  list.replaceChildren()
  for(const [i,key] of seasonKeys.entries()){
   if(lookCollection(key)===group.value)list.add(new Option(names[key],i))
  }
  const index=seasonKeys.indexOf(current.s.preset)
  if(index>=0&&lookCollection(current.s.preset)===group.value)list.value=String(index)
  $('lrZip').textContent='Baixar os '+list.options.length+' .zip'
  list.onchange()
 }
 group.onchange()
 $('lrOne').onclick=()=>download(xmpFor(selected()),names[seasonKeys[selected()]]+'.xmp')
 $('lrZip').onclick=async()=>{
  const zip=archive(),file=group.value==='season'?'NIVES-Cinema-2026.zip':collectionTitles[group.value]+'.zip'
  for(const i of Array.from(list.options,o=>Number(o.value)))await zip.add(names[seasonKeys[i]]+'.xmp',xmpFor(i))
  download(zip.finish(),file)
 }
 pick.onclick=()=>input.click()
 input.onchange=async()=>{
  const results=[],errors=[],used=new Set([...Object.values(names),...Object.keys(styles),'Original'])
  pick.disabled=true
  for(const file of Array.from(input.files)){
   try{
    if(!/\.xmp$/i.test(file.name)||file.size>5000000)throw Error('Escolha um .xmp de até 5 MB')
    const p=parseLook(await file.text(),file.name)
    const base=p.title
    for(let i=2;used.has(p.title);i++)p.title=base+' '+String(i).padStart(2,'0')
    used.add(p.title);results.push(p)
   }catch(e){errors.push(file.name+' — '+e.message)}
  }
  input.value='';pick.disabled=false
  if(results.length){
   const next=importedLooks.concat(results)
   try{localStorage.setItem(lrStorage,JSON.stringify(next))}
   catch{status.textContent='Sem espaço para salvar. Nenhum preset foi importado.';return}
   importedLooks=next
   for(const p of results)registerLook(p.id,p.title,p.title,p.look,lrKeys)
   openCollection('*')
   if(!errors.length&&pick.isConnected){modal.close();notify(results.length===1?'Preset adicionado à lista.':results.length+' presets adicionados à lista.');return}
  }
  status.textContent='Importados: '+results.length+'\n'+errors.join('\n')
 }
}
