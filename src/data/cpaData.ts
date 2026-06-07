import { Module, Flashcard, Question, GlossaryItem, DomainLevel } from '../types';

export const cpaGlossary: GlossaryItem[] = [
  { sigla: 'CMN', significado: 'Conselho Monetário Nacional', contexto: 'Órgão superior do SFN que fixa as diretrizes da política monetária, cambial e de crédito. 100% Normativo.' },
  { sigla: 'BACEN', significado: 'Banco Central do Brasil', contexto: 'Autarquia vinculada que executa as políticas do CMN, emite papel-moeda, fiscaliza instituições financeiras e garante estabilidade de preços.' },
  { sigla: 'CVM', significado: 'Comissão de Valores Mobiliários', contexto: 'Autarquia que disciplina, fiscaliza e desenvolve o mercado de valores mobiliários (ações, fundos, debêntures, derivativos).' },
  { sigla: 'SUSEP', significado: 'Superintendência de Seguros Privados', contexto: 'Executor responsável pela fiscalização de seguros, previdência complementar aberta, capitalização e resseguro.' },
  { sigla: 'PREVIC', significado: 'Superintendência Nacional de Previdência Complementar', contexto: 'Autarquia que fiscaliza as Entidades Fechadas de Previdência Complementar (fundos de pensão).' },
  { sigla: 'SFN', significado: 'Sistema Financeiro Nacional', contexto: 'Conjunto de instituições normativas, supervisoras e operadoras que viabilizam a intermediação financeira entre poupadores e tomadores.' },
  { sigla: 'CDB', significado: 'Certificado de Depósito Bancário', contexto: 'Título privado de renda fixa emitido por bancos para captar recursos, garantido pelo FGC.' },
  { sigla: 'LCI', significado: 'Letra de Crédito Imobiliário', contexto: 'Título lastreado em créditos imobiliários, isento de IR para Pessoa Física e com garantia do FGC.' },
  { sigla: 'LCA', significado: 'Letra de Crédito do Agronegócio', contexto: 'Título lastreado em direitos creditórios do agronegócio, isento de IR para Pessoa Física e coberto pelo FGC.' },
  { sigla: 'CRI', significado: 'Certificado de Recebíveis Imobiliários', contexto: 'Título de renda fixa de longo prazo lastreado em recebíveis imobiliários, emitido por securitizadoras, sem garantia do FGC.' },
  { sigla: 'CRA', significado: 'Certificado de Recebíveis do Agronegócio', contexto: 'Título de longo prazo lastreado em negócios agrícolas de securitização, isento de IR para PF, sem garantia do FGC.' },
  { sigla: 'FGC', significado: 'Fundo Garantidor de Crédito', contexto: 'Entidade privada sem fins lucrativos que protege investidores em até R$ 250 mil por CPF/CNPJ e instituição (teto de R$ 1 milhão a cada 4 anos).' },
  { sigla: 'SPB', significado: 'Sistema de Pagamentos Brasileiro', contexto: 'Infraestrutura nacional de transferência de fundos, liquidação de ativos e valores mobiliários, focada na segurança sistêmica.' },
  { sigla: 'SELIC', significado: 'Sistema Especial de Liquidação e de Custódia', contexto: 'Infraestrutura do SPB gerenciada pelo Banco Central para registro, custódia e liquidação de títulos públicos federais.' },
  { sigla: 'SELIC META', significado: 'Taxa Selic Meta', contexto: 'Taxa básica de juros da economia decidida pelo COPOM a cada 45 dias para controle de inflação.' },
  { sigla: 'SELIC OVER', significado: 'Taxa Selic Efetiva (Overnight)', contexto: 'Taxa de juros de curtíssimo prazo praticada em operações compromissadas entre bancos utilizando títulos públicos.' },
  { sigla: 'CDI', significado: 'Certificado de Depósito Interbancário', contexto: 'Título emitido entre instituições financeiras para fechar o caixa de curto prazo. A Taxa DI acompanha de perto a Selic Over.' },
  { sigla: 'PGBL', significado: 'Plano Gerador de Benefício Livre', contexto: 'Previdência privada que permite dedução de até 12% da renda bruta anual para quem faz declaração IRPF completa. O IR incide sobre o total no resgate.' },
  { sigla: 'VGBL', significado: 'Vida Gerador de Benefício Livre', contexto: 'Previdência privada indicada para quem usa declaração simples ou é isento. No resgate, o IR incide exclusivamente sobre a rentabilidade.' },
  { sigla: 'COE', significado: 'Certificado de Operações Estruturadas', contexto: 'Instrumento financeiro que combina renda fixa com derivativos de renda variável, com ou sem capital protegido (VNP ou VNR).' },
  { sigla: 'LGPD', significado: 'Lei Geral de Proteção de Dados', contexto: 'Legislação brasileira reguladora do tratamento de dados pessoais por pessoas físicas ou jurídicas, visando proteger a privacidade.' },
  { sigla: 'PLDFT', significado: 'Prevenção à Lavagem de Dinheiro e Financiamento ao Terrorismo', contexto: 'Conjunto de obrigações regulatórias voltado a identificar movimentações atípicas, manter cadastros (KYC) e reportar operações ao COAF.' },
  { sigla: 'KYC', significado: 'Know Your Customer', contexto: 'Processo focado na identificação, cadastro e atualização de informações sobre a capacidade econômica e perfil do cliente.' },
  { sigla: 'API', significado: 'Análise de Perfil do Investidor (Suitability)', contexto: 'Dever fiduciário de verificar a adequação de produtos aos objetivos, horizonte de tempo e tolerância de risco do investidor.' },
  { sigla: 'IPCA', significado: 'Índice de Preços ao Consumidor Amplo', contexto: 'Índice oficial de inflação do Brasil medido pelo IBGE para famílias com renda de 1 a 40 salários mínimos.' },
  { sigla: 'IGP-M', significado: 'Índice Geral de Preços ao Mercado', contexto: 'Calculado pela FGV, reflete preços ao produtor (atacado), consumidor e construção, sendo fortemente indexado pelo câmbio.' },
  { sigla: 'ESG', significado: 'Environmental, Social, and Governance', contexto: 'Práticas de negócios focadas em sustentabilidade ambiental, inclusão social e governança corporativa transparente.' },
  { sigla: 'DEFI', significado: 'Decentralized Finance', contexto: 'Aplicações financeiras em blockchain que dispensam intermediários tradicionais, gerenciadas por contratos inteligentes (smart contracts).' }
];

