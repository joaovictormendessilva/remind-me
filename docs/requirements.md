# Diem — Requisitos

Nov 24, 2026 · @João · atualizado em 26/11/2026

As regras abaixo foram validadas contra as histórias de uso em [scenarios.md](scenarios.md).

## Princípio

O Diem é um planner, não um coach. Ele confia no usuário e descreve em vez de bloquear: quem burla só engana a si mesmo. As regras existem para manter o histórico coerente (o passado não é reescrito por uma mudança de regra), não para impedir trapaça.

## Navegação

Uma barra de abas fixa embaixo, igual no iOS e no Android, com ícone e nome em cada aba: **Hoje**, **Calendário**, o botão **+** no centro (nova atividade), **Resumo** (o dashboard) e **Ajustes** (as configurações). Em inglês: Today, Calendar, Dashboard e Settings. Os nomes das abas ficam numa linha só, por isso são curtos.

## Tela Hoje

A tela Hoje é uma linha do tempo de cards, em ordem cronológica, e é a tela mais acessada do app.

- **Cabeçalho:** data atual com navegação entre dias, resumo do dia (ex.: "1 confirmada · 1 pulada · 4 no total") e acesso ao calendário. Sem frases motivacionais.
- **Card:** horário programado em destaque, nome, categoria com cor e ícone, estado, horário confirmado (quando houver) e ações.
- **Concluídas** permanecem na posição cronológica original, preservando a história do dia.
- **Atrasadas** não somem da lista quando o horário passa.
- **Atividades de período** aparecem na linha do tempo no início do seu período.
- **Adiantadas:** quando uma ocorrência de outro dia é feita hoje com "Já fiz", aparece uma linha discreta: "Adiantada: Limpar a casa (de sábado)".
- **Desfazer:** depois de confirmar ou pular, aparece por alguns segundos "Confirmada · Desfazer".
- **Visual:** delicado e moderno, com espaço em branco, tons pastel frios (nada estourado nem apagado) e cards organizados. Não deve parecer um sistema administrativo. O estado nunca depende só da cor: ícone e texto sempre acompanham.
- **Mesma experiência no iOS e no Android:** o que a pessoa vê é igual nos dois sistemas (componentes, fonte, ícones, cores). Só o que é do sistema muda: notificações, aviso de permissão e tela de compartilhamento.

## O dia do app

- O dia termina à meia-noite por padrão. Em Rotina, o usuário pode mudar para mais tarde ("Meu dia termina às", até 04:00). Isso serve para quem dorme depois da meia-noite não perder as atividades da noite.
- Uma ocorrência pertence ao dia do app, não ao dia do calendário. Com o fim do dia às 03:00, uma confirmação à 00:30 ainda conta para o dia anterior.
- A tela de períodos explica: "Se você costuma dormir depois da meia-noite, seu dia pode terminar mais tarde."
- Mudar o fim do dia vale daqui para frente, como qualquer mudança de fato.
- **Mudança feita de madrugada:** às 00:20, passar o fim do dia de 00:00 para 03:00 reabre o dia que tinha acabado de fechar. O que estava "não realizada" volta a ficar pendente até as 03:00.

## Atividades por período

No lugar de "sem horário", a atividade pode ser marcada para um período do dia. Assim ela continua gerando lembrete e não depende da memória do usuário.

| Período | Intervalo padrão | Aviso padrão |
| --- | --- | --- |
| Manhã | 06:00 – 12:00 | 08:00 |
| Tarde | 12:00 – 18:00 | 14:00 |
| Noite | 18:00 – fim do dia | 19:00 |

