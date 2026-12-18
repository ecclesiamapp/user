/**
 * Catálogo Canônico e Serviço do Santo do Dia
 * Ecclesiam App — Portal Público White-Label
 *
 * Utiliza o fuso horário de Brasília (America/Sao_Paulo) para evitar
 * virada antecipada de data às 21h em servidores UTC.
 */

import { getBrasiliaDateParts, formatBrasiliaDate } from '@/lib/timezone';

export type LiturgicalRank =
  | 'Solenidade'
  | 'Festa'
  | 'Memória'
  | 'Memória Facultativa'
  | 'Devoção do Dia';

export interface SaintCatalogEntry {
  name: string;
  title: string;
  liturgicalRank: LiturgicalRank;
  summary: string;
  biography: string;
  quote: string;
  prayer: string;
  patronage?: string;
}

export interface SaintOfTheDay extends SaintCatalogEntry {
  dateKey: string;
  displayDate: string;
  isExactMatch: boolean;
}

const SAINT_CATALOG: Record<string, SaintCatalogEntry> = {
  '01-01': {
    name: 'Santa Maria, Mãe de Deus',
    title: 'Solenidade da Maternidade Divina',
    liturgicalRank: 'Solenidade',
    summary:
      'No oitavo dia do Natal, a Igreja contempla Maria como Theotókos — a Mãe de Deus — e reza pela paz mundial.',
    biography:
      'Celebrada no primeiro dia do ano civil, a Solenidade de Santa Maria, Mãe de Deus, recorda o mistério da Encarnação: ao dar à luz Jesus Cristo, verdadeiro Deus e verdadeiro homem, Maria torna-se modelo de fé, escuta e serviço.\n\nDesde o Concílio de Éfeso (431), os cristãos aclamam Maria com o título de Theotókos. Nesta data, a Igreja também celebra o Dia Mundial da Paz, confiando o novo ano à intercessão materna da Virgem.',
    quote: 'Maria guardava todas estas coisas, meditando-as em seu coração. (Lc 2,19)',
    prayer:
      'Ó Deus, que pela virgindade fecunda de Maria destes à humanidade a salvação eterna, dai-nos sentir a intercessão daquela que nos trouxe o autor da vida, vosso Filho Jesus Cristo. Amém.',
    patronage: 'Rainha da Paz e Mãe da Igreja',
  },
  '01-20': {
    name: 'São Sebastião',
    title: 'Mártir de Cristo',
    liturgicalRank: 'Memória Facultativa',
    summary:
      'Oficial romano que professou com coragem a fé cristã, tornando-se exemplo de fortaleza e proteção nas provações.',
    biography:
      'Nascido no século III, Sebastião serviu na guarda pretoriana em Roma, utilizando sua posição para confortar cristãos presos e convertidos. Descoberto pelo imperador Diocleciano, recusou-se a renegar Cristo e sofreu o martírio.\n\nSua memória atravessou os séculos como sinal de perseverança diante da perseguição e de caridade silenciosa junto aos que sofrem.',
    quote: 'A fortaleza do cristão nasce da fidelidade a Cristo acima de qualquer temor.',
    prayer:
      'Concedei-nos, Senhor, o espírito de fortaleza, para que, instruídos pelo glorioso exemplo de São Sebastião, aprendamos a obedecer antes a vós do que às forças deste mundo. Amém.',
    patronage: 'Protetor contra pestes e adversidades',
  },
  '03-19': {
    name: 'São José, Esposo de Maria',
    title: 'Padroeiro da Igreja Universal',
    liturgicalRank: 'Solenidade',
    summary:
      'Homem justo e silencioso, escolhido por Deus para guardar a Sagrada Família de Nazaré e ensinar o valor do trabalho.',
    biography:
      'Descendente da casa de Davi, São José acolheu com fé os desígnios de Deus ao receber Maria como esposa e proteger o Menino Jesus no Egito e em Nazaré.\n\nEmbora os Evangelhos não registrem nenhuma palavra sua, suas ações revelam obediência imediata, ternura paterna e cuidado cotidiano pela vida.',
    quote: 'José, homem justo, fez conforme o Anjo do Senhor lhe havia ordenado. (Mt 1,24)',
    prayer:
      'Ó Deus todo-poderoso, que confiastes os primeiros mistérios da salvação humana à fiel guarda de São José, concedei à vossa Igreja, por sua intercessão, conservá-los fielmente e levá-los à plenitude. Amém.',
    patronage: 'Padroeiro da Igreja Universal, das Famílias e dos Trabalhadores',
  },
  '05-13': {
    name: 'Nossa Senhora de Fátima',
    title: 'Aparição aos Três Pastorinhos',
    liturgicalRank: 'Memória Facultativa',
    summary:
      'Em 1917, na Cova da Iria, a Virgem Maria convidou a humanidade à oração do Rosário, à conversão e à paz.',
    biography:
      'Entre maio e outubro de 1917, Nossa Senhora apareceu aos pastorinhos Lúcia, Francisco e Jacinta em Fátima, Portugal. Sua mensagem materna chamava os fiéis à penitência, à adoração eucarística e à oração diária pela paz entre as nações.\n\nO apelo de Fátima continua atual nas comunidades paroquiais como caminho simples de esperança e consagração ao Coração Imaculado de Maria.',
    quote: 'Rezem o Terço todos os dias para alcançarem a paz para o mundo.',
    prayer:
      'Ó Deus, que nos destes a Mãe do vosso Filho como nossa Mãe, concedei que, seguindo seus apelos de conversão e oração, sejamos construtores da vossa paz. Amém.',
  },
  '06-13': {
    name: 'Santo Antônio de Pádua',
    title: 'Presbítero e Doutor da Igreja',
    liturgicalRank: 'Memória',
    summary:
      'Pregador franciscano de profunda sabedoria bíblica e amor concreto aos pobres, conhecido como o Santo dos Milagres.',
    biography:
      'Nascido em Lisboa por volta de 1195 e falecido em Pádua em 1231, Antônio ingressou na Ordem Franciscana movido pelo ardor missionário. Sua pregação clara da Palavra de Deus tocava multidões.\n\nReconhecido como Doutor Evangélico, unia erudição teológica à defesa incansável dos humildes e necessitados.',
    quote: 'Cesse a língua e falem as obras.',
    prayer:
      'Deus eterno e todo-poderoso, que destes ao vosso povo em Santo Antônio um insigne pregador e intercessor nas necessidades, fazei-nos seguir os ensinamentos da vida cristã e sentir o vosso auxílio. Amém.',
    patronage: 'Padroeiro dos Pobres e das Causas Perdidas',
  },
  '06-29': {
    name: 'São Pedro e São Paulo',
    title: 'Apóstolos e Colunas da Igreja',
    liturgicalRank: 'Solenidade',
    summary:
      'Celebramos no mesmo dia a rocha da fé apostólica de Pedro e o ardor missionário de Paulo entre os povos.',
    biography:
      'Pedro, o pescador da Galileia chamado a apascentar o rebanho do Senhor, e Paulo, o apóstolo das nações transformado pelo encontro com o Ressuscitado, deram seu testemunho supremo em Roma.\n\nJuntos simbolizam a unidade da fé católica e a abertura missionária da Igreja a toda a humanidade.',
    quote: 'Combati o bom combate, terminei a corrida, guardei a fé. (2Tm 4,7)',
    prayer:
      'Ó Deus, que hoje nos alegrais com a solenidade dos Apóstolos Pedro e Paulo, concedei à vossa Igreja seguir fielmente os ensinamentos daqueles que lançaram os fundamentos da fé. Amém.',
  },
  '08-04': {
    name: 'São João Maria Vianney',
    title: 'Cura d’Ars — Padroeiro dos Párocos',
    liturgicalRank: 'Memória',
    summary:
      'Humilde pároco francês que renovou sua comunidade pela oração constante, pela Eucaristia e pelo ministério da Confissão.',
    biography:
      'Nascido em 1786, João Maria Vianney superou grandes dificuldades nos estudos até ser ordenado sacerdote e enviado à pequena aldeia de Ars. Ali dedicava longas horas ao confessionário e à adoração diante do Sacrário.\n\nSeu zelo pastoral transformou Ars em centro de peregrinação espiritual e lhe rendeu o título de Padroeiro de todos os párocos.',
    quote: 'O sacerdócio é o amor do Coração de Jesus.',
    prayer:
      'Ó Deus de misericórdia, que fizestes de São João Maria Vianney um admirável pastor pela caridade e pela oração, dai aos nossos padres o mesmo zelo no serviço ao vosso povo. Amém.',
    patronage: 'Padroeiro dos Párocos',
  },
  '10-01': {
    name: 'Santa Teresinha do Menino Jesus',
    title: 'Virgem e Doutora da Igreja',
    liturgicalRank: 'Memória',
    summary:
      'Carmelita que revelou a "Pequena Via" da infância espiritual: fazer as coisas ordinárias com amor extraordinário.',
    biography:
      'Teresa Martin entrou no Carmelo de Lisieux aos quinze anos e faleceu aos vinte e quatro, em 1897. Sem sair do mosteiro, tornou-se Padroeira das Missões pela força de sua oração oferecida pela Igreja.\n\nSua autobiografia, "História de uma Alma", inspira milhões de fiéis a confiarem plenamente na misericórdia de Deus.',
    quote: 'No coração da Igreja, minha Mãe, eu serei o amor!',
    prayer:
      'Ó Deus, que abris o vosso Reino aos pequenos e humildes, concedei-nos seguir com confiança o caminho de Santa Teresinha, para alcançarmos a alegria eterna. Amém.',
    patronage: 'Padroeira das Missões',
  },
  '10-04': {
    name: 'São Francisco de Assis',
    title: 'Diácono e Fundador dos Frades Menores',
    liturgicalRank: 'Memória',
    summary:
      'O "Pobrezinho de Assis" abraçou a pobreza evangélica, a fraternidade universal e o cuidado amoroso com toda a Criação.',
    biography:
      'Filho de um rico comerciante de Assis, Francisco despojou-se de seus bens para seguir Cristo pobre e crucificado. Ao ouvir o chamado para "reparar a Igreja", reuniu irmãos em torno do Evangelho vivido sem reservas.\n\nSeu Cântico das Criaturas permanece como hino de louvor ao Criador e compromisso com a paz.',
    quote: 'Senhor, fazei de mim um instrumento de vossa paz.',
    prayer:
      'Ó Deus, que destes a São Francisco de Assis a graça de assemelhar-se a Cristo pela humildade e pobreza, fazei que, seguindo seus passos, caminhemos na alegria do vosso amor. Amém.',
    patronage: 'Padroeiro da Ecologia e da Paz',
  },
  '10-12': {
    name: 'Nossa Senhora da Conceição Aparecida',
    title: 'Padroeira do Brasil',
    liturgicalRank: 'Solenidade',
    summary:
      'Encontrada nas águas do Rio Paraíba em 1717, a Mãe Aparecida acompanha o povo brasileiro com ternura e esperança.',
    biography:
      'Em outubro de 1717, três pescadores lançaram suas redes nas águas do Rio Paraíba do Sul e recolheram a pequena imagem de terracota de Nossa Senhora da Conceição, seguida de pesca abundante.\n\nDesde então, o Santuário Nacional acolhe milhões de romeiros que confiam à Padroeira do Brasil suas famílias, dores e agradecimentos.',
    quote: 'Fazei tudo o que Ele vos disser. (Jo 2,5)',
    prayer:
      'Ó Deus todo-poderoso, ao venerarmos a gloriosa memória da Virgem Maria, Mãe Aparecida, concedei por sua intercessão que o nosso povo viva na justiça, na fraternidade e na paz. Amém.',
    patronage: 'Rainha e Padroeira do Brasil',
  },
  '11-01': {
    name: 'Todos os Santos',
    title: 'Solenidade da Igreja Triunfante',
    liturgicalRank: 'Solenidade',
    summary:
      'A Igreja celebra a multidão incontável de homens e mulheres de todas as épocas que já contemplam a face de Deus.',
    biography:
      'Mais do que recordar apenas os santos canonizados, a Solenidade de Todos os Santos exalta a santidade cotidiana vivida por pais, mães, jovens, idosos e mártires anônimos que acolheram as Bem-Aventuranças.\n\nÉ um convite luminoso à esperança: a santidade é a vocação de cada batizado.',
    quote: 'Alegrai-vos e exultai, porque será grande a vossa recompensa nos céus. (Mt 5,12)',
    prayer:
      'Deus eterno e todo-poderoso, que nos dais celebrar numa só festa os méritos de todos os santos, concedei-nos, por tão numerosos intercessores, a abundância da vossa misericórdia. Amém.',
  },
  '12-08': {
    name: 'Imaculada Conceição de Nossa Senhora',
    title: 'Dogma da Preservação do Pecado',
    liturgicalRank: 'Solenidade',
    summary:
      'Desde o primeiro instante de sua concepção, Maria foi preservada de toda mancha do pecado em vista dos méritos de Cristo.',
    biography:
      'Proclamada como dogma de fé pelo Papa Pio IX em 1854, a Imaculada Conceição prepara o coração dos fiéis durante o Advento para acolher o Salvador.\n\nEm Maria, a humanidade vê realizada a obra-prima da graça divina: um coração inteiramente disponível ao "Sim" que mudou a história.',
    quote: 'Alegra-te, cheia de graça, o Senhor está contigo! (Lc 1,28)',
    prayer:
      'Ó Deus, que preparastes uma digna morada para o vosso Filho pela Imaculada Conceição da Virgem Maria, concedei que também nós, purificados de toda culpa, possamos chegar até vós. Amém.',
  },
  '12-13': {
    name: 'Santa Luzia',
    title: 'Virgem e Mártir de Siracusa',
    liturgicalRank: 'Memória',
    summary:
      'Testemunha fiel da luz de Cristo no início do século IV, invocada como protetora da visão física e espiritual.',
    biography:
      'Natural de Siracusa, na Sicília, Luzia consagrou sua vida a Cristo e distribuiu seus bens aos necessitados. Durante a perseguição de Diocleciano, manteve firme sua profissão de fé até o martírio, por volta do ano 304.\n\nSeu próprio nome, ligado à "luz", recorda em pleno Advento que Cristo é a claridade que vence as trevas.',
    quote: 'Aqueles que vivem na pureza do coração trazem em si a morada do Espírito Santo.',
    prayer:
      'Senhor, que a intercessão da vossa mártir Santa Luzia renove em nós o fervor da fé, para que caminhemos sempre como filhos da luz. Amém.',
    patronage: 'Protetora dos Olhos e da Visão',
  },
  '12-14': {
    name: 'São João da Cruz',
    title: 'Presbítero e Doutor da Igreja',
    liturgicalRank: 'Memória',
    summary:
      'Místico carmelita e reformador ao lado de Santa Teresa d’Ávila, cantou a união da alma com Deus mesmo na "noite escura".',
    biography:
      'Nascido na Espanha em 1542, João da Cruz enfrentou incompreensões e prisão ao colaborar na renovação do Carmelo. Na solidão do cárcere, compôs alguns dos poemas mais profundos da mística cristã.\n\nEnsinou que o amor puro e a confiança em Deus transformam toda provação em aurora espiritual.',
    quote: 'No entardecer da vida seremos julgados sobre o amor.',
    prayer:
      'Ó Deus, que fizestes de São João da Cruz um mestre admirável de abnegação e amor à cruz, concedei-nos progredir constantemente no conhecimento e no amor de Cristo. Amém.',
  },
  '12-17': {
    name: 'São Lázaro de Betânia',
    title: 'Amigo do Senhor e Início das Antífonas do "Ó"',
    liturgicalRank: 'Devoção do Dia',
    summary:
      'Na última semana do Advento, recordamos Lázaro, irmão de Marta e Maria, testemunha viva de que Jesus é a Ressurreição e a Vida.',
    biography:
      'A partir de 17 de dezembro, a liturgia entra na preparação imediata do Natal com as solenes Antífonas do "Ó" — hoje: "Ó Sabedoria". Na tradição da Igreja, também se recorda São Lázaro de Betânia, em cuja casa Jesus encontrava acolhida e amizade.\n\nAo chamá-lo para fora do túmulo, o Senhor revelou seu poder sobre a morte, antecipando a vitória pascal que ilumina o presépio.',
    quote: 'Ó Sabedoria, que saístes da boca do Altíssimo, vinde ensinar-nos o caminho da prudência!',
    prayer:
      'Senhor Jesus, Sabedoria eterna do Pai, visitai hoje nossa comunidade paroquial como visitastes a casa de Betânia, e despertai em nossos corações a esperança viva na vossa vinda. Amém.',
  },
  '12-18': {
    name: 'Nossa Senhora do Ó (Expectação do Parto)',
    title: 'Devoção Mariana do Advento',
    liturgicalRank: 'Devoção do Dia',
    summary:
      'A Igreja contempla a doce espera de Maria às portas do Natal, unindo-se ao clamor da Antífona "Ó Adonai".',
    biography:
      'Celebrada tradicionalmente em 18 de dezembro nas igrejas de tradição ibérica e latino-americana, a festa da Expectação do Parto da Virgem Maria recorda os últimos dias de gestação da Mãe do Salvador.\n\nO nome "Nossa Senhora do Ó" nasce das grandes antífonas das Vésperas iniciadas pela exclamação "Ó", expressando o anseio amoroso da Igreja pelo Messias que chega.',
    quote: 'Ó Adonai, guia da casa de Israel, vinde libertar-nos com vosso braço poderoso!',
    prayer:
      'Ó Deus, que quisestes que o vosso Verbo se encarnasse no seio da Virgem Maria, concedei que, com Ela, aguardemos vigilantes e alegres o nascimento do Redentor. Amém.',
  },
  '12-21': {
    name: 'São Pedro Canísio',
    title: 'Presbítero e Doutor da Igreja',
    liturgicalRank: 'Memória Facultativa',
    summary:
      'Grande catequista e jesuíta do século XVI, dedicou a vida a tornar a fé católica clara e acessível a todas as famílias.',
    biography:
      'Nascido nos Países Baixos em 1521, Pedro Canísio foi um dos primeiros companheiros de Santo Inácio de Loyola. Percorreu a Europa central fundando escolas, pregando e escrevendo catecismos que formaram gerações.\n\nSua atuação uniu firmeza doutrinal e caridade fraterna, sem jamais perder a mansidão no diálogo.',
    quote: 'Se tendes muito que fazer, tanto mais deveis rezar.',
    prayer:
      'Ó Deus, que fortalecestes São Pedro Canísio com ciência e caridade para defender a fé católica, concedei que os que buscam a verdade se alegrem em encontrar-vos. Amém.',
  },
  '12-23': {
    name: 'São João Câncio',
    title: 'Presbítero e Amigo dos Necessitados',
    liturgicalRank: 'Memória Facultativa',
    summary:
      'Professor em Cracóvia que partilhava sua própria mesa e vestes com os estudantes pobres e peregrinos.',
    biography:
      'Sacerdote polonês do século XV, João Câncio lecionou Sagrada Escritura e Teologia na Universidade de Cracóvia. Sua fama de sabedoria caminhava junto de uma generosidade sem medida com os mais vulneráveis.\n\nÀs vésperas do Natal, seu testemunho recorda que acolher o pobre é acolher o próprio Cristo.',
    quote: 'Combatei todo erro não com dureza, mas com paciência e caridade.',
    prayer:
      'Concedei-nos, Deus todo-poderoso, que, seguindo o exemplo de São João Câncio, cresçamos na ciência da vossa Palavra e na misericórdia para com todos. Amém.',
  },
  '12-24': {
    name: 'Vigília da Natividade do Senhor',
    title: 'Véspera do Santo Natal',
    liturgicalRank: 'Devoção do Dia',
    summary:
      'Em silêncio e esperança, as famílias e comunidades preparam o coração e o presépio para a Noite Santa.',
    biography:
      'Na vigília do Natal, toda a espera do Antigo Testamento e das semanas do Advento converge para Belém. A Igreja convida cada lar a reconciliar-se, rezar em família e celebrar a Missa do Galo.\n\nNa simplicidade de uma manjedoura, o Deus infinito faz-se próximo, pequeno e acessível a todos.',
    quote: 'Hoje sabereis que o Senhor vem salvar-nos, e amanhã vereis a sua glória.',
    prayer:
      'Ó Deus, que alegrais o mundo inteiro na expectativa do nascimento do vosso Filho, purificai nossos corações para que o recebamos com fé viva na noite de Natal. Amém.',
  },
  '12-25': {
    name: 'Natividade de Nosso Senhor Jesus Cristo',
    title: 'Solenidade do Santo Natal',
    liturgicalRank: 'Solenidade',
    summary:
      'O Verbo se fez carne e habitou entre nós! Celebramos o nascimento de Jesus Cristo, Luz das nações e Príncipe da Paz.',
    biography:
      'No coração da história humana, em Belém da Judeia, nasceu de Maria Virgem o Salvador esperado pelos séculos. Os anjos anunciaram a boa-nova primeiro aos pastores vigilantes, sinal da predileção de Deus pelos simples.\n\nO Natal renova a certeza de que ninguém caminha sozinho: Deus é Emanuel, Deus conosco.',
    quote: 'Glória a Deus nas alturas e paz na terra aos homens por Ele amados! (Lc 2,14)',
    prayer:
      'Ó Deus, que fizestes resplandecer esta noite santa com a claridade da verdadeira luz, concedei que, tendo conhecido na terra este mistério, possamos alegrar-nos plenamente no céu. Amém.',
  },
  '12-26': {
    name: 'Santo Estêvão',
    title: 'Diácono e Protomártir',
    liturgicalRank: 'Festa',
    summary:
      'Primeiro diácono e primeiro mártir da Igreja, morreu perdoando seus algozes à semelhança de Jesus.',
    biography:
      'Escolhido pelos Apóstolos para servir às mesas e cuidar das viúvas, Estêvão era homem cheio de fé e do Espírito Santo. Diante do Sinédrio, testemunhou Cristo com coragem e entregou sua vida rezando pelo perdão de quem o apedrejava.\n\nSua festa logo após o Natal mostra que o seguimento do Menino de Belém envolve fidelidade total ao amor.',
    quote: 'Senhor Jesus, recebe o meu espírito! Não lhes leves em conta este pecado. (At 7,59-60)',
    prayer:
      'Concedei-nos, Senhor, imitar o que celebramos em Santo Estêvão, aprendendo a amar também os nossos inimigos e a perdoar de coração. Amém.',
  },
  '12-27': {
    name: 'São João, Apóstolo e Evangelista',
    title: 'O Discípulo Amado',
    liturgicalRank: 'Festa',
    summary:
      'Testemunha ocular do Verbo encarnado, reclinou a cabeça no peito de Jesus e anunciou ao mundo que Deus é Amor.',
    biography:
      'Pescador chamado junto ao lago da Galileia, João acompanhou Jesus nos momentos decisivos da Transfiguração, da Última Ceia e aos pés da Cruz, onde recebeu Maria como Mãe.\n\nSeu Evangelho e suas cartas recordam às comunidades que a marca autêntica do cristão é o amor fraterno.',
    quote: 'Deus é amor: quem permanece no amor permanece em Deus, e Deus nele. (1Jo 4,16)',
    prayer:
      'Ó Deus, que pelo Apóstolo São João nos revelastes os mistérios do vosso Verbo eterno, abri nossa inteligência para compreendermos e vivermos o mandamento do amor. Amém.',
  },
  '12-28': {
    name: 'Santos Inocentes',
    title: 'Mártires de Belém',
    liturgicalRank: 'Festa',
    summary:
      'Crianças de Belém sacrificadas pela crueldade de Herodes, hoje acolhidas na glória de Deus como primícias dos mártires.',
    biography:
      'Ao tentar eliminar o Menino Jesus, o rei Herodes ordenou a morte dos meninos de Belém. A Igreja venera esses pequenos como mártires que testemunharam Cristo não com palavras, mas com a própria vida inocente.\n\nEsta festa chama toda comunidade cristã a defender, acolher e proteger a vida e a dignidade de cada criança.',
    quote: 'Deixai vir a mim as crianças, porque delas é o Reino dos Céus.',
    prayer:
      'Ó Deus, que hoje nos dais recordar os Santos Inocentes, fortalecei em nossa paróquia o cuidado e a defesa da vida desde a concepção até a velhice. Amém.',
  },
  '12-31': {
    name: 'São Silvestre I',
    title: 'Papa e Pastor da Igreja no Século IV',
    liturgicalRank: 'Memória Facultativa',
    summary:
      'Conduziu a Igreja em tempos de transição para a liberdade religiosa, encerrando o ano civil em ação de graças.',
    biography:
      'Eleito Bispo de Roma em 314, logo após o Édito de Milão, São Silvestre I guiou a Igreja durante a construção das primeiras grandes basílicas cristãs e a realização do Concílio de Niceia.\n\nNo último dia do ano, os fiéis unem sua memória ao hino Te Deum, agradecendo a Deus por todas as graças recebidas.',
    quote: 'Demos graças ao Senhor nosso Deus, porque eterna é a sua misericórdia!',
    prayer:
      'Senhor, ao encerrarmos mais um ano sob a proteção de São Silvestre, aceitai nossa ação de graças e abençoai nossas famílias no novo ano que se inicia. Amém.',
  },
};