export const cpaModules: Module[] = [
  {
    id: 'modulo_1',
    numero: 1,
    titulo: 'Estrutura e Dinâmica do Sistema Financeiro Nacional (SFN)',
    pagina_inicio: 5,
    pagina_fim: 57,
    aulas: [
      {
        id: 'm1_l1',
        modulo: 1,
        titulo: 'Entidades Normativas e Supervisoras do SFN',
        descricao: 'Entenda os papéis do CMN, BACEN, CVM, CNSP, SUSEP, CNPC e PREVIC.',
        conteudoCompleto: `O Sistema Financeiro Nacional (SFN) é composto por três grupos de órgãos: Normativos (fixam diretrizes), Supervisores (fazem cumprir as regras) e Operadores (intermediários de mercado).

### 1. Conselho Monetário Nacional (CMN)
O CMN é o **órgão supremo do SFN** e possui função **100% normativa**. Ele apenas dita regras, diretrizes e metas de inflação; **não fiscaliza nem pune**.
- **Membros**: Ministro da Fazenda (Presidente), Ministro do Planejamento e Orçamento, Presidente do Banco Central.
- **Funções principais**: Coordenar a política macroeconômica, zelar pela liquidez nacional e disciplinar o crédito.

### 2. Banco Central do Brasil (BACEN)
O BACEN é o executor principal do mercado de moedas e crédito. Possui função **Executora e Normativa complementar**.
- **Funções principais**: Formular as políticas monetárias, autorizar o funcionamento e fiscalizar instituições financeiras, emitir papel-moeda e receber depósitos compulsórios.
- **Objetivo fundamental**: Assegurar a estabilidade de preços no país (controle de inflação).

### 3. Comissão de Valores Mobiliários (CVM)
A CVM é a entidade supervisora equivalente ao BACEN no **Mercado de Capitais** (Valores Mobiliários).
- **Competência**: Fiscaliza e regula ações, debêntures, cotas de fundos e derivativos. Não mexe com conta-corrente comum ou crédito direto bancário.

### 4. Setor de Seguros e Previdência Aberta (SUSEP/CNSP)
- **CNSP (Conselho Nacional de Seguros Privados)**: Normativo. Fixa diretrizes de seguro, previdência aberta, capitalização e resseguro.
- **SUSEP (Superintendência de Seguros Privados)**: Supervisora. Fiscaliza as seguradoras e planos de previdência aberta (como PGBL e VGBL em bancos).

### 5. Setor de Previdência Fechada (CNPC/PREVIC)
- **CNPC (Conselho Nacional de Previdência Complementar)**: Normativo. Define regras para fundos de pensão fechados de empresas.
- **PREVIC (Superintendência de Previdência Complementar)**: Supervisora. Fiscaliza as Entidades Fechadas de Previdência Complementar (EFPCs).`,
        resumo: 'O CMN dita as regras máximas de moedas e crédito, as quais o BACEN executa e fiscaliza. A CVM gerencia o mercado de valores mobiliários (ações/fundos). O CNSP e a SUSEP administram seguros e previdência aberta, enquanto o CNPC e a PREVIC cuidam de previdência fechada.'
      },
      {
        id: 'm1_l2',
        modulo: 1,
        titulo: 'Instituições Operadoras do Mercado e Intermediários',
        descricao: 'Classificação de bancos, cooperativas, corretoras, B3 e suas funções de liquidez.',
        conteudoCompleto: `Os operadores são as instituições que realizam a intermediação financeira e colocam poupadores em contato com tomadores de recursos.

### 1. Bancos Comerciais
Instituições financeiras privadas ou públicas destinadas à captação de recursos por **depósito à vista** (conta-corrente) e a prazo. São a base criadora de moeda escritural.

### 2. Caixa Econômica Federal
Instituição pública federal com forte caráter social. É a operadora do FGTS, Bolsa Família e possui o monopólio das loterias federais. Atua fortemente com crédito habitacional.

### 3. Cooperativas de Crédito
Instituições sem fins lucrativos desenvolvidas para apoiar os associados (donos). O lucro gerado é chamado de **sobra**, distribuído aos cooperados.
- **Estrutura**: Cooperativa Singular (atendimento), Central (diretoria regional) e Confederação (matriz nacional).

### 4. Corretoras (SCTVM) e Distribuidoras (SDTVM)
Instituições que fazem a ponte entre o investidor e as bolsas de valores (B3). Atuam via homebroker e prestam consultoria. Hoje praticam as mesmas operações segundo a regulação.

### 5. B3 (Brasil, Bolsa, Balcão)
A B3 é uma empresa privada de infraestrutura financeira. Suas funções essenciais são:
1. **Negociação**: pregão eletrônico de ativos.
2. **Registro**: controle de gravames e operações.
3. **Compensação e Liquidação**: Clearinghouse garantidora.
4. **Depositária**: central que detém a posse escritural das ações.`,
        resumo: 'Bancos e caixas comerciais coletam depósitos e oferecem empréstimos comerciais e sociais. Cooperativas distribuem sobras aos associados. Corretoras intermedeiam investimentos no homebroker. E a B3 unifica a negociação, liquidação (clearinghouse) e depósito de ativos no Brasil.'
      },
      {
        id: 'm1_l3',
        modulo: 1,
        titulo: 'Sistemas de Amortização (SAC vs Price) e FGC',
        descricao: 'Entenda os sistemas de financiamento e o Fundo Garantidor de Crédito.',
        conteudoCompleto: `Financiamentos imobiliários e de bens de longo prazo usam principalmente o SAC e a Tabela Price.

### 1. Sistema de Amortização Constante (SAC)
No SAC, a quantidade amortizada do principal é **rigorosamente constante** em todas as parcelas.
- **Parcelas (PMT)**: Decrescentes ao longo do tempo.
- **Juros**: Decrescentes de forma linear rápida.
- **Saldo devedor**: Cai de maneira rápida no início do financiamento, economizando juros na soma total do contrato.

### 2. Tabela Price (Sistema Francês)
Na Tabela Price, o valor de **todas as prestações (PMT) é rigorosamente igual** do início ao fim.
- **Amortização**: Baixa na primeira parcela e crescente com o tempo.
- **Juros**: Maiores no início do contrato.
- **Saldo devedor**: Cai de maneira lenta no começo. Gera juros totais maiores se comparado ao SAC, para prazos idênticos.

### 3. Fundo Garantidor de Crédito (FGC)
O FGC protege o investidor caso a instituição financeira quebre.
- **Limite de cobertura**: Até **R$ 250.000,00 por CPF/CNPJ e instituição**.
- **Teto Global**: Limite global de **R$ 1 milhão a cada período de 4 anos**.
- **Produtos cobertos**: Conta-corrente, Poupança, CDB, RDB, LCI, LCA.
- **NÃO cobertos**: Fundos de investimento (pois têm CNPJ próprio), Ações, Debêntures, CRI, CRA, COE.`,
        resumo: 'O SAC possui parcelas decrescentes e amortização fixa, pagando menos juros ao final. A Tabela Price tem parcelas fixas do início ao fim, mas amortece mais devagar. O FGC protege poupança, CDB, LCI e LCA com teto de R$ 250 mil por CPF e R$ 1 milhão global a cada 4 anos.'
      },
      {
        id: 'm1_l4',
        modulo: 1,
        titulo: 'Regulação de Conduta: API (Suitability), PLDFT e LGPD',
        descricao: 'As diretrizes éticas de conduta e proteção de dados no SFN.',
        conteudoCompleto: `No ambiente profissional financeiro, o cumprimento de regras de conformidade e o dever fiduciário são prioritários.

### 1. Suitability (Regulação / CVM)
É proibido recomendar ou transacionar investimentos sem antes aplicar a **Análise de Perfil do Investidor (API)**.
- **Perfis ordinários**: Conservador, Moderado e Arrojado.
- É dever verificar os objetivos do cliente, horizonte de investimentos, tolerância emocional e capacidade financeira.

### 2. Prevenção à Lavagem de Dinheiro (PLDFT)
O profissional financeiro representa o principal filtro contra o crime de ocultação e dissimulação de dinheiro ilícito.
- **Etapas da lavagem**: 
  1. **Colocação**: Inserir o dinheiro vivo no sistema financeiro.
  2. **Ocultação**: Criar várias transações complexas para quebrar o rastro da origem do dinheiro.
  3. **Integração**: Incorporar os recursos lavados à economia real, parecendo lícitos (negócios, imóveis).
- **Responsabilidade**: Os bancos devem cumprir KYC (conheça seu cliente) e reportar de forma secreta transações atípicas e acima dos limites normais diretamente ao COAF.

### 3. Crimes e Abusos de Mercado
- **Insider Trading**: Uso ilegal de informações privilegiadas de companhias que ainda não chegaram a público para obter lucro em ações.
- **Front Running**: Corretor ou gestor que executa ordens para si mesmo antes de colocar a ordem volumosa de um cliente no sistema, tirando proveito da oscilação de preço.
- **Spoofing**: Colocar ordens falsas de compra ou venda na tela apenas para manipular a percepção de liquidez do mercado e depois cancelá-las.`,
        resumo: 'O suitability avalia se os produtos batem com os perfis de risco e metas dos clientes. A PLDFT visa bloquear a lavagem de dinheiro, dividida em Colocação, Ocultação e Integração. Insider trading e Front running constituem fraudes de mercado combatidas pela CVM.'
      }
    ]
  },
  {
    id: 'modulo_2',
    numero: 2,
    titulo: 'Produtos do Mercado Financeiro',
    pagina_inicio: 58,
    pagina_fim: 105,
    aulas: [
      {
        id: 'm2_l1',
        modulo: 2,
        titulo: 'Títulos Privados e Públicos de Renda Fixa',
        descricao: 'A dinâmica de títulos bancários, federais, securitizados e tributação.',
        conteudoCompleto: `Renda Fixa possui regras de remuneração preestabelecidas que determinam a taxa de rentabilidade (Prefixada, Pós-fixada ou Híbrida).

### 1. Títulos de Renda Fixa Bancária
- **CDB (Certificado de Depósito Bancário)**: Captação comum para empréstimos bancários normais. Possui liquidez diária ou no vencimento e tributação regressiva de IR. Coberto pelo FGC.
- **LCI (Letra de Crédito Imobiliário) e LCA (Letra de Crédito do Agronegócio)**: Captações destinadas exclusivamente para crédito habitacional ou agrário. **Sua grande vantagem é a isenção de IR para Pessoa Física**. Coberto pelo FGC.

### 2. Títulos do Tesouro Direto (Públicos Federais)
- **LFT (Tesouro Selic)**: Pós-fixado atrelado à taxa Selic de curto prazo. Ótimo para caixa de liquidez e reserva de emergência, pois não sofre deságio por marcação a mercado.
- **LTN (Tesouro Prefixado)**: Título prefixado sem cupom. Paga exatamente R$ 1.000,00 no vencimento por cota. Sofre oscilação forte se houver variação da Selic no mercado secundário (marcação a mercado).
- **NTN-B (Tesouro IPCA+)**: Título híbrido. Protege o patrimônio contra a inflação ao pagar o IPCA + taxa de juros real. Pode ter pagamentos semestrais de juros (cupons).

### 3. Debêntures
Dívidas de empresas privadas estruturadas fora do ambiente bancário para financiar projetos de infraestrutura ou capital de giro geral.
- Não têm garantia do FGC.
- Podem ser **Incentivadas**: Isentas de IR para Pessoa Física se direcionadas a obras de saneamento, energia ou transporte.`,
        resumo: 'O CDB capta fundos gerais para bancos, LCI e LCA captam crédito habitacional ou agropecuário com isenção tributária para PFs. O Tesouro Selic (LFT) serve para reserva financeira estável. O Tesouro Prefixado (LTN) e IPCA+ (NTN-B) se movem pela marcação de mercado.'
      },
      {
        id: 'm2_l2',
        modulo: 2,
        titulo: 'Fundos de Investimento e a Nova CVM 175',
        descricao: 'Entenda os condomínios de investimento, classes, subclasses e taxas.',
        conteudoCompleto: `Um Fundo de Investimento é um condomínio financeiro que reúne capital de cotistas para aplicar profissionalmente no mercado de capitais.

### 1. Inovações da Resolução CVM 175
A Resolução CVM 175 introduziu as figuras de **Classes** e **Subclasses**:
- **Classe**: Constitui patrimônio segregado individual do fundo. Os riscos e credores de uma classe não contaminam outra classe.
- **Subclasse**: Define o rito de distribuição, custos de taxas e prazos. Um único fundo pode ter uma subclasse para Varejo (taxa maior) e outra para Qualificados (taxa menor), ambas sob a mesma classe.

### 2. O Come-Cotas
O Come-cotas é a antecipação oficial semestral do Imposto de Renda que ocorre nos **últimos dias úteis de maio e novembro**.
- **O processo**: O fisco resgata o percentual devido de IR diretamente reduzindo a quantidade de cotas detidas pelo investidor.
- **Alíquotas**: 
  - Fundos de Longo Prazo: 15%.
  - Fundos de Curto Prazo: 20%.
  - **Fundos de Ações NÃO possuem Come-Cotas**.

### 3. Participantes do Fundo
- **Administrador**: Responsável legal pelo fundo e papelada regulatória.
- **Gestor**: Responsável pelas ordens práticas de compra e venda dos ativos da carteira buscando ganho (stock picking).
- **Custodiante**: Responsável por reter a custódia física dos ativos comprados e auditar os preços.`,
        resumo: 'A CVM 175 dividiu fundos em Classes (patrimônio blindado contra perdas de outras classes) e Subclasses (regras específicas de taxas/públicos). O come-cotas recolhe IR semestralmente em maio e novembro para fundos de renda fixa/multimercado.'
      },
      {
        id: 'm2_l3',
        modulo: 2,
        titulo: 'Previdência Complementar: PGBL e VGBL',
        descricao: 'Comparativos, tabelas fiscais de IR, e ritos de portabilidade.',
        conteudoCompleto: `A Previdência Privada é voltada ao acúmulo de riqueza para a aposentadoria ou planejamento sucessório.

### 1. PGBL (Plano Gerador de Benefício Livre)
O PGBL é direcionado para quem faz a **declaração de IRPF pelo modelo completo**.
- **Dedução fiscal**: O investidor pode abater os aportes realizados na base de cálculo tributária anual até o **limite de 12% de sua renda bruta tributável**.
- **Cobrança de IR**: No resgate, o IR incide sobre o **montante total resgatado** (Capital Investido + Rentabilidade acumulada).

### 2. VGBL (Vida Gerador de Benefício Livre)
O VGBL é tecnicamente classificado como um seguro pessoal. Indicado para quem entrega **declaração simplificada ou é isento**.
- Sem dedução fiscal na entrada.
- No resgate, o IR incide **exclusivamente sobre os rendimentos** acumulados.

### 3. Regimes Tributários de Previdência
O investidor deve optar na contratação pela tabela progressiva ou regressiva de IR:
- **Tabela Progressiva**: As alíquotas aumentam conforme o valor anual recebido de aposentadoria (de 0% até 27,5% na tabela anual).
- **Tabela Regressiva**: Incentiva o longo prazo. As alíquotas caem gradualmente baseadas no tempo de permanência de cada aporte:
  - Até 2 anos: 35%.
  - De 2 a 4 anos: 30%.
  - De 4 a 6 anos: 25%.
  - De 6 a 8 anos: 20%.
  - De 8 a 10 anos: 15%.
  - **Acima de 10 anos: Apenas 10% de IR (alíquota mínima de mercado)**.

### 4. Rito de Portabilidade
É vedado transferir recursos entre PGBL e VGBL. No entanto, é permitido migrar aportes mantendo o mesmo tipo (PGBL para PGBL ou VGBL para VGBL) sem que isso constitua resgate e sem o pagamento de impostos.`,
        resumo: 'O PGBL abate até 12% da renda bruta na declaração completa do IRPF, tributando o saldo total no resgate. O VGBL não rebate na entrada mas tributa apenas o lucro de PFs na tabela simplificada. A tabela regressiva premia a fidelidade cobrando só 10% de IR após 10 anos.'
      }
    ]
  },
  {
    id: 'modulo_3',
    numero: 3,
    titulo: 'Relacionamento com o Cliente e Finanças Pessoais',
    pagina_inicio: 106,
    pagina_fim: 124,
    aulas: [
      {
        id: 'm3_l1',
        modulo: 3,
        titulo: 'Balanço Patrimonial Familiar e Indicadores',
        descricao: 'Como estruturar ativos, passivos e medir os índices de saúde financeira do cliente.',
        conteudoCompleto: `A saúde financeira do planejador começa na avaliação da planilha de balanço patrimonial familiar do cliente.

### 1. Ativos vs Passivos familiares
- **Ativos**: Recursos detidos pelo cliente que possuem valor financeiro (saldo em conta, cdb, imóveis de moradia de herança, reservas de ações).
- **Passivos**: Dívidas a vencer de curto e longo prazo (fatura do cartão, financiamento de carro, CDC, descontos em folha).
- **Patrimônio Líquido (PL)**: Ativos totais abatidos dos passivos totais.

### 2. Índices de Saúde Financeira
Para avaliar o risco familiar, calculamos índices-chave de comportamento:
1. **Liquidez Imediata**: 
   $$Liquidez\\ Imediata = \\frac{Dinheiro\\ Disponivel}{Dividas\\ Imediatas}$$
   Mede a segurança contra choques emergenciais imprevistos imediatos.
2. **Grau de Endividamento**: 
   $$Grau\\ de\\ Endividamento = \\frac{Passivo\\ Total}{Ativo\\ Total}$$
   Avalia que parcela dos ativos é mantida de fato por capital alheio.
3. **Comprometimento de Renda**: 
   $$Comprometimento\\ de\\ Renda = \\frac{Parcela\\ Mensal\\ de\\ Dividas}{Renda\\ Mensal}$$
   Valores acima de 30% ou 35% de parcela comprometida representam alto risco sistêmico de inadimplência extrema.
4. **Reserva de Emergência**: 
   Focada em acumular de 3 a 6 meses do custo de vida mensal em títulos de renda fixa de liquidez diária.`,
        resumo: 'Ativos representam bens e investimentos; passivos são as faturas e saldos de financiamentos. O PL afere a riqueza real de uma família. Índices de comprometimento de parcelas mensais elevados devem alertar consultores éticos sobre insolvência.'
      },
      {
        id: 'm3_l2',
        modulo: 3,
        titulo: 'IRPF: Tributação de Pessoas Físicas',
        descricao: 'Despesas dedutíveis da declaração completa e simplificada do Imposto de Renda.',
        conteudoCompleto: `O IRPF possui rito anual de prestação de contas no Brasil.

### 1. Declaração Completa vs Simplificada
- **Declaração Simplificada**: Aplica uma **dedução fixa padrão de 20%** limitada por regulamento anual na base de cálculo tributável geral do cidadão. Ótima para quem não possui dependentes ou despesas médicas elevadas.
- **Declaração Completa**: Exige a listagem analítica e acerto de todas as despesas dedutíveis. Excelente para famílias com vários filhos, despesas com escolas e aportes de previdência PGBL.

### 2. Despesas Dedutíveis (Sem Limites vs Com Limites)
- **Sem Limites de Abatimento**: Despesas com saúde pessoal e de dependentes (médicos, hospitais, tratamentos, planos de saúde).
- **Com Limitadores de Valores**:
  - Previdência PGBL: Limitada a **12% da renda bruta anual**.
  - Educação: Limite anual fixado por pessoa (ex: R$ 3.561,50).
  - Dependentes: Limite anual por dependente legítimo cadastrado (ex: R$ 2.275,08).`,
        resumo: 'O Imposto de Renda Pessoa Física permite a opção declaratória simplificada (dedução fixa de 20%) ou completa (dedução de despesas analíticas). Médicos e saúde pessoal não oferecem limitadores na regra fiscal de fomento de despesas.'
      }
    ]
  },
  {
    id: 'modulo_4',
    numero: 4,
    titulo: 'Inovação e Desenvolvimento de Mercado',
    pagina_inicio: 125,
    pagina_fim: 181,
    aulas: [
      {
        id: 'm4_l1',
        modulo: 4,
        titulo: 'A Revolução DeFi, Blockchain e Smart Contracts',
        descricao: 'Finanças Descentralizadas, a engrenagem digital de moedas inteligentes e tokenização.',
        conteudoCompleto: `A inovação digital introduz canais inovadores de crédito e depósito por meio da arquitetura de ledger distribuído.

### 1. Blockchain: O Livro-Razão Distribuído
A blockchain é um banco de dados copiado, transparente, distribuído e imutável que registra transações de valor em rede.
- As informações são gravadas em blocos criptografados encadeados. Se uma ponta tentar editar um bloco, a rede desqualifica a tentativa de edição.
- Elimina intermediários centralizados bancários para validar a veracidade de operações.

### 2. Smart Contracts (Contratos Inteligentes)
Códigos de programação autoexecutáveis inseridos na blockchain que realizam acordos civis ou financeiros sem intervenção humana.
- **Como funciona**: "Se a parcela do cliente não compensar, venda o colateral de garantia de forma automática de imediato e pague o credor sem acionar o cartório".

### 3. DeFi (Decentralized Finance)
É o conjunto de protocolos, corretoras (exchanges descentralizadas) e emprestadores na web que funcionam diretamente com criptoativos de maneira aberta e transparente, 24/7.
- **Vantagem**: Reduz fortemente os custos operacionais (gerenciamento automático de riscos no código), permitindo crédito em pequenos volumes a populações desprovidas de serviços bancários.

### 4. Tokenização de Ativos do Mundo Real
Tokenizar consiste em criar um comprovante digital legível em blockchain de um ativo físico real (um apartamento, um lote de títulos de debêntures, barras de ouro).
- O investidor compra e vende frações (ex: 0,1% de um prédio em São Paulo), facilitando a captação de recursos e a liquidez secundária digital a qualquer hora do dia ou da noite.`,
        resumo: 'A blockchain armazena registros de ativos sem controle centralizadores. Contratos inteligentes executam cláusulas de forma imutável à risca se as premissas se provarem. A DeFi agiliza o crédito e reduz custos secundários de intermediários financeiros.'
      },
      {
        id: 'm4_l2',
        modulo: 4,
        titulo: 'Sustentabilidade ESG no Mercado Financeiro',
        descricao: 'Práticas Ambientais, Sociais e de Governança corporativa como métricas de risco.',
        conteudoCompleto: `A preservação do valor corporativo no longo prazo exige a mitigação de novos riscos corporativos de governança.

### 1. O Tripé ESG
- **E (Environmental)**: Emissão líquida de carbono em processos, controle do lixo e resíduos tóxicos, conservação florestal.
- **S (Social)**: Trabalho íntegro na cadeia de fornecedores terceirizados, bem-estar da comunidade local do entorno, diversidade na contratação e segurança do trabalhador nas fábricas.
- **G (Governance)**: Conselho de administração independente, combate firme a fraudes na contabilidade, proibição de conflitos de interesses de maior acionista, auditoria de balanços externos.

### 2. Fundos ESG no Mercado
Os gestores filtram investimentos por meio das seguintes abordagens corporativas:
- **Exclusão Negativa**: Proibição de aportar em empresas que vendam produtos prejudiciais (armas, carvão mineral, tabaco).
- **Best-in-class**: Selecionar as melhores de cada ambiente de indústria de acordo com notas auditadas de ESG.
- **Engagement (Ativismo)**: Adquirir ações para pressionar de dentro da companhia a adoção de canais de sustentabilidade em assembleias.`,
        resumo: 'As práticas ESG servem de métricas de investimento focado em reduzir acidentes de infraestrutura ou processos caros contra seguradoras. Abordagens de exclusão limpam marcas poluidoras no portfólio dos investidores ambientais.'
      },
      {
        id: 'm4_l3',
        modulo: 4,
        titulo: 'Open Finance e Inteligência Artificial no SFN',
        descricao: 'O compartilhamento regulado de dados de PFs sob controle do cliente.',
        conteudoCompleto: `A integração tecnológica de dados eleva fortemente a competitividade no mercado bancário.

### 1. Open Finance (Bancos) / Open Investment (Fundos)
Históricamente, os hábitos de bom pagador do brasileiro existiam isolados dentro do banco de relacionamento primário histórico. O Open Finance dita que **o dado financeiro pessoal pertence exclusivamente ao cliente, não ao banco corporativo**.
- **O processo**: O cliente concede consentimento explícito, voluntário e temporal para transferir seu perfil e dados de investimento para uma instituição concorrente que ofereça condições melhores de crédito.
- **Órgãos reguladores**: O Open Finance e Open Investment respondem ao Banco Central do Brasil. O Open Insurance (seguros) responde à SUSEP.

### 2. IA no Mercado Financeiro
A inteligência artificial opera calculando scores dinâmicos de riscos com rapidez exemplar.
- **Regra fiduciária essencial**: A IA representa uma ferramenta consultiva e de apoio do planejador. **A automação tecnológica não exime em hipótese alguma a responsabilidade de suitability do assessor**, mantendo íntegro seu dever normativo com o investidor.`,
        resumo: 'O Open Finance estabelece que o dado de relacionamento de PFs pertence à pessoa de direito, permitindo migração de histórico de crédito aos bancos concorrentes. A Inteligência Artificial ajuda na avaliação de scores de riscos mas não exime a responsabilidade do planejador.'
      }
    ]
  }
];