- O usuário configura o começo e o horário do aviso de cada período. O fim é o começo do período seguinte, e a noite termina com o dia, então não sobra intervalo nem há dois períodos no mesmo horário.
- **Limites:** a manhã começa no fim do dia ou depois dele, a tarde fica entre a manhã e a noite, e a noite começa antes da meia-noite. O aviso fica dentro do período. Os horários vão de 5 em 5 minutos. Fora do limite, a folha mostra "Escolha entre 12:05 e 23:55." e não salva.
- **O aviso acompanha:** se a mudança deixa o aviso fora do período, ele vai para 1 hora depois do começo (ou para o próprio começo, se não couber), e o app avisa: "O aviso da noite foi para 21:00."
- **As mudanças valem de hoje em diante.** Os dias que passaram ficam com os períodos que tinham, na tela do dia, no calendário e no Resumo.
- O aviso vem um pouco depois do início do período, para não acordar ninguém nem cair em horários de transição.
- **Uma notificação por período**, listando só as atividades ainda pendentes (ex.: "Manhã: Organizar a mesa, Separar documentos").
- O aviso não é agendado se o período não tem atividades, e é cancelado se todas já foram confirmadas antes dele.
- A confirmação pode ser feita a qualquer hora do dia. Confirmada dentro do período conta como no horário.

## Notificações

O iOS permite até 64 notificações locais agendadas por app, então o app mantém uma fila das próximas ocorrências e a renova continuamente.

1. **Janela deslizante:** agenda as próximas notificações até o limite, das mais próximas para as mais distantes, e recalcula a fila a cada abertura do app, a cada ação e a cada mudança de fuso.
2. **Aviso de segurança:** o último espaço da fila fica reservado para "Abra o Diem para continuar recebendo seus lembretes", programado depois da última notificação.
3. **Background refresh:** usado como reforço para reagendar a fila, o badge e os lembretes que estão na barra, mesmo sem abrir o app. Roda no máximo a cada 15 minutos, na hora que o sistema escolher (economia de bateria pode atrasar), então não é a base.

- **Sem botões de ação.** Tocar na notificação abre a tela Hoje. Todas as ações são feitas dentro do app, para o usuário ver o que está registrando, inclusive o horário.
- **Avisar antes:** o aviso de uma atividade com horário pode chegar até 30 min antes. Ele substitui o aviso da hora, e o texto diz o horário: "Reunião · 10:00 (em 5 min)". O horário da atividade não muda, então o Resumo e a tolerância continuam medindo pelas 10:00. O badge conta a atividade desde que o lembrete aparece.
- **Aviso não é regra:** mudar o aviso vale para os próximos lembretes e não entra em "Alterações", porque não muda o histórico.
- **Som próprio:** os lembretes tocam a assinatura do Diem, uma melodia de kalimba de 2,4 segundos, uma vez só. Ela segue o volume das notificações e não toca com o celular no vibrar ou no silencioso. No Android, o som pode ser trocado nos ajustes do celular, na categoria "Lembretes".
- **Um aviso por ocorrência.** Não há repetição. Para a atividade atrasada não passar despercebida:
  - **Badge no ícone do app**, com o número de atividades de hoje cujo lembrete já chegou e que ainda não foram resolvidas. No iPhone ele não some ao limpar as notificações, só quando as atividades são resolvidas no app. No Android depende do celular: a maioria mostra um ponto enquanto há lembrete na barra, e alguns (como Samsung) mostram o número. Cada notificação agendada já leva o número que o badge deve mostrar quando ela chegar.
  - **Android:** a notificação fica fixa (não pode ser dispensada com um toque) e o app a remove quando a ocorrência é resolvida. A partir do Android 14, o sistema deixa o usuário dispensar mesmo assim.
  - **iOS:** as notificações usam o nível "Time Sensitive", que passa pelo modo Foco. O usuário pode desligar isso nos ajustes.
- **Fuso horário:** os horários seguem o relógio local (08:00 é 08:00 onde a pessoa estiver). Quando o fuso muda, o app recalcula os lembretes e a tela Hoje mostra um aviso discreto: "Você está em outro fuso. Seus lembretes seguem o horário local." O aviso some quando a pessoa toca no X e volta a cada fuso novo. Se o fuso muda com o app aberto, o app recarrega e volta na tela Hoje. Os registros guardam o instante exato e o fuso, então o histórico não se corrompe.

Notificações repetidas do sistema não serão usadas, porque não dá para cancelar uma ocorrência específica depois de confirmada. No Android não há o limite de 64, mas alarmes exatos exigem permissão.

## Estados e ações da ocorrência

Toda ocorrência pertence ao seu dia e termina em um destes estados:

