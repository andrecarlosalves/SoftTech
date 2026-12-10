// Configuração e conteúdo das demonstrações.
// Todo o conteúdo das demos é ilustrativo e pré-configurado.

export const WA = { number: '5519993899930', display: '(19) 99389-9930' };

export const WA_MSG = {
  geral: 'Olá! Conheci o site da SoftTech e gostaria de saber mais sobre soluções de tecnologia e inteligência artificial para minha empresa.',
  site: 'Olá! Vim pelo site da SoftTech e tenho interesse em um site para minha empresa.',
  ia: 'Olá! Vim pelo site da SoftTech e quero um atendimento com IA para os clientes da minha empresa (WhatsApp, site ou Instagram).',
  whatsapp: 'Olá! Vim pelo site da SoftTech e quero automatizar o atendimento da minha empresa no WhatsApp.',
  automacao: 'Olá! Vim pelo site da SoftTech e quero automatizar tarefas da minha empresa, como lembretes, planilhas e processos internos.',
  logo: 'Olá! Vim pelo site da SoftTech e tenho interesse na criação de um logo para minha empresa.',
  'sob-medida': 'Olá! Vim pelo site da SoftTech e quero um sistema próprio para minha empresa. Podemos conversar?',
};

// Demo A: agente por segmento. Respostas por palavra-chave.
export const SEGMENTS = {
  clinica: {
    label: 'Clínica', name: 'Clínica Vitalis',
    hello: 'Olá! Sou o assistente virtual da Clínica Vitalis. Posso ajudar com agendamentos, convênios, valores e localização. Como posso ajudar?',
    sug: ['Quero agendar uma consulta', 'Vocês aceitam convênio?', 'Qual o horário de funcionamento?', 'Preciso remarcar'],
    intents: [
      { k: ['agend', 'marcar', 'consulta', 'horario disponivel', 'vaga'], a: 'Claro! Para qual especialidade? Temos horários nesta semana:\n• Quinta, 09:00\n• Quinta, 15:30\n• Sexta, 10:00\nQual fica melhor para você?' },
      { k: ['quinta', 'sexta', '09', '15', '10:00', 'esse', 'pode ser'], a: 'Perfeito, horário reservado. Para confirmar, me diga seu nome completo. Você também recebe um lembrete um dia antes.', done: 'Agendamento pré-reservado' },
      { k: ['convenio', 'plano', 'unimed', 'particular'], a: 'Atendemos os principais convênios e também particular. Me diga o nome do seu plano que eu confirmo a cobertura antes do agendamento.' },
      { k: ['horario', 'funciona', 'abre', 'fecha', 'sabado'], a: 'Funcionamos de segunda a sexta, das 8h às 19h, e aos sábados das 8h às 12h. Por aqui, o atendimento é 24 horas.' },
      { k: ['remarc', 'desmarc', 'cancel', 'mudar'], a: 'Sem problema. Encontrei sua consulta de sexta às 10h. Posso oferecer segunda às 9h ou às 14h. Qual prefere?' },
      { k: ['valor', 'preco', 'quanto', 'custa'], a: 'A consulta particular varia por especialidade. Posso te passar o valor exato assim que você escolher a especialidade.' },
      { k: ['onde', 'endereco', 'local', 'chegar'], a: 'Te envio a localização com o link do mapa e as orientações de estacionamento. Quer que eu mande agora?' },
    ],
  },
  imobiliaria: {
    label: 'Imobiliária', name: 'Imobiliária Horizonte',
    hello: 'Olá! Sou o assistente da Imobiliária Horizonte. Posso encontrar imóveis, agendar visitas e tirar dúvidas sobre documentação. O que você procura?',
    sug: ['Procuro apartamento para alugar', 'Quero agendar uma visita', 'Quais documentos preciso?', 'Casa com 3 quartos'],
    intents: [
      { k: ['alug', 'apartamento', 'apto', 'comprar', 'procuro', 'casa', 'quarto', 'imovel'], a: 'Ótimo! Para filtrar as melhores opções: qual bairro ou região, quantos quartos e até qual valor você considera?' },
      { k: ['visita', 'ver o imovel', 'conhecer', 'agend'], a: 'Posso agendar sua visita. Tenho horários amanhã às 10h e às 16h, ou sábado às 9h. Qual prefere?' },
      { k: ['amanha', 'sabado', '10h', '16h', '9h', 'pode ser'], a: 'Visita agendada! Um corretor vai te encontrar no endereço. Envio a confirmação com o mapa e o nome do corretor.', done: 'Visita agendada' },
      { k: ['document', 'fiador', 'garantia', 'contrato'], a: 'Para locação, normalmente pedimos documento com foto, comprovante de renda e uma garantia (fiador, seguro-fiança ou caução). Quer que eu envie a lista completa?' },
      { k: ['bairro', 'regiao', 'centro', 'zona'], a: 'Anotado. Vou separar as opções nessa região e te envio fotos, valores e a planta de cada uma.' },
      { k: ['valor', 'preco', 'quanto', 'ate', 'mil'], a: 'Perfeito, com esse valor tenho algumas opções. Quer receber as fotos por aqui?' },
    ],
  },
  restaurante: {
    label: 'Restaurante', name: 'Restaurante Brasa & Co.',
    hello: 'Olá! Sou o assistente do Brasa & Co. Posso mostrar o cardápio, fazer reservas e anotar pedidos para entrega. O que você gostaria?',
    sug: ['Quero ver o cardápio', 'Reservar mesa para sábado', 'Vocês entregam?', 'Tem opção vegetariana?'],
    intents: [
      { k: ['cardapio', 'menu', 'prato', 'comida'], a: 'Aqui estão os destaques de hoje:\n• Picanha na brasa com farofa\n• Risoto de cogumelos\n• Salmão grelhado\nQuer fazer um pedido ou reservar uma mesa?' },
      { k: ['reserv', 'mesa'], a: 'Com prazer! Para quantas pessoas e qual horário? No sábado ainda temos mesas às 19h30 e às 21h.' },
      { k: ['pessoa', '19h', '21h', '19:30', 'pode ser'], a: 'Reserva confirmada! Você recebe a confirmação por aqui e um lembrete no dia.', done: 'Reserva confirmada' },
      { k: ['entreg', 'delivery', 'pedido', 'pedir'], a: 'Entregamos sim! Me diga o que deseja e o endereço de entrega que eu calculo o tempo e a taxa.' },
      { k: ['vegetar', 'vegano', 'gluten', 'lactose', 'alerg'], a: 'Temos opções vegetarianas e sem glúten, como o risoto de cogumelos. Se tiver alguma alergia, me avise que eu sinalizo para a cozinha.' },
      { k: ['horario', 'abre', 'fecha', 'funciona'], a: 'Abrimos de terça a domingo, das 11h30 às 15h e das 18h30 às 23h.' },
    ],
  },
  servicos: {
    label: 'Prestador de serviços', name: 'Clima Certo Ar-Condicionado',
    hello: 'Olá! Sou o assistente da Clima Certo. Posso fazer orçamentos, agendar visitas técnicas e acompanhar seu atendimento. Como posso ajudar?',
    sug: ['Preciso de um orçamento', 'Agendar manutenção', 'Meu ar não está gelando', 'Atendem no fim de semana?'],
    intents: [
      { k: ['orcament', 'preco', 'valor', 'quanto', 'instala'], a: 'Claro! Para o orçamento, me diga: é instalação, limpeza ou conserto? E qual a potência do aparelho (BTUs), se souber?' },
      { k: ['manutenc', 'limpeza', 'agend', 'visita', 'tecnico'], a: 'Posso agendar a visita técnica. Tenho quarta às 8h ou quinta às 14h. Qual fica melhor?' },
      { k: ['quarta', 'quinta', '8h', '14h', 'pode ser'], a: 'Visita agendada! O técnico avisa por aqui quando estiver a caminho.', done: 'Visita técnica agendada' },
      { k: ['gela', 'quebr', 'defeito', 'barulho', 'pinga', 'vaza', 'nao liga'], a: 'Entendi. Isso pode ser falta de gás, filtro sujo ou um problema elétrico. Recomendo uma visita técnica. Quer que eu veja os horários?' },
      { k: ['fim de semana', 'sabado', 'domingo', 'urgente', 'emergencia'], a: 'Atendemos aos sábados pela manhã. Para casos urgentes, encaminho agora para o técnico de plantão.' },
      { k: ['btu', '9000', '12000', '18000', 'split', 'limpe', 'conserto'], a: 'Perfeito. Com essa informação já consigo te enviar o orçamento. Quer também agendar a visita?' },
    ],
  },
};