export const cpaFlashcards: Flashcard[] = [
  { id: 'fc_01', modulo: 1, pergunta: 'Qual é o papel do Conselho Monetário Nacional (CMN)?', resposta: 'Definir as diretrizes monetárias, cambiais e de crédito. O CMN é 100% normativo (não executa, não fiscaliza e não pune).', tipo: 'conceito' },
  { id: 'fc_02', modulo: 1, pergunta: 'O BACEN pode emitir papel-moeda?', resposta: 'Sim, o Banco Central do Brasil detém a competência exclusiva para emissão sob limites governamentais fiduciários.', tipo: 'conceito' },
  { id: 'fc_03', modulo: 1, pergunta: 'O que faz a Comissão de Valores Mobiliários (CVM)?', resposta: 'Regula, fiscaliza e desenvolve o mercado de valores mobiliários (ações, cotas de fundos de investimento, debêntures e derivativos).', tipo: 'conceito' },
  { id: 'fc_04', modulo: 1, pergunta: 'Qual é a diferença entre SUSEP e PREVIC?', resposta: 'A SUSEP fiscaliza seguros, previdência complementar aberta (bancos) e capitalização. A PREVIC fiscaliza previdência fechada (fundos de pensão de empresas).', tipo: 'conceito' },
  { id: 'fc_05', modulo: 1, pergunta: 'Como funciona o limite de garantia do FGC?', resposta: 'Garante CDBs, LCIs, LCAs e poupança em até R$ 250 mil por CPF e instituição, limitado ao teto global de R$ 1 milhão a cada 4 anos.', tipo: 'conceito' },
  { id: 'fc_06', modulo: 1, pergunta: 'O que diferencia o sistema SAC do Price?', resposta: 'No SAC as prestações são decrescentes e a amortização é fixa de início. No Price as parcelas são fixas do início ao fim do prazo de financiamento.', tipo: 'conceito' },
  { id: 'fc_07', modulo: 1, pergunta: 'Defina as três etapas da Lavagem de Dinheiro.', resposta: '1. Colocação (introduzir no SFN); 2. Ocultação (transações complexas para apagar o rastro); 3. Integração (retorno ao mercado com aparência lícita).', tipo: 'conceito' },
  { id: 'fc_08', modulo: 1, pergunta: 'O que caracteriza o crime de Insider Trading?', resposta: 'Negociar ativos em bolsa de valores fazendo uso de informações privilegiadas e relevantes que ainda não foram divulgadas ao público.', tipo: 'conceito' },
  { id: 'fc_09', modulo: 2, pergunta: 'Qual é a principal vantagem fiscal da LCI e LCA?', resposta: 'Isenção total de Imposto de Renda (IR) e IOF sobre os rendimentos para pessoas físicas.', tipo: 'conceito' },
  { id: 'fc_10', modulo: 2, pergunta: 'O que diferencia o PGBL do VGBL?', resposta: 'O PGBL permite abater os aportes anuais até o limite de 12% da renda bruta no IRPF completo (tributa tudo na saída). O VGBL tributa apenas as rentabilidades geradas.', tipo: 'conceito' },
  { id: 'fc_11', modulo: 2, pergunta: 'Quais fundos de investimentos não possuem Come-Cotas?', resposta: 'Os fundos classificados como fundos de ações de acordo com a CVM possuem isenção da antecipação regressiva em maio e novembro.', tipo: 'conceito' },
  { id: 'fc_12', modulo: 2, pergunta: 'Quais são as alíquotas da Previdência com Tabela Regressiva?', resposta: 'Começa em 35% (vencimento até 2 anos) e cai 5% a cada 2 anos, alcançando a alíquota mínima de 10% para investimentos retidos por mais de 10 anos.', tipo: 'conceito' },
  { id: 'fc_13', modulo: 3, pergunta: 'Como se calcula o índice de Comprometimento de Renda?', resposta: 'Dividindo o somatório do custo mensal das parcelas de dívidas pela renda mensal líquida do cliente (risco se exceder 30%).', tipo: 'conceito' },
  { id: 'fc_14', modulo: 4, pergunta: 'O que representa um Contrato Inteligente (Smart Contract)?', resposta: 'Um código de programação inserido na rede blockchain que cumpre e executa cláusulas de acordos civis automaticamente sem intermediadores.', tipo: 'conceito' },
  { id: 'fc_15', modulo: 4, pergunta: 'Os dados cadastrais coletados pertencem aos bancos?', resposta: 'Não. Pela LGPD e premissas de Open Finance, os dados bancários e de saúde financeira corporativa pertencem integralmente à pessoa física titular.', tipo: 'conceito' }
];