- **Pendente:** ainda não resolvida. Uma ocorrência adiada continua pendente, com outro horário e a etiqueta "era 08:00".
- **Confirmada:** com o horário da confirmação.
- **Pulada:** o usuário decidiu não fazer (doente, chuva, suspensão médica). Não é falha.
- **Não realizada:** chegou ao fim do dia sem nenhuma ação. Vale para atividades com horário e de período.
- **Reagendada:** movida para outro dia.

| Ação | Recorrente | Avulsa | Onde fica |
| --- | --- | --- | --- |
| Confirmar | Sim | Sim | Botão principal do card |
| Já fiz | Só na próxima ocorrência | Sim | Card em dia futuro |
| Adiar | Só no mesmo dia | Só no mesmo dia | Card |
| Editar só esta | Enquanto pendente | Enquanto pendente | Menu de três pontos |
| Reagendar | Sim (ver regra) | Sim | Menu de três pontos |
| Pular | Sim | Sim | Menu de três pontos |
| Voltar para pendente | No mesmo dia | No mesmo dia | Menu de três pontos e "Desfazer" |
| Excluir ocorrência | Não | Enquanto pendente, até o fim do dia dela | Menu de três pontos |

**Confirmar:** o horário já vem preenchido com o momento atual, e o usuário pode alterar, desde que seja no mesmo dia e não no futuro. Dá para confirmar a qualquer hora do dia, inclusive antes do horário programado. O app guarda também o momento real do toque. Se os dois forem diferentes, os detalhes mostram "registrado às 10:00".

**Já fiz:** para quem fez a atividade antes do dia dela (limpou a casa na sexta em vez do sábado).
- Confirma a ocorrência **no próprio dia dela**, guardando o momento real em que foi feita. Nada muda de dia.
- O dia original mostra "Feita antes · sexta, 15:00", e a notificação daquele dia é cancelada.
- Vale só para a **próxima ocorrência** de cada atividade.

**Adiar:** opções que passariam do fim do dia ficam indisponíveis. Não há conversão automática para reagendamento. Atividades de período são adiadas para o período seguinte, e adiar fica indisponível na noite.

**Opções de adiar:** só dentro do app, de 5 a 30 minutos. Dá para adiar várias vezes no mesmo dia, e o card mostra o horário original e quantas vezes a atividade foi adiada (ex.: "era 08:00 · adiada 3x"). O dashboard mede contra o horário original.

**Editar só esta ocorrência:** muda o horário (ou o período) só daquela ocorrência, enquanto ela estiver pendente, mesmo depois do horário. Serve para quando a aula das 08:00 passa para as 20:00 e a pessoa só fica sabendo às 09:00.
- Os detalhes mostram "horário alterado às 09:00 (era 08:00)".
- O dashboard usa o novo horário.

**Reagendar:** afeta só aquela ocorrência, nunca a série.
- O usuário escolhe o dia e o horário, com o mesmo horário já preenchido.
- O card de origem mostra "Reagendada para quarta" e o de destino "Reagendada de terça".
- Se o dia escolhido já tem a mesma atividade **no mesmo horário**, o app bloqueia e sugere: "Quinta já tem Aula de inglês às 19:00. Quer pular a de hoje?"
- Em outro horário, é permitido (ex.: reposição de aula).
- A ocorrência reagendada mantém o horário escolhido, mesmo que a regra da atividade mude depois.

**Voltar para pendente:** desfaz uma confirmação ou um pulo feitos por engano. Vale para as ocorrências do dia de hoje.

**Dias passados:** uma ocorrência "não realizada" pode virar "confirmada" (com o horário informado) ou "pulada", para quem fez e não abriu o app no dia. Os detalhes mostram "registrado em 27/11". O resto do passado é só leitura: uma confirmada ou pulada não muda mais.

- A folha mostra "Fiz no horário" (só para atividade com horário, marca no horário planejado), "Fiz em outro horário" (qualquer hora daquele dia; para atividade de período, o relógio abre no começo do período) e "Pular este dia".
- O "Desfazer" do aviso logo depois volta a ocorrência para "não realizada".

Em todas as ações, a notificação original é cancelada e a fila é recalculada.

## Cadastro de atividades

O formulário abre sempre limpo, só com as datas já em hoje, e o lembrete já vem ativado sem aparecer como campo.