export const FALLBACK = [
  'Boa pergunta! Nesta demonstração eu respondo a temas pré-configurados. Experimente uma das sugestões abaixo.',
  'Em um projeto real, eu seria treinado com as informações do seu negócio e encaminharia para a equipe quando necessário. Tente uma das sugestões.',
];

// Demo B: jornada no WhatsApp
export const JOURNEY = [
  { step: 0, from: 'u', text: 'Oi! Vocês têm horário para corte esta semana?' },
  { step: 1, from: 'b', text: 'Olá! Bem-vindo ao Studio Aurora. Sou o assistente virtual. Posso agendar agora mesmo. Qual serviço você deseja?' , quick: ['Corte', 'Corte + barba', 'Coloração'] , pick: 0 },
  { step: 2, from: 'b', text: 'Ótimo! Para quem é o agendamento?' },
  { step: 2, from: 'u', text: 'Rafael' },
  { step: 3, from: 'b', text: 'Prazer, Rafael! Tenho estes horários disponíveis:', quick: ['Qua 10:00', 'Qui 15:00', 'Sex 18:30'], pick: 1 },
  { step: 4, from: 'card', title: 'Agendamento confirmado', lines: ['Corte · Rafael', 'Quinta-feira, 15:00', 'Studio Aurora'], em: 'Adicionado à agenda' },
  { step: 5, from: 'b', text: 'Tudo certo! Você vai receber um lembrete na quarta à noite. Até lá! 👋' },
];