function getSeasonalFallbackSaint(month: number, day: number): SaintCatalogEntry {
  // Advento (28/11 a 24/12)
  if ((month === 11 && day >= 28) || (month === 12 && day <= 24)) {
    return {
      name: 'São João Batista — Voz do Advento',
      title: 'Precursor do Senhor',
      liturgicalRank: 'Devoção do Dia',
      summary:
        'Neste Tempo do Advento, São João Batista nos convida a preparar os caminhos do Senhor com humildade e conversão.',
      biography:
        'Figura central do Advento ao lado de Maria Santíssima e do profeta Isaías, João Batista apontou Jesus como o Cordeiro de Deus que tira o pecado do mundo.\n\nSua sobriedade e coragem inspiram toda a comunidade paroquial a viver a espera do Natal com oração, reconciliação e caridade concreta.',
      quote: 'Preparai o caminho do Senhor, endireitai as suas veredas! (Lc 3,4)',
      prayer:
        'Ó Deus, que suscitastes São João Batista para preparar um povo bem disposto para o Senhor, concedei à nossa comunidade a alegria espiritual de acolher Cristo que vem. Amém.',
    };
  }

  // Oitava / Tempo do Natal (25/12 a 12/01)
  if ((month === 12 && day >= 25) || (month === 1 && day <= 12)) {
    return {
      name: 'Sagrada Família de Nazaré',
      title: 'Jesus, Maria e José',
      liturgicalRank: 'Devoção do Dia',
      summary:
        'No brilho do Tempo do Natal, contemplamos o lar de Nazaré como escola de fé, diálogo e amor cotidiano.',
      biography:
        'A Sagrada Família mostra que Deus quis crescer dentro de um lar humano simples, marcado pelo trabalho, pela oração no templo e pelo cuidado mútuo.\n\nQue cada família da nossa paróquia encontre em Jesus, Maria e José força para superar desafios e perseverar na paz.',
      quote: 'Jesus crescia em sabedoria, estatura e graça diante de Deus e dos homens. (Lc 2,52)',
      prayer:
        'Senhor Deus, que nos destes a Sagrada Família como luminoso exemplo, fazei que em nossos lares floresçam as mesmas virtudes de paz, perdão e caridade. Amém.',
    };
  }

  // Padrão Tempo Comum / Devoção ao Padroeiro da Catedral
  return {
    name: 'Sagrado Coração de Jesus',
    title: 'Fonte de Misericórdia e Caridade Pastoral',
    liturgicalRank: 'Devoção do Dia',
    summary:
      'Contemplamos o Coração manso e humilde de Cristo, centro da espiritualidade e da missão de nossa comunidade.',
    biography:
      'No coração da espiritualidade católica, o Sagrado Coração de Jesus recorda o amor humano e divino de Cristo por cada pessoa. Dele brota a graça dos sacramentos que sustentam a vida paroquial.\n\nCaminhar sob este sinal é aprender a servir com paciência, escuta e misericórdia no dia a dia.',
    quote: 'Aprendei de mim, que sou manso e humilde de coração. (Mt 11,29)',
    prayer:
      'Ó Jesus, manso e humilde de coração, fazei o nosso coração semelhante ao vosso, para que sirvamos nossos irmãos com alegria e fidelidade. Amém.',
  };
}

/**
 * Retorna o Santo do Dia para a data fornecida (ou data atual de Brasília).
 */
export function getSaintOfTheDay(input: Date | string | number = new Date()): SaintOfTheDay {
  const { month, day } = getBrasiliaDateParts(input);
  const dateKey = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const exactEntry = SAINT_CATALOG[dateKey];
  const entry = exactEntry ?? getSeasonalFallbackSaint(month, day);

  return {
    ...entry,
    dateKey,
    displayDate: formatBrasiliaDate(input),
    isExactMatch: Boolean(exactEntry),
  };
}