| Campo | Regra |
| --- | --- |
| Nome | Obrigatório |
| Categoria | Obrigatória. Pode ser criada ali mesmo. "Sem categoria" não é opção |
| Quando | Horário (ex.: 08:00) ou período (manhã, tarde, noite) |
| Repetição | Não repete, todo dia ou dias da semana específicos |
| Data | Só para "não repete": a data da atividade. Já vem com hoje |
| Início e fim | Só para as recorrentes. Início obrigatório, já vem com hoje. Fim opcional (ex.: tratamento até 30/12) |
| Tolerância | Em "Mais opções", recolhida. De 0 a 15 min, padrão 15 min. Só para atividades com horário |
| Avisar | Em "Mais opções". 0, 5, 15 ou 30 min antes do horário, padrão 0 min. Só para atividades com horário |

- **Vários horários:** cada horário é uma atividade separada ("Remédio X – manhã" e "Remédio X – noite"). Assim dá para mudar ou encerrar um sem afetar o outro.
- **Duplicar:** opção no menu da atividade que abre o cadastro preenchido com os dados dela, para criar outra rapidamente.
- **Sair sem salvar:** se algo mudou em relação a como o formulário abriu, qualquer forma de voltar (botão Cancelar, voltar do Android, gesto de voltar) pede confirmação num modal: "Descartar alterações? O que você preencheu será perdido.", com "Continuar editando" e "Descartar". Sem nenhuma mudança, o formulário fecha direto. Vale também para editar e duplicar.
- **Fora da primeira versão:** repetições como "a cada 3 dias" ou "todo dia 10 do mês".
- **Tolerância máxima de 15 min:** uma tolerância maior esconderia atrasos. Atividades sem horário exato devem usar período.

## Encerrar e excluir atividades

- **Encerrar** (recorrente): para as ocorrências a partir de amanhã e mantém todo o histórico. A ocorrência de hoje continua no dia. É a opção principal para parar uma atividade.
- **Excluir** (recorrente): apaga a atividade e todo o histórico dela, com uma confirmação clara ("Isso apaga a atividade e os 34 registros dela"). Registros são os dias que já aconteceram: feitos, pulados e não realizados.
- **Excluir** (avulsa): enquanto está pendente, até o fim do dia dela, mesmo atrasada. Depois de feita ou pulada, ou quando o dia termina, ela é um registro e fica no histórico.

## Edição e histórico

O passado nunca é reescrito por uma mudança de fato. Isso impede que o usuário "conserte" o histórico ajustando a regra depois.

- **Onde editar:** "Editar atividade" no grupo Atividade da folha, abaixo de "Ver detalhes", e o lápis no topo dos detalhes. O formulário é o mesmo da criação, já preenchido, com "Salvar alterações".
- **Quem pode ser editada:** uma recorrente enquanto não foi encerrada e o fim dela não passou. Uma avulsa só enquanto o horário dela não passou.
- **O tipo de repetição fica fixo:** uma avulsa não vira recorrente, nem o contrário. Uma recorrente só troca entre "Todo dia" e dias da semana. Para mudar o tipo, existe "Duplicar".

| Tipo | Campos | Efeito da mudança |
| --- | --- | --- |
| Fatos | Horário, período, dias da semana, tolerância, início, fim | Vale daqui para frente. Passado intacto. Registrada no log |
| Rótulos | Nome, categoria, cor | Vale para todo o histórico, porque só muda a exibição |

- **Quando a mudança vale:** a ocorrência de hoje usa o valor novo só se estiver pendente e o horário dela ainda não tiver passado. Se ela já foi resolvida, ou se o horário já passou, fica como está. Para mudar só a ocorrência de hoje, existe "Editar só esta".
  - Nesse caso, o topo do formulário avisa: "Hoje já passou do horário. Mudanças de horário, dias e datas valem a partir de amanhã, 17/12."
- **Início e fim:** o início só muda enquanto a atividade não começou, e sempre para hoje ou depois. Depois que ela começou, os dias passados já estão gravados, então o início fica fixo. O fim não pode ser antes de hoje. Para parar uma atividade, existe "Encerrar".
- **Log de alterações:** cada mudança de fato salva uma linha com o dia em que passa a valer, o campo, o valor antigo e o novo (ex.: "17/12 · Período · Manhã → Noite"). Mudar nome ou categoria não entra no log. É a fonte da verdade.
- O dashboard usa o log só quando ele explica um dado, como uma marcação no gráfico no dia em que o horário mudou.