// Demo 03: tarefas automáticas (sem IA, linguagem simples)
export const PIPE = [
  { t: 'Cliente marcou um horário', s: 'Sexta, 10h · corte de cabelo' },
  { t: 'Lembrete enviado', s: '1 dia antes, pelo WhatsApp' },
  { t: 'Cliente confirmou', s: 'Respondeu "Confirmo!"' },
  { t: 'Planilha atualizada', s: 'Horário marcado como confirmado' },
  { t: 'Equipe avisada', s: 'Agenda do dia enviada' },
  { t: 'Agradecimento enviado', s: 'Depois do atendimento' },
];

export const PIPE_LOG = [
  ['Quarta, 14:32', 'Mariana marcou um corte de cabelo para sexta, às 10h.'],
  ['Quinta, 10:00', 'Mariana recebeu um lembrete no WhatsApp.'],
  ['Quinta, 10:07', 'Mariana respondeu: "Confirmo!"'],
  ['Quinta, 10:07', 'A planilha da agenda foi atualizada sozinha.'],
  ['Sexta, 08:00', 'A equipe recebeu a agenda do dia no celular.'],
  ['Sexta, 11:30', 'Mariana recebeu uma mensagem de agradecimento.'],
];

// Demo 01: site e logo
export const SITE = {
  clinica: { label: 'Clínica', ic: 'ic-heart', shape: 'circle', h: 'Cuidado de verdade, perto de você.', p: 'Agende sua consulta em poucos cliques.', cta: 'Agendar consulta', menu: ['Especialidades', 'Convênios', 'Contato'], feat: ['Especialidades', 'Convênios aceitos', 'Agendamento online'] },
  restaurante: { label: 'Restaurante', ic: 'ic-food', shape: 'round', h: 'Sabor que faz você voltar.', p: 'Peça pelo WhatsApp ou reserve sua mesa.', cta: 'Ver cardápio', menu: ['Cardápio', 'Delivery', 'Reservas'], feat: ['Cardápio do dia', 'Delivery', 'Reservas'] },
  loja: { label: 'Loja', ic: 'ic-bag', shape: 'square', h: 'Novidades toda semana.', p: 'Veja os produtos e compre pelo WhatsApp.', cta: 'Ver produtos', menu: ['Produtos', 'Promoções', 'Contato'], feat: ['Lançamentos', 'Promoções', 'Entrega rápida'] },
  beleza: { label: 'Salão de beleza', ic: 'ic-spark', shape: 'leaf', h: 'Seu momento de cuidar de você.', p: 'Escolha o serviço e marque seu horário.', cta: 'Marcar horário', menu: ['Serviços', 'Equipe', 'Contato'], feat: ['Cabelo', 'Unhas', 'Estética'] },
  servicos: { label: 'Serviços', ic: 'ic-tool', shape: 'hex', h: 'Serviço bem feito, do orçamento à entrega.', p: 'Peça seu orçamento sem compromisso.', cta: 'Pedir orçamento', menu: ['Serviços', 'Como funciona', 'Contato'], feat: ['Orçamento rápido', 'Garantia', 'Atendimento ágil'] },
};

export const SITE_COLORS = [
  ['Índigo', '#5B5BFF'], ['Verde', '#12A150'], ['Laranja', '#F2711C'], ['Rosa', '#E0457B'], ['Petróleo', '#0F7C8C'], ['Grafite', '#2B2F3A'],
];

// Demo D: sistema sob medida (quadro de pedidos)
export const SYS = {
  oficina: {
    label: 'Oficina', cols: ['Orçamento', 'Em serviço', 'Pronto para retirar'],
    items: [['Troca de óleo', 'Gol 2018'], ['Revisão completa', 'HB20 2021'], ['Pastilhas de freio', 'Onix 2020'], ['Alinhamento', 'Corolla 2019'], ['Troca de bateria', 'Uno 2015'], ['Ar-condicionado', 'Civic 2017']],
  },
  grafica: {
    label: 'Gráfica', cols: ['Arte', 'Produção', 'Entregue'],
    items: [['Cartões de visita', '500 unidades'], ['Banner', '1,2 × 0,8 m'], ['Panfletos', '1.000 unidades'], ['Adesivos', '200 unidades'], ['Cardápios', '50 unidades'], ['Placa de fachada', '2 × 0,6 m']],
  },
  assistencia: {
    label: 'Assistência técnica', cols: ['Recebido', 'Em reparo', 'Pronto'],
    items: [['Troca de tela', 'Smartphone'], ['Troca de bateria', 'Smartphone'], ['Não liga', 'Notebook'], ['Limpeza interna', 'Videogame'], ['Conector de carga', 'Tablet'], ['Formatação', 'Notebook']],
  },
};