export const cpaQuestions: Question[] = [
  {
    id: 'q_01',
    modulo: 1,
    tipo: 'extraida',
    enunciado: 'Dona Margarida, aposentada pelo INSS e cliente do Banco Dinheiro Certo há 10 anos, possui um contrato de empréstimo consignado (Contrato A) com saldo devedor de R$ 15.000,00. No momento da contratação original, ela optou pela adesão a um Seguro Prestamista para garantir a quitação da dívida em caso de morte ou invalidez. Recentemente, Margarida proposta pelo gerente Lucas aceitou a liquidação do Contrato A através de um novo contrato (Contrato B), com taxa de juros menor e prazo estendido. Margarida questiona o gerente se o seguro anterior passará automaticamente a cobrir a nova dívida do Contrato B.\n\nConsiderando as normas de seguros e as boas práticas de conduta no atendimento ao cliente, qual deve ser a orientação correta de Lucas sobre o seguro prestamista?',
    alternativas: [
      { key: 'A', text: 'O seguro do Contrato A é cancelado automaticamente com a liquidação da dívida, sendo necessária a contratação de uma nova apólice vinculada especificamente ao Contrato B para manter a proteção do novo saldo devedor.' },
      { key: 'B', text: 'A proteção do seguro prestamista é vinculada ao CPF da cliente e migra automaticamente para o Contrato B sem necessidade de novos custos ou assinaturas.' },
      { key: 'C', text: 'O banco é obrigado a manter a cobertura do seguro original por até 90 dias após a quitação do Contrato A, dando tempo para que a cliente decida se deseja averbar.' },
      { key: 'D', text: 'A SUSEP determina que o seguro prestamista de renovação com a mesma instituição seja vitalício e cubra qualquer saldo devedor futuro automaticamente.' }
    ],
    correta: 'A',
    explicacao: 'O Seguro Prestamista é um contrato acessório e vinculado a uma operação de crédito principal específica. Ao liquidar a dívida do Contrato A, a obrigação principal deixa de existir, provocando o cancelamento automático da apólice anterior. Para cobrir o Contrato B, faz-se estritamente necessária uma nova contratação formal de seguro prestamista vinculada ao novo instrumento de devedor corretor.',
    pagina: 143
  },
  {
    id: 'q_02',
    modulo: 2,
    tipo: 'extraida',
    enunciado: 'Beatriz possui em sua custódia 1.000 ações da empresa "Tecnologia Global S.A.", cotadas hoje a R$ 100,00 cada. Ela recebe uma carta informando aprovação em Assembleia Geral de um desdobramento de ações (split) na proporção de 1 para 10. Beatriz pergunta se terá que pagar taxas extras ou se sua participação geral na empresa sofrerá alguma diluição tributária.\n\nAo explicar o desdobramento (split) para Beatriz, qual deve ser a orientação técnica quanto ao impacto patrimonial?',
    alternativas: [
      { key: 'A', text: 'O desdobramento eleva a quantidade de ações em sua posse, mas reduz o preço unitário na mesma proporção; o patrimônio financeiro bruto permanece inalterado e não ocorre diluição societária.' },
      { key: 'B', text: 'Beatriz sofrerá sim diluição do percentual societário na empresa pelas novas cotas emitidas, a menos que exerça de sua preferência a compra de direito extra.' },
      { key: 'C', text: 'A proporção consiste de bonificação de lucros, representando um presente financeiro imediato de elevação de 10 vezes o patrimônio com manutenção do preço.' },
      { key: 'D', text: 'A operação objetiva intencionalmente contrair a liquidez das cotas para investidores, gerando readequação imediata no rito regressivo.' }
    ],
    correta: 'A',
    explicacao: 'No evento de desdobramento (split), a companhia aumenta o número de fatias (ações) em circulação sem expandir o capital social ou diluir o percentual detido por investidores. A posse passa de 1.000 papéis a R$ 100,00 para 10.000 papéis a R$ 10,00. O saldo de R$ 100 mil se mantém rigorosamente idêntico. O objetivo principal do split é baratear a cota individual para elevar a liquidez e volume financeiro negociável de tela.',
    pagina: 143
  },
  {
    id: 'q_03',
    modulo: 2,
    tipo: 'extraida',
    enunciado: 'Durante Assembleia Geral, Sr. Alberto se confunde quanto ao Come-Cotas e a segregação de funções em fundos adaptados à classificação CVM 175. Sr. Alberto questiona se os custos de gestão e administração são deduzidos diariamente da cota e a quem reportar falhas de escolha de ativos de mercado na carteira do fundo.\n\nDe acordo com a CVM 175, qual deve ser a explicação dada ao cotista?',
    alternativas: [
      { key: 'A', text: 'As taxas de administração e gestão são provisionadas diariamente por dias úteis e debitadas do patrimônio, de modo que a cota cotidiana já reflete o saldo líquido; o Gestor é o responsável direto pelas decisões de compra e venda dos ativos da carteira.' },
      { key: 'B', text: 'O valor diário de cota é bruto, recolhendo custos de repasse anualmente direto de boletos gerados ao cotista; o Administrador unifica as escolhas.' },
      { key: 'C', text: 'Não existem deduções de taxas fixas, apenas cobrança de performance de mercado se exceder metas, mantendo o Gestor devedor legal do capital investido.' },
      { key: 'D', text: 'A administração do fundo engloba custódia com desconto exclusivo nas datas do come-cotas, mantendo o Administrador no fechamento exclusivo de compra de papéis.' }
    ],
    correta: 'A',
    explicacao: 'A CVM 175 e códigos de autorregulação preveem que as estruturas de remuneração (Administração, Gestão) sejam provisionadas diariamente por dia útil no balanço interno, fazendo com que o preço da cota que o investidor enxerga na tela do banco já seja rigorosamente líquido dessas deduções corporativas. O Gestor de Recursos possui a outorga final da movimentação atrativa de carteira, enquanto o Administrador atua resguardando os canais legais e cumprimento de obrigações normativas.',
    pagina: 144
  },
  {
    id: 'q_04',
    modulo: 4,
    tipo: 'extraida',
    enunciado: 'Ricardo efetuou depósitos em cripto como garantia (colateral) para tomar fundos via plataforma DeFi. Ele notou liberação imediata automatizada de moedas em sua carteira sem preenchimentos de cadastros físicos burocráticos civis. \n\nNo ambiente de finanças descentralizadas, qual mecanismo garante o cumprimento desse contrato de crédito sem intermediadores?',
    alternativas: [
      { key: 'A', text: 'Uma rede centralizada de cartórios cibernéticos privados audita a transação digital em tempo real em servidores centrais gerenciados pelo Banco Central.' },
      { key: 'B', text: 'O processo se executa integralmente por meio de Smart Contracts (Contratos Inteligentes), armazenados imutavelmente na rede blockchain, programados para transferir ativos se as premissas criptografadas se provarem conforme o código.' },
      { key: 'C', text: 'Os sistemas do protocolo são garantidos ocultamente por canais de câmaras de compensação (clearinghouses) do próprio SFN.' },
      { key: 'D', text: 'Dada a ausência de cartórios bancários, exige-se seguro de fiança de apólices tradicionais globais contra falhas na execução do colateral.' }
    ],
    correta: 'B',
    explicacao: 'Nas Finanças Descentralizadas (DeFi) e criptoativos, a garantia civil de liquidação não reside em canais de avalistas humanos de agências, mas no código escrito em Smart Contracts instalados de forma permanente no ledger distribuído imutável da Blockchain. Se a garantia em moedas descer de valor crítico de limite, a máquina encerra a operação liquidando as garantias automaticamente.',
    pagina: 144
  },
  {
    id: 'q_05',
    modulo: 2,
    tipo: 'extraida',
    enunciado: 'Sr. Joaquim acumulou R$ 1.200.000,00 em um VGBL. Ele planeja iniciar recebimento de renda agora nos próximos 10 anos para financiar netos universitários. Sr. Joaquim insiste que se vier a falecer antes do fechamento desta meta, não aceita que o saldo residual fique como lucro de provisão da seguradora, devendo repassar os meses faltantes da renda aos herdeiros inscritos.\n\nQual tipo de modalidade de resgatar o plano o profissional deve recomendar ao Sr. Joaquim?',
    alternativas: [
      { key: 'A', text: 'Renda Mensal Vitalícia, que garante os depósitos enquanto durar a vida do investidor e cessa transferindo herança após certidão civil.' },
      { key: 'B', text: 'Renda Mensal Temporária, que encerra o rito de depósito ao titular em caso de morte civil imediatamente, revertendo despesas à seguradora.' },
      { key: 'C', text: 'Renda Mensal por Prazo Certo (ou prazo determinado), onde os pagamentos ocorrem rigorosamente pelo período acordado de 10 anos. Em caso de morte do titular antes do prazo, os herdeiros continuam recebendo a renda das parcelas residuais faltantes até concluir o rito.' },
      { key: 'D', text: 'Renda Mensal Vitalícia com Prazo Mínimo Garantido, onde o depósito reverte aos herdeiros apenas se a morte civil coincidir com o primeiro quadrimestre anual.' }
    ],
    correta: 'C',
    explicacao: 'A Renda Mensal por Prazo Certo possui caráter financeiro rígido temporal e não atuarial de risco de vida pura do titular. A seguradora deve realizar depósitos por exatos 120 meses. Se Joaquim morrer no mês 40, a renda dos 80 meses residuais restantes é paga de maneira direta e contínua aos beneficiários inscritos no contrato do seguro.',
    pagina: 145
  },
  {
    id: 'q_06',
    modulo: 2,
    tipo: 'extraida',
    enunciado: 'Sr. Alberto planeja transferir a custódia das cotas de fundos e ações de um banco tradicional histórico de investimentos de 15 anos para uma corretora digital premium mais barata e ágil para evitar resgate (que provocaria pesada tributação retroativa sobre o rendimento). Alberto tem pressa sob receios do dinheiro ficar travado ilegalmente no rito comercial.\n\nQual é o rito e prazos regulados para a transferência de custódia judicial de investimentos (STVM)?',
    alternativas: [
      { key: 'A', text: 'Alberto deve efetuar o resgate civil total do saldo de fundos gerando créditos em conta e realizar TED aos novos canais por ser a única via lícita.' },
      { key: 'B', text: 'A portabilidade faculta ao banco emissor de origem reter as cotas por 60 dias úteis fiduciários para auditorias contra lavagem de ativos.' },
      { key: 'C', text: 'STVM de portabilidade exige comprovação ao titular de renda de carteira mínima de R$ 20.000,00 ou bloqueio de saída de varejo.' },
      { key: 'D', text: 'O rito regulado pela CVM e normas de mercado dita que a portabilidade deve ser eficiente, de modo que a instituição cedente possui até dois dias úteis para processar a transferência formalizada após receber a solicitação legal válida do cliente.' }
    ],
    correta: 'D',
    explicacao: 'A portabilidade de investimentos (STVM) é regulada de forma rígida pela CVM e normas do mercado para evitar protecionismos abusivos e concorrência desleal das instituições consolidadas. Assim que enviada a ficha válida preenchida de portabilidade, o banco cedente possui prazo máximo de 2 dias úteis para registrar a liquidação de transferência à corretora de destino escolhida pelo cliente.',
    pagina: 145
  },
  {
    id: 'q_07',
    modulo: 1,
    tipo: 'extraida',
    enunciado: 'Eduardo contratou financiamento imobiliário habitacional e está incerto entre a contratação de amortização na tabela SAC ou Price. Eduardo notou parcelas de início inferiores na Price, mas foi alertado sobre juros totais superiores acumulados ao final de 30 anos comparado ao SAC.\n\nSe a taxa nominal de juros anual é exatamente idêntica nas duas tabelas, por qual razão técnica os juros totais divergem?',
    alternativas: [
      { key: 'A', text: 'Como os juros mensais incidem sempre sobre o saldo devedor pendente, e o SAC amortece de forma constante e acelerada o principal desde a primeira parcela, o saldo devedor do SAC diminui de forma rápida, computando acumulado de juros menor comparado à Price.' },
      { key: 'B', text: 'Os juros mudam porque a Price cobra taxa oculta em contratos de longo prazo, com finalidade de bonificar os corretores no rito habitacional.' },
      { key: 'C', text: 'A Price paga juros decrescentes mas compensa elevando doações de seguros a cada vencimento mensal, infringindo as normas habitacionais.' },
      { key: 'D', text: 'O sistema de amortização é rito puramente contábil que não afeta as taxas do CET por força de lei nacional fiduciária equilibradora de PFs.' }
    ],
    correta: 'A',
    explicacao: 'Tanto na Price quanto no SAC, a cobrança mensal de juros é gerada aplicando a taxa pactuada sobre o saldo devedor que restou no mês. Como no SAC o investidor realiza amortização do principal rígida de forma constante de início, o saldo devedor despenca velozmente, desinflacionando os juros seguintes. Já na Price, as primeiras parcelas de início amortizam pouquíssimo principal (a maior parte da parcela fixa é mero juros), mantendo o saldo devedor inchado por longos anos.',
    pagina: 146
  },
  {
    id: 'q_08',
    modulo: 2,
    tipo: 'extraida',
    enunciado: 'Marcelo possui investimentos em um fundo que decidiu adotar a classificação multiportfólios multiportas da CVM 175 dividida em classes e subclasses de cotistas. Marcelo tem receio que perdas de alavancagem de derivativos da subclasse "Q" (exclusiva de Investidores Qualificados) possa contaminar seu dinheiro de carteira moderada de subclasse de varejo "V".\n\nBaseado nas regras fiduciárias de classes e subclasses da Resolução CVM 175, como funciona a segregação de passivos?',
    alternativas: [
      { key: 'A', text: 'A CVM 175 exige sim que o portfólio de risco responda linearmente com recursos do caixa do varejo comum para zelar de bancos emissores.' },
      { key: 'B', text: 'Cada classe de cota de fundo de investimento representa patrimônio rigorosamente segregado do ponto de vista civil e comercial, de maneira que os credores e obrigações de uma classe respondem exclusivamente com ativos daquela própria classe, impedindo a contaminação.' },
      { key: 'C', text: 'A divisão administrativa unifica o PL total contábil, permitindo que a CVM use quaisquer sobras de ativos para ressarcir taxas de custódia.' },
      { key: 'D', text: 'Investidores de varejo herdam de ofício a solvência das subclasses profissionais se assinarem termos regressivos em quotas de carência.' }
    ],
    correta: 'B',
    explicacao: 'A criação inovadora de Classes e Subclasses trazida pela CVM 175 mimetiza a arquitetura internacional de segregação de riscos em SPC (Segregated Portfolio Companies). Caso ocorra default de derivativos dentro de uma classe, as sobras ou obrigações não devedoras pertencentes a outras classes sob gestão da mesma devedora corporativa não podem ser atingidas de forma alguma pela insolvência.',
    pagina: 146
  },
  {
    id: 'q_09',
    modulo: 1,
    tipo: 'extraida',
    enunciado: 'Sr. Arnaldo, aposentado, está exposto a pesadas cobranças rotativas de juros do cartão de crédito. Ele nota em seu aplicativo bancário três ofertas: 1) CDC Financiamento de Veículo (1,9% a.m.); 2) CDC Empréstimo Consignado aposentado (2,5% a.m.); e 3) Crédito pessoal comum de livre uso (6,0% a.m.). Arnaldo tenta clicar na taxa mais barata (veículos) para usar as moedas e liquidar as faturas do cartão, mas a máquina exige chassi do motor e nota fiscal para aprovar.\n\nQual é a explicação técnica e qual produto Arnaldo deve contratar corporativamente?',
    alternativas: [
      { key: 'A', text: 'O CDC veículos é oferta exclusiva de PFs de boa conduta cadastral de início, sendo vedada a oferta por erros cadastrais temporários.' },
      { key: 'B', text: 'O CDC de veículos constitui crédito geral fiduciário de livre destinação, mas exige fiador aposentado para conversão líquida direta.' },
      { key: 'C', text: 'O financiamento de veículos é um crédito com destinação finalista carimbada específica (o recurso liquida diretamente o vendedor do bem e o veículo vira colateral alheio de garantia). Arnaldo deve preferir o Crédito Consignado, que é de livre uso e possui taxas baratas entre as vias livres devido ao baixo risco fiduciário do desconto em folha.' },
      { key: 'D', text: 'A taxa de veículos é mero indicador simulado referencial que explode após as doações de impostos do IOF habitacional de CDC.' }
    ],
    correta: 'C',
    explicacao: 'O financiamento de veículo representa CDC com destinação finalista (finalidade de comprar um bem que serve de colateral). Não se pode direcioná-lo para liquidar outras faturas. Dentre as taxas de livre destinação (fatura do cartão, despesas pessoais), o Empréstimo Consignado é o mais indicado devido ao risco ínfimo de calote proporcionado pela retenção direta na renda tributável na folha do INSS.',
    pagina: 147
  },
  {
    id: 'q_10',
    modulo: 1,
    tipo: 'extraida',
    enunciado: 'Dona Sônia usa rotineiramente o assistente digital e chatbot de seu banco para conciliar saldos e dirimir dúvidas de liquidez no autoatendimento rápido 24/7. Ela teme que as agências de bancos forcem a extinção do correspondente profissional humano e questiona se os canais de IA eliminam a necessidade de assessoria em portfólio.\n\nQual é a real característica regulatória das ferramentas de inteligência artificial nos canais digitais do SFN?',
    alternativas: [
      { key: 'A', text: 'Os canais e chatbots operam com exímia segurança 24/7 de autoatendimento para serviços repetitivos operacionais comuns. No entanto, atuam de forma meramente complementar, não substituindo o planejamento estratégico ético fiduciário conduzido por assessores certificados.' },
      { key: 'B', text: 'A inteligência artificial substitui de fato em sua totalidade os assessores de conformidade para reduzir despesas fiscais comerciais.' },
      { key: 'C', text: 'O assistente digital representa rito burocrático obrigatório CVM para fundos de varejo de baixa rentabilidade mensal.' },
      { key: 'D', text: 'A máquina dita rito restrito aos herdeiros de alta renda para fiscalização cibernética e de KYC de contas anônimas.' }
    ],
    correta: 'A',
    explicacao: 'Os canais e chatbots de Inteligência Artificial processam dados em rotinas operacionais (TED, PIX, saldos, dúvidas básicas), agregando velocidade e comodidade ao SFN. Mas a consultoria estratégica de investimentos, suitability humano e planejamento patrimonial fiduciário exigem empatia, interpretação jurídica e dever de conduta que residem no profissional certificado.',
    pagina: 147
  },
  {
    id: 'q_11',
    modulo: 2,
    tipo: 'extraida',
    enunciado: 'Carlos pretende diversificar investimentos aportando recursos em uma grande concessionária de transporte público. Carlos nota que a concessionária está captando recursos via emissão de ações de capital aberto (Equity) e também por meio de Debêntures Simples. Carlos se confunde de sua real condição de credor ou sócio.\n\nPara orientar adequadamente o rito de debêntures e ações, qual verdade financeira deve se explicar?',
    alternativas: [
      { key: 'A', text: 'Ações constituem títulos de dívida privada corporativa atreladas ao CDI de longo prazo, mantendo Carlos como credor garantido pelo FGC.' },
      { key: 'B', text: 'As debêntures são títulos de renda fixa privada onde Carlos vira credor do emissor, auferindo rendimentos planejados definidos. Ao comprar ações, Carlos vira acionista (sócio / dono) participante de riscos que não detém previsibilidade contratada ou prazos de vencimento para resgatar.' },
      { key: 'C', text: 'Debêntures atribuem de ofício termos de votos fiduciários em conselhos de PFs, e ações constituem papéis sem riscos protegidos na falência.' },
      { key: 'D', text: 'Os dois detêm as mesmas características de liquidação proporcional em inventários de defaults na CVM em termos de PFs.' }
    ],
    correta: 'B',
    explicacao: 'Ao comprar debêntures simples, o investidor adquire um título de dívida privada, tornando-se credor daquela companhia (recebendo juros e amortizações contratuais). Ao comprar ações, vira sócio (acionista), herdando os riscos de rentabilidade variável corporativa sem direito a juros prefixados ou garantias de recompras de quotas da tela.',
    pagina: 148
  },
  {
    id: 'q_12',
    modulo: 2,
    tipo: 'extraida',
    enunciado: 'Dra. Mariana, autônoma de baixo faturamento mensal de pró-labore, realiza sua declaração anual simplificada de ajuste do Imposto de Renda. Desejosa de iniciar aposentadoria fiduciária previdenciária de longo prazo, ela se confunde entre a contratação de PGBL ou VGBL.\n\nBaseado nas regras fiduciárias tributárias de fundos, qual plano previdenciário Dra. Mariana deve contratar?',
    alternativas: [
      { key: 'A', text: 'Dra. Mariana deve contratar o VGBL, visto que ela entrega a declaração anual simplificada de IR. No PGBL, o abatimento de até 12% da renda na base de cálculo não lhe traria benefício (pois a dedução fixa de 20% da simplificada já substitui todos os abatimentos) e, pior, ela seria tributada sobre o montante total de quotas no resgate.' },
      { key: 'B', text: 'Mariana deve optar pelo PGBL, visto que o SFN obriga profissionais civis autônomos que detenham pró-labore a usarem declaração completa.' },
      { key: 'C', text: 'Recomenda-se o PGBL por isentar o principal investido das tributações de ganho de capital na tabela progressiva regressiva.' },
      { key: 'D', text: 'Mariana deve contratar as duas metas simultaneamente no mesmo banco de origem para elevar limites adicionais regressivos.' }
    ],
    correta: 'A',
    explicacao: 'A dedução de até 12% oferecida pelo PGBL só funciona na prática se o cidadão optar pelo modelo completo de deduções de IR. Como Mariana usa a via simplificada, o abatimento é inútil. Pior: ao resgatar um PGBL, o imposto incidiria sobre todo o patrimônio acumulado (principal + lucros). O VGBL é mais indicado para o caso dela de início pois tributará estritamente os juros e dividendos auferidos.',
    pagina: 148
  },
  {
    id: 'q_13',
    modulo: 2,
    tipo: 'extraida',
    enunciado: 'A rede "Shark Food S.A." liquidou o processo de bookbuilding para colocação primária de ações em seu IPO. Diante de esmagadora procura e lances no teto da faixa indicadora de preço, os coordenadores da oferta decidiram colocar no mercado o lote suplementar de ações.\n\nQual é a finalidade principal e impacto mercadológico decorrentes da contratação do lote suplementar?',
    alternativas: [
      { key: 'A', text: 'O lote suplementar permite elevar a oferta de ações disponíveis de cota no pregão de estreia, mitigando movimentos de superaquecimento e volatilidade e estabilizando a precificação diante da forte demanda reprimida de investidores do rateio.' },
      { key: 'B', text: 'O lote constitui dever habitacional de doações de PFs para forçar a precificação a despencar uniformemente de modo fiduciário.' },
      { key: 'C', text: 'O rito suplementar anula os lances anteriores estabelecidos de bookbuilding, obrigando ao recálculo dos impostos cambiais.' },
      { key: 'D', text: 'Trata-se de rito meramente simulativo publicitário das distribuidoras de valores sem fins regulatórios e estruturais.' }
    ],
    correta: 'A',
    explicacao: 'O lote suplementar (greenshoe option) é um mecanismo de estabilização. Ao emitir até 15% de ações extras reguladas de antemão durante o rito de bookbuilding, os bancos coordenadores acalmam as ordens violentas de compra no homebroker de estreia, resguardando o mercado de oscilações excessivamente caras por falta imediata de quotas.',
    pagina: 149
  },
  {
    id: 'q_14',
    modulo: 2,
    tipo: 'extraida',
    enunciado: 'Dona Helena acompanha o edital de follow-on (oferta secundária de ações) da companhia que possui em sua carteira. O edital informa colocação mista: primária e secundária. Helena tem receios de sofrer diluição de seus lucros e quer saber para onde flui o capital.\n\nAo instruir Dona Helena sobre o split mista de follow-on, qual é a verdade corporativa das PFs?',
    alternativas: [
      { key: 'A', text: 'Na secundária, novas cotas são geradas fiduciariamente reduzindo o PL interno da companhia para depositar lucros aos sócios.' },
      { key: 'B', text: 'Na oferta primária, novas ações são criadas de início e o dinheiro flui para o caixa do emissor para fomento de suas operações (gerando diluição dos antigos sócios); na secundária ocorrem trocas de quotas pré-existentes de sócios controladores a compradores (não há diluição nem moeda ao caixa).' },
      { key: 'C', text: 'A parcelada secundária é a única devedora de diluições ao minoritário, obrigando a instituição a reorganizar parceladas de quotas.' },
      { key: 'D', text: 'O follow-on misto representa artifício contábil proibido pela CVM após os ritos primários de abertura fiduciária.' }
    ],
    correta: 'B',
    explicacao: 'Na emissão primária (Primary Offering), o caixa da empresa cresce pelas novas fatias (ações) vendidas ao investidor para financiar obras, o que reduz percentualmente a fatia de quem já era sócio minoritário (diluição de controle). Na secundária (Secondary Offering), os acionistas majoritários de controle apenas vendem fatias velhas a novos poupadores: o dinheiro cai no bolso pessoal e a quantidade total de quotas de ações de mercado do emissor é imutável.',
    pagina: 149
  },
  {
    id: 'q_15',
    modulo: 2,
    tipo: 'extraida',
    enunciado: 'Sr. Roberto acumulou papéis de Certificados de Recebíveis Imobiliários (CRI) em sua carteira. Diante das crises divulgadas de incorporadoras, ele teme calotes ou perda do dinheiro depositado em securitizadoras e quer saber se o FGC cobre tais ativos na falência.\n\nQual verdade regulatória fiduciária do CRI Roberto deve saber antes de assinar contratos?',
    alternativas: [
      { key: 'A', text: 'Os CRIs possuem total cobertura securitária pelo caixa do FGC com limitação de R$ 250 mil por CPF em termos cambiais.' },
      { key: 'B', text: 'As securitizadoras atuam como garantidoras finais fiduciárias, respondendo civilmente com seus próprios ativos corporativos pela solvência.' },
      { key: 'C', text: 'O CRI não possui de forma alguma garantia de cobertura pelo FGC. O risco é primordialmente o risco de crédito do lastro contratado. A securitizadora emissora funciona como mero veículo operacional não devedor de calotes.' },
      { key: 'D', text: 'O risco de crédito do CRI é eliminado legalmente ao depositar quotas de classe e subclasses exclusivas de devedores habitacionais.' }
    ],
    correta: 'C',
    explicacao: 'O CRI é um título de securitização (transformação de contratos de recebíveis em quotas vendidas ao SFN) e por ser papel desprovido de rede bancária, não usufrui de cobertura pelo FGC. O investidor herda de início o risco de inadimplência da carteira imobiliária de tijolo ou papéis de lastro. Caso os tomadores originais não paguem a securitizadora, o prejuízo é repassado diretamente à carteira dos poupadores de renda fixa.',
    pagina: 150
  }
];