## Detalhes da atividade

Abre pela linha "Ver detalhes" no grupo Atividade da folha, em qualquer dia. São três telas, para a primeira ter sempre o mesmo tamanho, com poucos ou muitos registros.

- **Resumo:** categoria, nome e a regra atual na pílula: horário e tolerância (ou o período), os dias ("Todo dia" ou os dias da semana, a partir do primeiro dia escolhido em Configurações) e as datas ("Desde 01/12", "01/12 a 20/12" ou "Em 14/12" para a avulsa). Depois, os últimos 7 dias e duas linhas: "Todas as ocorrências" (com o total de registros) e "Alterações".
  - Os 7 dias terminam hoje. Numa atividade que já terminou, terminam no último dia dela.
- **Todas as ocorrências:** agrupadas por semana, da mais recente para trás, começando no primeiro dia da semana escolhido em Configurações. Mostra 2 semanas e "Ver mais" acrescenta mais 2, até o início da atividade. Semanas sem nada gravado (antes de o app ser instalado) não aparecem e não contam para o "Ver mais".
- **Cada dia** mostra o estado com os mesmos detalhes da tela Hoje (feita às, adiada, horário só desta, movida), o horário planejado daquele dia à direita e, quando for o caso, quando foi registrado: "Registrado em 14/12" se foi marcado num dia depois, ou "Registrado às 07:30" se o toque foi depois do horário informado. Dois registros no mesmo dia (um deles movido de outro dia) se separam pelo horário.
- **Alterações:** as mudanças de fato, da mais recente para trás, cada uma com o dia em que passa a valer e "antes → depois". Por último, "Criada" com a data da criação e a regra que a atividade tinha ao ser criada. Só a tolerância mudar aparece como "Tolerância · 15 min → 5 min".

## Categorias

O app vem com cinco categorias pré-cadastradas, e o usuário pode criar mais: Saúde, Estudos, Trabalho, Casa e Pessoal, cada uma com uma cor suave.

- As pré-cadastradas funcionam como as criadas pelo usuário: podem ser renomeadas, ter a cor trocada e ser excluídas.
- **Cores:** vêm de uma paleta curada de 8 a 10 cores suaves, cada uma com versão clara e escura. Não há seletor livre de cor, para o visual continuar consistente.
- **Excluir uma categoria com atividades:** o app pergunta uma única vez para qual categoria mover todas (ex.: "Saúde tem 8 atividades. Mover todas para:"). "Sem categoria" aparece como última opção.
- **Sem categoria** é só um estado de transição: não aparece no cadastro.
- Quando houver atividades sem categoria, o dashboard mostra "3 atividades sem categoria · Organizar" no topo, em qualquer semana. O aviso some quando não sobra nenhuma.
- **Organizar** abre a lista delas, na ordem do horário, com as encerradas no fim. A pessoa marca uma, várias ou todas, e escolhe a categoria, ou cria uma nova ali mesmo. Dá para desfazer na mensagem que aparece depois. Ao mover a última, o app volta para o dashboard.
- A troca vale também para as semanas que passaram, e não entra em "Alterações": a categoria não é um fato do dia, como o horário. As encerradas entram na lista porque não podem mais ser editadas.
- Excluir uma categoria nunca exclui as atividades dela.

**Ícones:** cada categoria tem cor e ícone. Os ícones do app todo vêm de uma única família, **Lucide**, sem misturar bibliotecas.

| Categoria | Ícone (Lucide) |
| --- | --- |
| Saúde | `pill` |
| Estudos | `book-open` |
| Trabalho | `briefcase` |
| Casa | `house` |
| Pessoal | `user` |

Para categorias novas, o usuário escolhe numa grade com um conjunto selecionado de 30 a 40 ícones (exercício, água, sono, café, alimentação, compras, dinheiro, pets, plantas, música, jogos, viagem, pessoas, telefone), e não na biblioteca inteira.

## Dashboard

O dashboard mostra a semana do calendário por padrão e compara o horário programado com o confirmado, sem tom de cobrança.

**Período**

- Semana do calendário, com navegação entre semanas. O primeiro dia segue a configuração regional do celular (domingo no Brasil) e pode ser trocado nas configurações.
- Só entram no cálculo os dias até hoje, com a indicação "Em andamento · 2 de 7 dias". A semana passada mostra "Semana completa", e não dá para avançar além da semana atual.
- O que ainda está aberto hoje fica fora da conta. Entra quando for feito, ou quando o dia terminar sem ele. Pulado, não entra.

**Regras de cálculo**

- **No horário (atividade com horário):** confirmada antes do horário programado ou até o fim da tolerância da atividade (máximo 15 min). Depois disso, mostra a diferença real ("40 min depois do planejado").
- **No horário (atividade de período):** confirmada dentro do período. Depois dele, "1 h depois do período".
- **Referência:** o horário original da ocorrência. Adiamentos não mudam a referência. "Editar só esta" muda a referência, e isso fica registrado nos detalhes. Na reagendada, a referência é o dia e o horário escolhidos.
- **Fuso:** a hora da confirmação é a do lugar onde a pessoa estava. Feito às 08:40 em São Paulo continua 08:40 depois de uma viagem a Manaus.
- **Tolerância:** vale a que a atividade tinha naquele dia. Mudar a tolerância depois não altera os dias passados.
- **Antes do planejado:** descrito sem julgamento ("2 h antes do planejado", "1 dia antes do planejado" para "Já fiz").
- **Cumprimento:** contagens, não porcentagens. As puladas não entram na conta ("4 de 4 realizadas") e aparecem de forma discreta, numa linha própria.
- **Período:** cada ocorrência conta no período em que estava planejada naquela vez. O remédio da manhã feito à noite conta na manhã, como feito depois do horário.
- **Mudanças de fato** aparecem como marcações no gráfico da atividade. Mudanças de rótulo não aparecem.

**Estrutura**

1. Semana:
   - um anel com as realizadas do que foi planejado ("13 de 14");
   - os dias da semana, com ponto cheio no dia em que tudo foi feito e ponto vazio no dia em que ficou alguma não realizada;
   - no horário, depois do horário, não realizadas e puladas, cada uma com até 3 nomes e o dia ("Remédio (seg.)") e "e mais N";
   - por período: quantas ficaram no horário, do que foi planejado.
2. Por categoria, com contagens (ex.: "Saúde: 12 de 14"): as realizadas do que foi planejado, no horário ou depois. A soma das categorias é a conta do anel. A ordem é a da lista de categorias, sem ranking. "Sem categoria" fica por último, e uma categoria sem nada na conta não aparece.
3. Por atividade: uma lista que abre os detalhes da atividade.
   - Cada linha tem o nome, o horário planejado naquela semana, a contagem ("4 de 5") e uma marca por dia: ponto cheio (feita), ponto vazio (não realizada) ou traço (pulada). Um dia sem marca não era dia dela, ou ainda está aberto.
   - A ordem é a do horário, como em Hoje, sem ranking. Uma mudança só daquele dia ("Editar só esta" ou reagendada) não muda o horário da linha.
   - Aparece toda atividade com algo feito, não realizado ou pulado na semana, inclusive a encerrada. A que só foi pulada mostra "pulada" no lugar da contagem.
   - Com duas ocorrências no mesmo dia, a marca é a da não realizada, se houver.
4. "Atividades sem categoria · Organizar", com a troca de categoria em lote.

O indicador de adiamentos fica para quando o dashboard for aprofundado.

**Tom:** descrever a rotina em vez de julgá-la. Nada de vermelho para falhas, rankings ou "você piorou 20%". Preferível: "Você costuma estudar inglês 40 minutos depois do planejado".

## Primeiro uso e permissão de notificações

O app abre direto na tela Hoje e pede a permissão de notificações no primeiro cadastro, quando o pedido faz sentido para o usuário.

- **Sem telas de apresentação:** a tela Hoje vazia mostra "Seu dia está livre. Cadastre sua primeira atividade.", com o botão de cadastro em destaque.
- **Momento do pedido:** ao salvar a primeira atividade (ex.: "Para lembrar você às 08:00, o Diem precisa enviar notificações."). O pedido inclui o badge.
- **Tela própria antes do aviso do sistema**, com "Permitir lembretes" e "Agora não". Só "Permitir" dispara o aviso do sistema. "Agora não" preserva a chance única, e o app oferece de novo no próximo cadastro.
- **Lembretes desligados:** se a pessoa tocar em "Agora não", recusar no sistema ou desligar depois, nos ajustes do celular, as notificações ou só a categoria "Lembretes", o app continua funcionando, e a tela Hoje mostra um aviso fixo e discreto, "Lembretes desativados · Ativar". "Ativar" abre a tela própria enquanto o sistema ainda deixa pedir, e depois os ajustes do celular. Sem pop-ups repetidos.
- **Lembretes atrasados (Android):** com as notificações ligadas e "Alarmes e lembretes" desligado, o sistema pode segurar os lembretes. A tela Hoje mostra "Lembretes podem atrasar · Ativar", que abre essa opção nos ajustes do celular (ou os ajustes do Diem, se o aparelho não tiver essa tela). O aviso some quando ela é ligada.
- **Plataformas:** no iOS o aviso do sistema só aparece uma vez. No Android 13 ou mais recente, pode aparecer de novo uma vez, e depois só pelos ajustes. A mesma lógica vale para os dois.

## Idioma e formatos

O app segue o idioma do celular por padrão, e o usuário pode escolher outro.

- **Idiomas:** português (Brasil) e inglês. Qualquer outro idioma do celular usa inglês.
- **Escolha do idioma:** em Configurações, com as opções "Automático (idioma do celular)", "Português" e "English". O padrão é "Automático". Ao trocar, a fila de notificações é recalculada para os textos saírem no idioma novo.
- **Idioma do app nos ajustes do celular:** o app também declara os seus idiomas para o sistema, então quem usa Android 13 ou mais novo, ou iOS, pode escolher o idioma nos ajustes do app no celular. Ele vale quando a opção no app é "Automático". "Português" e "English" valem mais do que os ajustes do celular.
- **Hora:** segue o formato do celular. Quem usa 12 h vê "8:00 AM", quem usa 24 h vê "08:00". Os exemplos destes requisitos estão em 24 h.
- **Datas e dias da semana:** no idioma e no formato regional do celular.
- **Plurais:** cada idioma com a sua regra ("adiada 1 vez", "adiada 3x"; "1 pulada", "2 puladas").
- **Categorias padrão:** criadas no primeiro uso, no idioma do celular (Saúde ou Health). Depois disso são dados do usuário: podem ser renomeadas, e trocar o idioma (no app ou no celular) não muda o nome delas.
- **Notificações:** o texto sai no idioma do momento em que a fila foi calculada. Se o idioma do celular mudar, a fila é recalculada na próxima abertura do app. Se mudar pela escolha no app, é recalculada na hora.
- **Tom:** os textos em inglês seguem o mesmo tom descritivo, sem julgamento ("You usually study English 40 minutes later than planned").

## Configurações e dados

Os dados ficam só no celular, sem conta nem sincronização, e as configurações da primeira versão são poucas.

| Grupo | Opção |
| --- | --- |
| Rotina | Períodos do dia (começo e aviso de manhã, tarde e noite) |
| Rotina | Meu dia termina às (padrão 00:00), na tela Períodos do dia |
| Rotina | Primeiro dia da semana: Automático (igual ao celular), Domingo ou Segunda |
| Geral | Idioma: Automático (idioma do celular), Português ou English |
| Geral | Tema: Automático (tema do celular), Claro ou Escuro |
| Organização | Categorias: criar, renomear, trocar cor e ícone, excluir |
| Notificações | Lembretes: ligados, podem atrasar ou desligados, com atalho para ligar ou abrir os ajustes do celular |
| Seus dados | Salvar uma cópia pela tela de compartilhamento do sistema (WhatsApp, Drive, e-mail) |
| Seus dados | Restaurar uma cópia, que substitui o que está no app |

- **Primeiro dia da semana:** muda a ordem dos dias em Hoje, no calendário, no resumo da semana, nas ocorrências e nos campos de data e de dias. As atividades e os lembretes não mudam.
- **Status dos lembretes:** a linha "Lembretes" mostra a mesma situação dos avisos da tela Hoje, e o toque faz o mesmo que "Ativar". Com tudo ligado, abre os ajustes do Diem no celular. O status se atualiza quando a pessoa volta para o app.
- **Cópia dos dados:** um arquivo JSON com tudo: categorias, atividades, histórico, alterações e configurações. O nome traz o dia, "Diem 2026-12-22.json", para achar o arquivo no seletor do celular. Ele não tem senha: quem recebe consegue ler.
- **Restaurar uma cópia:** o usuário escolhe o arquivo no seletor do celular, e a cópia substitui tudo o que está no app.
  - Com atividades no app, uma confirmação mostra a data e a hora da cópia e avisa que o que foi registrado depois será perdido. Sem atividades (celular novo), restaura direto.
  - Os dias entre a cópia e hoje entram como não realizados, e os lembretes são recalculados.
  - Um arquivo que não é uma cópia, ou de uma versão mais nova do app, mostra um aviso e não muda nada. Se a restauração falhar no meio, os dados continuam como estavam.
- **Tema:** segue o celular por padrão ("Automático"), e o usuário pode fixar "Claro" ou "Escuro" em Configurações. A escolha fica salva com as outras configurações.
- Ficam fora da primeira versão: escolher o som dentro do app e widgets.

## Calendário

Dia que passou só muda num caso (não realizada → confirmada ou pulada). O calendário mostra o passado para leitura e permite planejar o futuro.

- **Visão do mês:** grade com pontos nas cores das categorias que têm atividades em cada dia. Os dias não são pintados por cumprimento, sem verde ou vermelho.
  - Até 3 pontos por dia, na ordem do dia, um por categoria. Atividade sem categoria vira um ponto cinza.
  - Os pontos contam tudo o que aparece no dia, feito e pulado também. A ocorrência reagendada conta só no dia novo.
  - Hoje fica em azul. A semana começa no dia escolhido em Configurações, e o mês tem de 4 a 6 linhas.
  - Sem legenda: as cores já aparecem nas categorias.
- **Ao tocar num dia**, abre a tela Hoje nesse dia.

| Dia | O que mostra | Ações |
| --- | --- | --- |
| Passado | Ocorrências com o estado final | Só "não realizada" → confirmar ou pular |
| Hoje | A tela Hoje normal | Todas |
| Futuro | Ocorrências planejadas | Já fiz (próxima ocorrência), editar só esta, pular, reagendar, excluir (avulsas) e editar a atividade |

- Nos dias futuros não dá para adiar. Confirmar só com "Já fiz".
- **Pular com antecedência** (ex.: viagem na semana que vem): a ocorrência já fica como "pulada" e a notificação não é agendada.

## Fora da primeira versão

- **Pausar** uma atividade (ou todas) de uma data até outra, com as ocorrências do intervalo já como "puladas". Na primeira versão, a pessoa pula pelo calendário.
- Repetições como "a cada 3 dias" ou "todo dia 10 do mês".
- Escolher o som dentro do app e widgets.
- **Tocar como alarme** com o celular no vibrar. No Android 15 ou mais recente, o sistema só usa o som de alarme quando a notificação tem a categoria "alarm", e a biblioteca de notificações não permite definir essa categoria. No iPhone exige uma autorização especial da Apple. Um relógio também pode resolver: ele vibra no pulso, mas as notificações fixas do app não são enviadas para relógios Wear OS.

## Pontos em aberto

- [ ] Importar dados: substitui todos os dados do app no aparelho, como uma migração. Detalhar depois, incluindo uma confirmação clara antes de sobrescrever.
- [ ] Escolher os 30 a 40 ícones do conjunto e conferir os nomes no Lucide.
- [ ] Backup: confirmar que o banco entra no backup automático do sistema (iCloud e Android Auto Backup). Desinstalar o app apaga os dados.
- [ ] Técnico: testar como as notificações agendadas se comportam quando o fuso muda, no iOS e no Android.
- [ ] Técnico: confirmar se o nível "Time Sensitive" do iOS exige configuração na conta da Apple. Fica para quando houver build de iOS.
- [ ] iOS: sem conta Apple Developer, o iOS é testado só no Expo Go. O build de iOS fica para quando houver acesso a um Mac e a uma conta.
